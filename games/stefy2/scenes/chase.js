/**
 * chase.js – Level 3 Provence lavender memory seek
 * Memory wisps hide in the lavender fields.
 * Find them all to restore the Silver Lavender.
 */
import { LEVELS_L3 } from '../data/levels.js';
import { drawFlower } from '../data/flowers.js';
import { TILE_REGIONS_DAY } from '../assets.js';
import { GridLevelScene, TILE_SIZE } from './grid-level.js';

const TILE_DIALOG = {
  1: [
    '(Stream! Maybe she\'d dip her toes in. I\'d watch from a safe dry distance.)',
    '(Clear water. Can\'t cross. Only one of should get wet.)',
  ],
  3: [
    '(Old oak. Like in Pocahontas. Maybe she\'d watch that movie with me.)',
    '(Cicadas screaming in the branches. Very relaxing. I prefer Stefy\'s voice though.)',
  ],
  5: [
    '(Lavender. Stefy would look good in lavender.)',
    '(She\'d fill the apartment with this stuff. I\'d sneeze for weeks. Worth it.)',
  ],
  7: [
    '(Stone farmhouse. Blue shutters. Fresh bread smell. Stefy probably has a really good recipe for bread.)',
    '(Someone\'s home. Someone\'s eating. I\'m standing in a field. All alone. Great.)',
  ],
  8: [
    '(Wooden footbridge. Holds my weight. I wish Stefy was here.)',
  ],
  9: [
    '(Flat rock. Perfect for a picnic. NOT why I\'m here.)',
  ],
  10: [
    '(Big boxes. No need to look inside, there\'s nothing I can give Stefy. I\'ll buy her anything she needs.)',
  ],
};

const FIND_RADIUS = 2;

export class ChaseScene extends GridLevelScene {
  constructor() {
    super('chase', 200);
    this.goalReached = false;
    this.introPlayed = false;
    this.selfTalkTriggered = {};
    this._wisps = [];
    this._currentWisp = 0;
    this._foundCount = 0;
  }

  enter(params) {
    this.world?.globals?.audio?.play('chase');
    const level = LEVELS_L3;
    this.goalReached = false;
    this.selfTalkTriggered = {};
    this.npcDialogIdx = {};
    const world = this.world;
    this._spawnLevel(level, { tileRegions: TILE_REGIONS_DAY, facing: 'right' });
    for (const npc of level.npcs) this._spawnNpc(npc);

    this._wisps = level.wispLocations.map(w => ({ ...w, found: false }));
    this._currentWisp = 0;
    this._foundCount = 0;

    if (!this.introPlayed) {
      this.introPlayed = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }

    this._showObjective('Find the scattered memories');
    document.getElementById('location-name').textContent = level.name;
  }

  update(dt) {
    const world = this.world;
    const dialog = world.globals.dialog;
    const input = world.globals.input;

    if (dialog?.active) {
      if (input?.actionPressed('advance')) dialog.advance();
      return;
    }
    if (this.goalReached) return;

    // H-key hint
    if (input?.actionPressed('hint') && !dialog?.active) {
      const wisp = this._wisps[this._currentWisp];
      if (wisp && !wisp.found) {
        dialog.show([{ speaker: 'Mikkel', text: '(Follow the purple glow to find the memory orb. Walk to it and press Space.)' }]);
      }
    }

    if (!this._moving) this._handleMovement(input);
    this._interpolateMovement(dt);

    // Check proximity to current orb
    const wisp = this._wisps[this._currentWisp];
    if (wisp && !wisp.found) {
      const dist = Math.abs(this._pCol - wisp.col) + Math.abs(this._pRow - wisp.row);
      if (dist <= FIND_RADIUS && input?.actionPressed('advance')) {
        this._foundWisp(wisp, dialog);
        return;
      }
    }

    this._checkInteractions(input, dialog);
  }

  _foundWisp(wisp, dialog) {
    wisp.found = true;
    this._foundCount++;
    this.world?.globals?.audio?.playPickup();
    const memLine = LEVELS_L3.memoryLines[this._currentWisp];
    const isLast = this._foundCount >= this._wisps.length;

    if (!this.selfTalkTriggered['first'] && this._foundCount === 1) {
      this.selfTalkTriggered['first'] = true;
    }

    dialog.show([{ speaker: '', text: `✦ "${memLine}"` }], () => {
      if (isLast) {
        this.goalReached = true;
        const mem = LEVELS_L3.memoryItem;
        dialog.show([
          { speaker: '', text: `✦ Memory restored: ${mem.name}` },
          { speaker: '', text: `"${mem.flavor}"` },
        ], () => this._finishLevel(2));
      } else {
        this._currentWisp++;
      }
    });
  }

  render() {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;

    // Draw found wisp markers (faded flowers)
    for (const w of this._wisps) {
      if (!w.found) continue;
      const fx = w.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const fy = w.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      ctx.save();
      ctx.globalAlpha = 0.3;
      drawFlower(ctx, 2, fx, fy, 1);
      ctx.restore();
    }

    // Draw current wisp as flower
    const wisp = this._wisps[this._currentWisp];
    if (!wisp || wisp.found || this.goalReached) {
      this._drawProgress(ctx);
      return;
    }

    const wx = wisp.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
    const wy = wisp.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
    const bob = Math.sin(Date.now() / 500) * 3;

    // Soft glow behind flower
    const grad = ctx.createRadialGradient(wx, wy + bob, 3, wx, wy + bob, 30);
    grad.addColorStop(0, `rgba(180,140,255,${0.3 * pulse})`);
    grad.addColorStop(1, 'rgba(180,140,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(wx - 35, wy + bob - 35, 70, 70);

    ctx.save();
    ctx.globalAlpha = pulse;
    drawFlower(ctx, 2, wx, wy + bob, 1.5);
    ctx.restore();

    this._drawProgress(ctx);
  }

  _drawProgress(ctx) {
    ctx.save();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.fillStyle = '#b19cd9';
    ctx.textAlign = 'right';
    ctx.fillText(`✦ ${this._foundCount}/${this._wisps.length}`, 630, 470);
    ctx.restore();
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
    const npc = this._npcNear();
    if (npc) { this._talkCycle(npc, dialog); return; }
    if (this._envTalk(LEVELS_L3.envInteractions, dialog)) return;
    this._facingTileTalk(TILE_DIALOG, dialog);
  }
}
