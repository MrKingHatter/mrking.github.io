/**
 * stealth.js – Stealth level scene for Level 1 (Tokyo Night Garden)
 * Handles: fox patrols, vision cones, player sneaking, detection, checkpoints, goal
 */
import { Position, Sprite } from '../../engine/index.js';
import { StealthGuard } from './fox-guards.js';
import { LEVELS } from '../data/levels.js';
import { VISION_CONE_COLOR } from '../data/sprites.js';
import { TILE_REGIONS } from '../assets.js';
import { GridLevelScene, TILE_SIZE, spriteOf } from './grid-level.js';
import { drawFlower } from '../data/flowers.js';

const NOISY_TILES = new Set([0, 5, 10]); // grass, flowers, bush

const TILE_DIALOG = {
  0: [
    '(!grass)',
    '(Good grass for a picnic. Not that I\'m planning one...?)',
  ],
  1: [
    '(Dark water. Dark like Stefy\'s hair.)',
    '(She\'d say this looks like \"liquid silver.\" She says stuff like that.)',
    '(The koi are sleeping together. Maybe we should too.)',
  ],
  3: [
    '(She would name this tree. She names everything. Even her plants.)',
  ],
  4: [
    '(Garden wall. Mossy. Reminds me of Stardew with Stefy.)',
    '(Cold stone. She pretends to be cold and mean sometimes. I know that she\'s not.)',
    '(What\'s on the other side? Not Stefy. No need to go there.)',
  ],
  5: [
    '(These would be perfect for her. If only I could carry them AND sneak.)',
    '(She\'d probably photograph these. Then make me hold the phone flashlight.)',
  ],
  7: [
    '(Tea house. Closed. At midnight. Shocking.)',
    '(Shutters latched. Lantern flickering. Someone\'s having a better night than me.)',
  ],
  9: [
    '(Decorative rock. Too heavy. Too large. Very zen. Very in my way.)',
    '(She\'d sit on this and study her French. I\'d sit next to her and pretend to read.)',
  ],
  10: [
    '(The leaves rustle. Either wind or something alive. Stefy is waiting.)',
  ],
};

export class StealthScene extends GridLevelScene {
  constructor() {
    super('stealth', 160); // slightly slower for stealth feel
    this.levelIdx = 0;
    this.detected = false;
    this.respawnTimer = 0;
    this.introPlayed = false;
    this.selfTalkTriggered = {};
    this.goalReached = false;
  }

  enter(params) {
    this.world?.globals?.audio?.play('stealth');
    this.levelIdx = params?.levelIdx ?? 0;
    const level = LEVELS[this.levelIdx];
    this.detected = false;
    this.goalReached = false;
    this.respawnTimer = 0;
    this.selfTalkTriggered = {};
    this.moveTimer = 0;
    const world = this.world;
    this._spawnLevel(level, { tileRegions: TILE_REGIONS });
    this._startCol = level.start.col;
    this._startRow = level.start.row;

    // Guards (spirit foxes)
    for (const g of level.guards) {
      const fox = world.createEntity();
      fox.add(Position, { x: g.col * TILE_SIZE, y: g.row * TILE_SIZE });
      fox.add(Sprite, { ...spriteOf('fox_down'), bobAmount: 0, bobSpeed: 6 });
      fox.add(StealthGuard, {
        route: g.route,
        speed: g.speed,
        visionRange: g.visionRange,
        visionArc: g.visionArc,
        gridCol: g.col,
        gridRow: g.row,
      });
      fox.tag('guard');
      this.entities.push(fox);
    }

    // NPCs
    for (const npc of level.npcs) this._spawnNpc(npc);

    // Goal entity
    const goalEntity = world.createEntity();
    goalEntity.add(Position, { x: level.goal.col * TILE_SIZE, y: level.goal.row * TILE_SIZE });
    goalEntity.tag('goal');
    this.entities.push(goalEntity);

    // Set up detection callback
    const stealth = world.globals.stealth;
    if (stealth) {
      stealth.onDetected(() => {
        if (!this.detected) {
          this.detected = true;
          this.respawnTimer = 1.5;
          this.world?.globals?.audio?.playTone(200, 0.3, 'sawtooth', 0.4);
          this._showSelfTalk('caught');
        }
      });
    }

    // Show intro
    if (!this.introPlayed) {
      this.introPlayed = true;
      this.selfTalkTriggered['start'] = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }

    this._showObjective('Reach the cherry blossom without being seen');

    // UI
    document.getElementById('location-name').textContent = level.name;
  }

  update(dt) {
    const world = this.world;
    const dialog = world.globals.dialog;
    const input = world.globals.input;

    // Freeze all guards when time should stop
    const frozen = !!(dialog?.active || this.detected || this.goalReached);
    const guards = world.queryTag('guard');
    for (const g of guards) g.get('StealthGuard').paused = frozen;

    if (dialog?.active) {
      if (input?.actionPressed('advance')) dialog.advance();
      return;
    }

    if (this.goalReached) return;

    // H-key hint
    if (input?.actionPressed('hint') && !dialog?.active) {
      dialog.show([{ speaker: 'Mikkel', text: '(Sneak past the foxes. Watch their patterns. The cherry blossom is at the far end of the garden.)' }]);
      return;
    }

    // Handle respawn timer when detected
    if (this.detected) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) this._respawn();
      return;
    }

    // Player movement: accept new input only when not mid-step
    if (!dialog?.active && !this._moving) {
      this._handleMovement(input);
    }

    // Smooth interpolation toward grid target
    this._interpolateMovement(dt);

    // Detection uses logical grid position (same as rendered cones)
    const stealth = world.globals.stealth;
    if (stealth) stealth.checkDetection(dt, this._pCol, this._pRow);

    this._checkInteractions(input, dialog);
    this._checkGoal(dialog);
  }

  render(dt) {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;

    const guards = this.world.queryTag('guard');

    // Vision cones -- change color based on alert state
    for (const guard of guards) {
      const sg = guard.get('StealthGuard');
      const stealth = this.world.globals.stealth;
      if (!stealth) continue;
      const tiles = stealth.getVisionTiles(guard);
      if (sg.alertState === 1) {
        const flash = 0.2 + Math.abs(Math.sin(sg.alertTimer * 5)) * 0.2;
        ctx.fillStyle = `rgba(255, 40, 40, ${flash})`;
      } else {
        ctx.fillStyle = VISION_CONE_COLOR;
      }
      for (const t of tiles) {
        ctx.fillRect(t.col * TILE_SIZE - cam.x, t.row * TILE_SIZE - cam.y, TILE_SIZE, TILE_SIZE);
      }
    }

    // Alert icon only on foxes that SEE you (not turning)
    for (const guard of guards) {
      const sg = guard.get('StealthGuard');
      if (sg.alertState !== 1) continue;
      const pos = guard.get('Position');
      const sx = pos.x - cam.x + TILE_SIZE / 2;
      const sy = pos.y - cam.y - 8;
      const pulse = 0.8 + Math.sin(Date.now() / 80) * 0.2;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff3333';
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', sx, sy);
      ctx.restore();
    }

    // Draw flower at goal position
    if (!this.goalReached) {
      const level = LEVELS[this.levelIdx];
      const gx = level.goal.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const gy = level.goal.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      const pulse = 0.6 + Math.sin(Date.now() / 500) * 0.3;
      const bob = Math.sin(Date.now() / 600) * 3;
      ctx.save();
      ctx.globalAlpha = pulse;
      drawFlower(ctx, 0, gx, gy + bob, 1.5);
      ctx.restore();
    }
  }

  _handleMovement(input) {
    if (!input) return;
    const dir = this._readDir(input);
    if (!dir) return;
    this._face(dir.dx, dir.dy);
    const tile = this._canEnter(dir.dx, dir.dy);
    if (tile === undefined) return;
    const destCol = this._pCol + dir.dx, destRow = this._pRow + dir.dy;

    // NPCs and guards are solid
    if (this._npcAt(destCol, destRow)) return;
    for (const g of this.world.queryTag('guard')) {
      const sg = g.get('StealthGuard');
      if (sg.gridCol === destCol && sg.gridRow === destRow) return;
    }

    this._commitStep(destCol, destRow);

    // Noise check
    if (NOISY_TILES.has(tile)) this._makeNoise(destCol, destRow, 2);
  }

  _makeNoise(col, row, radius) {
    const guards = this.world.queryTag('guard');
    for (const guard of guards) {
      const sg = guard.get('StealthGuard');
      if (sg.turning || sg.moving) continue;
      const gCol = sg.gridCol;
      const gRow = sg.gridRow;
      const dist = Math.abs(gCol - col) + Math.abs(gRow - row);
      if (dist <= radius) {
        const ddx = col - gCol, ddy = row - gRow;
        let newDir;
        if (Math.abs(ddx) > Math.abs(ddy)) newDir = ddx > 0 ? 1 : 3;
        else newDir = ddy > 0 ? 2 : 0;
        if (newDir !== sg.direction) {
          sg.turning = true;
          sg.turnTimer = 1.2;
          sg.turnDir = newDir;
          sg.prevDir = sg.direction;
        }
      }
    }
  }

  _checkInteractions(input, dialog) {
    if (!input?.actionPressed('interact')) return;
    if (dialog?.active) { dialog.advance(); return; }
    const npc = this._npcNear();
    if (npc) { this._talkCycle(npc, dialog); return; }
    this._facingTileTalk(TILE_DIALOG, dialog);
  }

  _checkGoal(dialog) {
    if (this._moving) return;
    const pCol = this._pCol;
    const pRow = this._pRow;
    const level = LEVELS[this.levelIdx];

    if (pCol === level.goal.col && pRow === level.goal.row) {
      this.goalReached = true;
      this.world?.globals?.audio?.playPickup();
      const mem = level.memoryItem;
      dialog.show([
        { speaker: '', text: `✦ Memory collected: ${mem.name}` },
        { speaker: '', text: `"${mem.flavor}"` },
      ], () => this._finishLevel(this.levelIdx));
    }
  }

  _respawn() {
    this.detected = false;
    this._pCol = this._startCol;
    this._pRow = this._startRow;
    this._visualX = this._pCol * TILE_SIZE;
    this._visualY = this._pRow * TILE_SIZE;
    this._moving = false;
    const pos = this.player.get('Position');
    pos.x = this._visualX;
    pos.y = this._visualY;
    this.player.get('Sprite').bobAmount = 0;
    const guards = this.world.queryTag('guard');
    for (const g of guards) g.get('StealthGuard').alertState = 0;
  }

  _showSelfTalk(trigger) {
    if (this.selfTalkTriggered[trigger]) return;
    this.selfTalkTriggered[trigger] = true;
    const level = LEVELS[this.levelIdx];
    const talk = level.selfTalk.find(s => s.trigger === trigger);
    if (talk) {
      const dialog = this.world.globals.dialog;
      if (dialog) dialog.show([{ speaker: 'Mikkel', text: talk.text }]);
    }
  }
}
