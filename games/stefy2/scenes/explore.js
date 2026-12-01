/**
 * explore.js – Level 4 Amazon jungle exploration
 * Fog-of-war discovery: explore the jungle to uncover the path to the orchid.
 * Vulnerability: going into the unknown together.
 */
import { LEVELS_L4 } from '../data/levels.js';
import { TILE_REGIONS_DAY } from '../assets.js';
import { GridLevelScene, TILE_SIZE } from './grid-level.js';
import { HintSystem } from './hints.js';
import { drawFlower } from '../data/flowers.js';

const TILE_DIALOG = {
  1: [
    '(Wide river. Fast current. Absolutely not swimming. Stefy is waiting for me.)',
    '(Dark water. Something moved. Nope. Nope nope nope.)',
    '(If she\'d want to swim, I\'d be on piranha watch. Division of labor.)',
  ],
  3: [
    '(Massive tree. Blocks out the sky. I feel very small. This must be how Stefy feels every day.)',
    '(Vines on everything. Looks almost like pretty hair.)',
  ],
  5: [
    '(Tropical flowers. Bright red. Beautiful. Maybe poisonous. A bit like Stefy.)',
    '(She\'d pick one. I\'d Google if it\'s toxic. Teamwork.)',
  ],
  8: [
    '(Rope bridge. Very Indiana Jones. Another movie I we could watch.)',
  ],
  9: [
    '(Mossy boulder. Disgusting. Like Emma.)',
  ],
  10: [
    '(Impenetrable undergrowth. Machete territory ... I have no machete.)',
  ],
};

const REVEAL_RADIUS = 3;

export class ExploreScene extends GridLevelScene {
  constructor() {
    super('explore', 160);
    this.goalReached = false;
    this.introPlayed = false;
    this.selfTalkTriggered = {};
    // Fog of war
    this._revealed = new Set();
    this._revealAlpha = new Map(); // key → 0..1 fade-in
    this._exploredPct = 0;
    this._landmarks = new Set();
    this._hints = new HintSystem();
    this._prevCol = 0; this._prevRow = 0;
  }

  enter(params) {
    this.world?.globals?.audio?.play('explore');
    const level = LEVELS_L4;
    this.goalReached = false;
    this.selfTalkTriggered = {};
    this.npcDialogIdx = {};
    this._revealed = new Set();
    this._revealAlpha = new Map();
    this._landmarks = new Set();
    const world = this.world;

    this._spawnLevel(level, { tileRegions: TILE_REGIONS_DAY });
    for (const npc of level.npcs) this._spawnNpc(npc);

    this._revealAround(this._pCol, this._pRow);

    if (!this.introPlayed) {
      this.introPlayed = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }
    this._showObjective('Explore the jungle. Find the orchid');
    document.getElementById('location-name').textContent = level.name;
  }

  update(dt) {
    const world = this.world;
    const dialog = world.globals.dialog;
    const input = world.globals.input;
    if (dialog?.active) { if (input?.actionPressed('advance')) dialog.advance(); return; }
    if (this.goalReached) return;

    if (!this._moving) this._handleMovement(input);
    this._interpolateMovement(dt);

    // Hint system
    const moved = this._pCol !== this._prevCol || this._pRow !== this._prevRow;
    this._prevCol = this._pCol; this._prevRow = this._pRow;
    this._hints.update(dt, moved, input, dialog,
      '(The orchid likes shade. Deep in the jungle, far from the path. Keep exploring.)');

    // Animate fog reveal
    for (const [key, a] of this._revealAlpha) {
      if (a < 1) this._revealAlpha.set(key, Math.min(1, a + dt * 4));
    }

    this._checkInteractions(input, dialog);
    this._checkGoal(dialog);
  }

  render() {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;
    const W = 640, H = 480;

    // Fog of war overlay -- draw black over unrevealed tiles
    const startCol = Math.floor(cam.x / TILE_SIZE) - 1;
    const startRow = Math.floor(cam.y / TILE_SIZE) - 1;
    const endCol = startCol + Math.ceil(W / TILE_SIZE) + 2;
    const endRow = startRow + Math.ceil(H / TILE_SIZE) + 2;

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const key = `${c},${r}`;
        const alpha = this._revealAlpha.get(key);
        if (alpha === undefined || alpha < 1) {
          const fogA = alpha === undefined ? 1 : 1 - alpha;
          ctx.fillStyle = `rgba(10,20,10,${fogA * 0.92})`;
          ctx.fillRect(c * TILE_SIZE - cam.x, r * TILE_SIZE - cam.y, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    // Goal glow if revealed
    const goalKey = `${LEVELS_L4.goal.col},${LEVELS_L4.goal.row}`;
    if (this._revealed.has(goalKey) && !this.goalReached) {
      const gx = LEVELS_L4.goal.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const gy = LEVELS_L4.goal.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      const pulse = 0.6 + Math.sin(Date.now() / 500) * 0.3;
      const bob = Math.sin(Date.now() / 600) * 3;
      ctx.save(); ctx.globalAlpha = pulse;
      drawFlower(ctx, 3, gx, gy + bob, 1.5);
      ctx.restore();
    }

    // Directional arrow + hint prompt
    if (!this.goalReached) {
      const px = this._pCol * TILE_SIZE, py = this._pRow * TILE_SIZE;
      const gx = LEVELS_L4.goal.col * TILE_SIZE, gy = LEVELS_L4.goal.row * TILE_SIZE;
      this._hints.renderArrow(ctx, px, py, gx, gy, cam.x, cam.y, W, H);
      this._hints.renderHintPrompt(ctx, W, H);
    }

    // Exploration counter
    ctx.save();
    ctx.font = '11px sans-serif';
    ctx.fillStyle = 'rgba(200,200,200,0.7)';
    ctx.textAlign = 'right';
    const pct = Math.min(100, Math.round(this._revealed.size / (50 * 30) * 100));
    ctx.fillText(`Explored: ${pct}%`, W - 10, 20);
    ctx.restore();
  }

  _revealAround(col, row) {
    for (let dr = -REVEAL_RADIUS; dr <= REVEAL_RADIUS; dr++) {
      for (let dc = -REVEAL_RADIUS; dc <= REVEAL_RADIUS; dc++) {
        if (Math.abs(dr) + Math.abs(dc) > REVEAL_RADIUS + 1) continue;
        const key = `${col + dc},${row + dr}`;
        if (!this._revealed.has(key)) {
          this._revealed.add(key);
          this._revealAlpha.set(key, 0);
        }
      }
    }
    // Landmark discovery triggers
    for (const lm of LEVELS_L4.landmarks) {
      const lkey = `${lm.col},${lm.row}`;
      if (this._revealed.has(lkey) && !this._landmarks.has(lm.id)) {
        this._landmarks.add(lm.id);
        const dialog = this.world.globals.dialog;
        if (dialog && !dialog.active) {
          dialog.show([{ speaker: 'Mikkel', text: lm.text }]);
        }
      }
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
    this._revealAround(destCol, destRow);
  }

  _checkInteractions(input, dialog) {
    if (!input?.actionPressed('interact')) return;
    if (dialog?.active) { dialog.advance(); return; }
    const npc = this._npcNear();
    if (npc) { this._talkCycle(npc, dialog); return; }
    if (this._envTalk(LEVELS_L4.envInteractions, dialog)) return;
    this._facingTileTalk(TILE_DIALOG, dialog);
  }

  _checkGoal(dialog) {
    if (this._pCol === LEVELS_L4.goal.col && this._pRow === LEVELS_L4.goal.row) {
      this.goalReached = true;
      this.world?.globals?.audio?.playPickup();
      const mem = LEVELS_L4.memoryItem;
      dialog.show([
        { speaker: '', text: `✦ Memory restored: ${mem.name}` },
        { speaker: '', text: `"${mem.flavor}"` },
      ], () => this._finishLevel(3));
    }
  }
}
