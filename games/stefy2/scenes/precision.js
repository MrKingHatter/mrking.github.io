/**
 * precision.js – Level 6 Denmark precision movement
 * Navigate a narrow cliffside path without falling. One wrong step = restart.
 * Courage: being careful with someone's heart.
 */
import { LEVELS_L6 } from '../data/levels.js';
import { drawFlower } from '../data/flowers.js';
import { TILE_REGIONS_DAY } from '../assets.js';
import { GridLevelScene, TILE_SIZE } from './grid-level.js';

const TILE_DIALOG = {
  1: [
    '(Waves far below. Don\'t look down. I looked down. Mistake...)',
    '(Focus, Mikkel. Focus on Stefy.)',
  ],
  5: [
    '(Yellow blooms on chalk. Stubborn little things. Remind me of someone.)',
  ],
  6: [
    '(Path crumbles at the edges. GREAT. LOVE THAT.)',
  ],
  9: [
    '(Solid rock. The one stable thing on this entire cliff. Like our relationship could be.)',
  ],
};

const SOLID = [3, 4, 7, 9, 10]; // water is not solid here: it is a cliff drop
const FALL_TILES = [1]; // water=cliff drop
const CRUMBLE_TILE = 6; // sand: safe once, then collapses to water

export class PrecisionScene extends GridLevelScene {
  constructor() {
    super('precision', 140); // slow and deliberate
    this.goalReached = false;
    this.introPlayed = false;
    this.selfTalkTriggered = {};
    this._falling = false; this._fallTimer = 0;
    this._checkpointCol = 0; this._checkpointRow = 0;
    this._stepCount = 0;
    this._crumbledTiles = []; // track crumbled sand positions for respawn restore
  }

  enter(params) {
    this.world?.globals?.audio?.play('precision');
    const level = LEVELS_L6;
    this.goalReached = false;
    this.selfTalkTriggered = {};
    this.npcDialogIdx = {};
    this._falling = false;
    this._stepCount = 0;
    this._crumbledTiles = [];
    const world = this.world;

    this._spawnLevel(level, { solid: SOLID, tileRegions: TILE_REGIONS_DAY, facing: 'right' });
    this._checkpointCol = level.start.col; this._checkpointRow = level.start.row;
    for (const npc of level.npcs) this._spawnNpc(npc);

    if (!this.introPlayed) {
      this.introPlayed = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }
    this._showObjective('Reach the bluebell, one careful step at a time');
    document.getElementById('location-name').textContent = level.name;
  }

  update(dt) {
    const world = this.world;
    const dialog = world.globals.dialog;
    const input = world.globals.input;
    if (dialog?.active) { if (input?.actionPressed('advance')) dialog.advance(); return; }
    if (this.goalReached) return;

    // H-key hint
    if (input?.actionPressed('hint')) {
      dialog.show([{ speaker: 'Mikkel', text: '(Tap, don\'t hold. One step per press. The sandy patches crumble behind you, so choose your path carefully.)' }]);
      return;
    }

    if (this._falling) {
      this._fallTimer -= dt;
      if (this._fallTimer <= 0) this._respawn();
      return;
    }

    // Precision: only move on press, not hold (deliberate steps)
    if (!this._moving) this._handleMovement(input);
    this._interpolateMovement(dt);
    this._checkInteractions(input, dialog);
    this._checkGoal(dialog);
  }

  render() {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;

    // Falling flash
    if (this._falling) {
      const flash = Math.sin(this._fallTimer * 10) * 0.3;
      ctx.fillStyle = `rgba(100,150,200,${0.2 + flash})`;
      ctx.fillRect(0, 0, 640, 480);
    }

    // Wind particles for atmosphere
    const t = Date.now() / 1000;
    ctx.save(); ctx.globalAlpha = 0.3;
    for (let i = 0; i < 8; i++) {
      const x = ((t * 40 + i * 80) % 700) - 30;
      const y = 100 + i * 50 + Math.sin(t + i) * 20;
      ctx.fillStyle = '#aaccdd';
      ctx.fillRect(x, y, 12 + Math.sin(i) * 4, 1);
    }
    ctx.restore();

    // Goal glow
    if (!this.goalReached) {
      const gx = LEVELS_L6.goal.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const gy = LEVELS_L6.goal.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      const pulse = 0.6 + Math.sin(Date.now() / 400) * 0.3;
      const bob = Math.sin(Date.now() / 600) * 3;
      ctx.save(); ctx.globalAlpha = pulse;
      drawFlower(ctx, 5, gx, gy + bob, 1.5);
      ctx.restore();
    }
  }

  _handleMovement(input) {
    if (!input) return;
    // One step per key press (actionPressed, not actionDown)
    const dir = this._readDir(input, true);
    if (!dir) return;
    this._face(dir.dx, dir.dy);
    const tile = this._canEnter(dir.dx, dir.dy);
    if (tile === undefined) return;
    const destCol = this._pCol + dir.dx, destRow = this._pRow + dir.dy;

    // Fall tiles -- step onto them and fall
    if (FALL_TILES.includes(tile)) {
      this._pCol = destCol; this._pRow = destRow;
      this._moving = true;
      this._falling = true;
      this._fallTimer = 0.8;
      this.world?.globals?.audio?.playTone(150, 0.4, 'sawtooth', 0.3);
      if (!this.selfTalkTriggered['fall']) {
        this.selfTalkTriggered['fall'] = true;
        const dialog = this.world.globals.dialog;
        const st = LEVELS_L6.selfTalk.find(s => s.trigger === 'fall');
        if (st && dialog && !dialog.active) dialog.show([{ speaker: 'Mikkel', text: st.text }]);
      }
      return;
    }

    // Crumble tiles -- collapse after stepping off, not onto
    const srcTile = this._mapData[this._pRow]?.[this._pCol];
    if (srcTile === CRUMBLE_TILE) {
      this._mapData[this._pRow][this._pCol] = 1;
      this._crumbledTiles.push({ col: this._pCol, row: this._pRow });
      if (!this.selfTalkTriggered['crumble']) {
        this.selfTalkTriggered['crumble'] = true;
        const dialog = this.world.globals.dialog;
        if (dialog && !dialog.active) dialog.show([{ speaker: 'Mikkel', text: '(The ground crumbled behind me. No going back. Only forward.)' }]);
      }
    }

    this._commitStep(destCol, destRow);
    this._stepCount++;

    // Checkpoints
    for (const cp of LEVELS_L6.checkpoints) {
      if (destCol === cp.col && destRow === cp.row) {
        this._checkpointCol = cp.col; this._checkpointRow = cp.row;
      }
    }
  }

  _respawn() {
    this._falling = false;
    // Restore all crumbled sand tiles so player can retrace path
    for (const t of this._crumbledTiles) {
      this._mapData[t.row][t.col] = CRUMBLE_TILE;
    }
    this._crumbledTiles = [];
    this._pCol = this._checkpointCol; this._pRow = this._checkpointRow;
    this._visualX = this._pCol * TILE_SIZE; this._visualY = this._pRow * TILE_SIZE;
    this._moving = false;
    const pos = this.player.get('Position');
    pos.x = this._visualX; pos.y = this._visualY;
    this.selfTalkTriggered['fall'] = false;
  }

  _checkInteractions(input, dialog) {
    if (!input?.actionPressed('interact')) return;
    if (dialog?.active) { dialog.advance(); return; }
    const npc = this._npcNear();
    if (npc) { this._talkCycle(npc, dialog); return; }
    if (this._envTalk(LEVELS_L6.envInteractions, dialog)) return;
    this._facingTileTalk(TILE_DIALOG, dialog);
  }

  _checkGoal(dialog) {
    if (this._pCol === LEVELS_L6.goal.col && this._pRow === LEVELS_L6.goal.row) {
      this.goalReached = true;
      this.world?.globals?.audio?.playPickup();
      const mem = LEVELS_L6.memoryItem;
      dialog.show([
        { speaker: '', text: `✦ Memory restored: ${mem.name}` },
        { speaker: '', text: `"${mem.flavor}"` },
      ], () => this._finishLevel(5));
    }
  }
}
