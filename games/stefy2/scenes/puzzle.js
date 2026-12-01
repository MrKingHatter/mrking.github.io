/**
 * puzzle.js – Level 2 Dutch Countryside water-routing puzzle
 * Player toggles sluice gates to route canal water to a dry tulip garden.
 * At each fork, if both branches are open, water splits and neither reaches.
 */
import { LEVELS_L2 } from '../data/levels.js';
import { drawFlower } from '../data/flowers.js';
import { TILE_REGIONS_DAY } from '../assets.js';
import { GridLevelScene, TILE_SIZE, TILE_LEGEND } from './grid-level.js';

// This map spells sand, rock and fence as c, m and F
const LEGEND = { ...TILE_LEGEND, c: 6, m: 9, F: 10 };

const TILE_DIALOG = {
  1: ['(Full reservoir. So much water, nowhere to go. I relate.)'],
  3: ['(Dutch elm. Straight, reliable, boring. Very Dutch. (I\'m allowed to say that, I\'m Nordic.))'],
  5: ['(Tulips. She said she\'d get me flowers some day too.)'],
  7: ['(Canal house. Someone\'s having breakfast in there. Maybe it\'s a Ricky recipe.)'],
  9: ['(Old windmill. Waiting for things to happen. Me and this windmill have a lot in common.)'],
  10: ['(Wooden fence. Keeping me out. Rude.)'],
};

export class PuzzleScene extends GridLevelScene {
  constructor() {
    super('puzzle', 180);
    this.goalReached = false;
    this.introPlayed = false;
    this.selfTalkTriggered = {};
    // Puzzle state
    this._gates = [];
    this._wetTiles = new Set();
    this._hasLeak = false;
    this._prevWetCount = 0;
    // Water animation: per-tile fill level (0..1) and BFS distance for staggered fill
    this._tileAlpha = new Map();  // key → current alpha
    this._tileDist = new Map();   // key → BFS distance from source
    this._targetWet = new Set();  // what _calcWaterFlow computed
    this._flowAnimTime = 0;
    this._drainStartTime = 0;
    this._drainDist = new Map();  // key → distance at time of disconnection (for drain order)
    this._flowSpeed = 8;          // tiles per second fill rate
  }

  enter(params) {
    this.world?.globals?.audio?.play('puzzle');
    const level = LEVELS_L2;
    this.goalReached = false;
    this.selfTalkTriggered = {};
    this.npcDialogIdx = {};
    const world = this.world;
    // Clone gate states
    this._gates = level.gates.map(g => ({ ...g }));
    this._spawnLevel(level, { legend: LEGEND, tileRegions: TILE_REGIONS_DAY });
    for (const npc of level.npcs) this._spawnNpc(npc);

    // Initial water flow
    this._calcWaterFlow();

    // Intro
    if (!this.introPlayed) {
      this.introPlayed = true;
      this.selfTalkTriggered['start'] = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }
    this._showObjective('Route canal water to the tulip garden');
    document.getElementById('location-name').textContent = level.name;
  }

  update(dt) {
    const world = this.world;
    const dialog = world.globals.dialog;
    const input = world.globals.input;
    if (this.goalReached || dialog?.active) {
      if (dialog?.active && input?.actionPressed('advance')) dialog.advance();
      // Still animate water even during dialog
      this._animateWater(dt);
      return;
    }
    if (!this._moving) this._handleMovement(input);
    this._interpolateMovement(dt);
    this._animateWater(dt);
    this._checkInteractions(input, dialog);

    // H-key hint
    if (input?.actionPressed('hint') && !dialog?.active) {
      dialog.show([{ speaker: 'Mikkel', text: '(Open and close the sluice gates to route water to the tulip garden. Red means closed, green means open.)' }]);
    }
  }

  _animateWater(dt) {
    this._flowAnimTime += dt;
    const speed = this._flowSpeed;
    let allSettled = true;

    // Fill tiles that should be wet
    for (const key of this._targetWet) {
      const d = this._tileDist.get(key) || 0;
      const delay = d / speed;
      const elapsed = this._flowAnimTime - delay;
      const target = elapsed > 0 ? Math.min(1, elapsed * 3) : 0;
      const cur = this._tileAlpha.get(key) || 0;
      if (cur < target) {
        this._tileAlpha.set(key, Math.min(cur + dt * 3, target));
        allSettled = false;
      }
      if ((this._tileAlpha.get(key) || 0) > 0) this._wetTiles.add(key);
    }

    // Drain tiles that should no longer be wet (percolate from far end)
    let maxDrainDist = 0;
    for (const [, d] of this._drainDist) { if (d > maxDrainDist) maxDrainDist = d; }
    for (const [key, alpha] of this._tileAlpha) {
      if (!this._targetWet.has(key) && alpha > 0) {
        const d = this._drainDist.get(key) || 0;
        const delay = (maxDrainDist - d) / speed; // far tiles drain first
        const elapsed = this._flowAnimTime - delay;
        if (elapsed > 0) {
          const newA = Math.max(0, alpha - dt * 4);
          this._tileAlpha.set(key, newA);
          if (newA <= 0) {
            this._tileAlpha.delete(key);
            this._wetTiles.delete(key);
            this._drainDist.delete(key);
          }
        }
        allSettled = false;
      }
    }

    // Check win only when animation has settled and goal tile is fully filled
    if (allSettled && !this.goalReached) {
      const goalKey = `${LEVELS_L2.goal.col},${LEVELS_L2.goal.row}`;
      if (this._targetWet.has(goalKey) && (this._tileAlpha.get(goalKey) || 0) >= 1 && !this._hasLeak) {
        this.goalReached = true;
        this.world?.globals?.audio?.playPickup();
        const dialog = this.world.globals.dialog;
        const mem = LEVELS_L2.memoryItem;
        dialog.show([
          { speaker: '', text: `✦ Memory restored: ${mem.name}` },
          { speaker: '', text: `"${mem.flavor}"` },
        ], () => this._finishLevel(1));
      }
    }
  }

  render() {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;

    // Draw water on wet canal tiles with per-tile fill animation
    for (const [key, alpha] of this._tileAlpha) {
      if (alpha <= 0) continue;
      const [c, r] = key.split(',').map(Number);
      const x = c * TILE_SIZE - cam.x;
      const y = r * TILE_SIZE - cam.y;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Base water
      ctx.fillStyle = this._hasLeak ? 'rgba(60,130,200,0.5)' : 'rgba(40,120,220,0.7)';
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      // Animated wave shimmer
      const wave = Math.sin((Date.now() / 300) + c * 0.7 + r * 0.4) * 0.15;
      const wave2 = Math.cos((Date.now() / 450) + c * 0.3 - r * 0.6) * 0.1;
      ctx.fillStyle = `rgba(100,180,255,${0.2 + wave})`;
      ctx.fillRect(x + 2, y + 6, TILE_SIZE - 4, 4);
      ctx.fillStyle = `rgba(140,210,255,${0.15 + wave2})`;
      ctx.fillRect(x + 4, y + 14, TILE_SIZE - 8, 3);
      // Fill-edge highlight -- bright line at the wavefront when partially filled
      if (alpha < 0.9) {
        ctx.fillStyle = `rgba(180,220,255,${0.6 * (1 - alpha)})`;
        const edgeY = y + TILE_SIZE * (1 - alpha);
        ctx.fillRect(x, edgeY, TILE_SIZE, 2);
      }
      ctx.restore();
    }

    // Draw gates
    for (const gate of this._gates) {
      const x = gate.col * TILE_SIZE - cam.x;
      const y = gate.row * TILE_SIZE - cam.y;
      if (gate.open) {
        ctx.fillStyle = 'rgba(80,200,80,0.6)';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#4a4'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else {
        ctx.fillStyle = 'rgba(200,80,80,0.6)';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#a44'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        // X mark
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + TILE_SIZE - 8, y + TILE_SIZE - 8);
        ctx.moveTo(x + TILE_SIZE - 8, y + 8); ctx.lineTo(x + 8, y + TILE_SIZE - 8);
        ctx.stroke();
      }
    }

    // Goal indicator (pulsing tulip icon when dry)
    if (!this.goalReached) {
      const gx = LEVELS_L2.goal.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const gy = LEVELS_L2.goal.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      const pulse = 0.6 + Math.sin(Date.now() / 500) * 0.3;
      const bob = Math.sin(Date.now() / 600) * 3;
      ctx.save();
      ctx.globalAlpha = pulse;
      drawFlower(ctx, 1, gx, gy + bob, 1.5);
      ctx.restore();
    }
  }

  _handleMovement(input) {
    if (!input) return;
    const dir = this._readDir(input);
    if (!dir) return;
    this._face(dir.dx, dir.dy);
    if (this._canEnter(dir.dx, dir.dy) === undefined) return;
    const destCol = this._pCol + dir.dx, destRow = this._pRow + dir.dy;
    if (this._npcAt(destCol, destRow)) return;
    this._commitStep(destCol, destRow);
  }

  _checkInteractions(input, dialog) {
    if (!input?.actionPressed('interact')) return;
    if (dialog?.active) { dialog.advance(); return; }

    // Gate toggle -- check if facing a gate
    const dx = this._facing === 'right' ? 1 : this._facing === 'left' ? -1 : 0;
    const dy = this._facing === 'down' ? 1 : this._facing === 'up' ? -1 : 0;
    const fc = this._pCol + dx, fr = this._pRow + dy;
    const gate = this._gates.find(g => g.col === fc && g.row === fr);
    if (gate) {
      gate.open = !gate.open;
      this.world?.globals?.audio?.playTone(gate.open ? 600 : 400, 0.1, 'square', 0.3);
      this._calcWaterFlow(gate.open ? gate : null);
      if (!this.selfTalkTriggered['first_gate']) {
        this.selfTalkTriggered['first_gate'] = true;
        const st = LEVELS_L2.selfTalk.find(s => s.trigger === 'first_gate');
        if (st) dialog.show([{ speaker: 'Mikkel', text: st.text }]);
      }
      // Leak feedback
      if (this._hasLeak && !this.selfTalkTriggered['leak']) {
        this.selfTalkTriggered['leak'] = true;
        const st = LEVELS_L2.selfTalk.find(s => s.trigger === 'leak');
        if (st) setTimeout(() => dialog.show([{ speaker: 'Mikkel', text: st.text }]), 400);
      }
      this._prevWetCount = this._targetWet.size;
      return;
    }

    // Also allow toggling gate player is standing ON
    const gateOn = this._gates.find(g => g.col === this._pCol && g.row === this._pRow);
    if (gateOn) {
      gateOn.open = !gateOn.open;
      this.world?.globals?.audio?.playTone(gateOn.open ? 600 : 400, 0.1, 'square', 0.3);
      this._calcWaterFlow(gateOn.open ? gateOn : null);
      return;
    }

    const npc = this._npcNear();
    if (npc) { this._talkCycle(npc, dialog); return; }

    // Tile line first; a nearby spot's line then replaces it
    this._facingTileTalk(TILE_DIALOG, dialog);
    this._envTalk(LEVELS_L2.envInteractions, dialog);
  }

  _calcWaterFlow(originGate) {
    const wet = new Set();
    const dist = new Map();
    const data = this._mapData;
    const rows = data.length, cols = data[0].length;
    const gateMap = new Map();
    for (const g of this._gates) gateMap.set(`${g.col},${g.row}`, g);

    // Find canal tiles adjacent to water (reservoir) -- these are BFS sources
    const queue = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (data[r][c] !== 6) continue; // 6 = dry canal
        const adj = [[r-1,c],[r+1,c],[r,c-1],[r,c+1]];
        for (const [ar, ac] of adj) {
          if (ar >= 0 && ar < rows && ac >= 0 && ac < cols && data[ar][ac] === 1) {
            const key = `${c},${r}`;
            const gate = gateMap.get(key);
            if (!gate || gate.open) {
              wet.add(key);
              dist.set(key, 0);
              queue.push([c, r]);
            }
            break;
          }
        }
      }
    }

    // BFS through canal tiles
    let head = 0;
    while (head < queue.length) {
      const [cx, cy] = queue[head++];
      const d = dist.get(`${cx},${cy}`);
      for (const [nc, nr] of [[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1]]) {
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (data[nr][nc] !== 6) continue;
        const key = `${nc},${nr}`;
        if (wet.has(key)) continue;
        const gate = gateMap.get(key);
        if (gate && !gate.open) continue;
        wet.add(key);
        dist.set(key, d + 1);
        queue.push([nc, nr]);
      }
    }

    // When opened from a gate, recompute distances for newly-wet tiles from that gate
    if (originGate) {
      const prevWet = this._targetWet;
      const newTiles = [];
      for (const key of wet) {
        if (!prevWet.has(key)) newTiles.push(key);
      }
      if (newTiles.length > 0) {
        // BFS from the gate position through newly-wet tiles
        const gKey = `${originGate.col},${originGate.row}`;
        const localDist = new Map();
        const lq = [[originGate.col, originGate.row]];
        localDist.set(gKey, 0);
        let lh = 0;
        while (lh < lq.length) {
          const [cx, cy] = lq[lh++];
          const d = localDist.get(`${cx},${cy}`);
          for (const [nc, nr] of [[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1]]) {
            const nk = `${nc},${nr}`;
            if (localDist.has(nk)) continue;
            if (!wet.has(nk)) continue;
            localDist.set(nk, d + 1);
            lq.push([nc, nr]);
          }
        }
        // Overwrite distances for newly-wet tiles with gate-relative distances
        for (const key of newTiles) {
          dist.set(key, localDist.get(key) ?? dist.get(key) ?? 0);
        }
        // Already-wet tiles get distance 0 so they stay filled instantly
        for (const key of prevWet) {
          if (wet.has(key)) dist.set(key, 0);
        }
      }
    }

    // Set target state -- animation will interpolate in update()
    // Track tiles being drained so they recede from far end first
    for (const [key] of this._tileAlpha) {
      if (!wet.has(key) && !this._drainDist.has(key)) {
        this._drainDist.set(key, this._tileDist.get(key) || 0);
      }
    }
    // Clear drain tracking for tiles that are wet again
    for (const key of wet) this._drainDist.delete(key);
    this._drainStartTime = this._flowAnimTime;

    this._targetWet = wet;
    this._tileDist = dist;
    this._flowAnimTime = 0;

    // Update leak detection based on target
    this._hasLeak = false;
    for (const key of wet) {
      if (!LEVELS_L2.correctPath.has(key)) { this._hasLeak = true; break; }
    }
    if (!this._hasLeak) this.selfTalkTriggered['leak'] = false;
  }
}
