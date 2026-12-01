/**
 * trade.js – Level 5 Morocco trading/communication
 * Barter puzzle: trade items with NPCs in the right order to reach the rooftop.
 * Communication: listening and being heard.
 */
import { LEVELS_L5 } from '../data/levels.js';
import { TILE_REGIONS_DAY } from '../assets.js';
import { GridLevelScene, TILE_SIZE } from './grid-level.js';
import { drawFlower } from '../data/flowers.js';

const TILE_DIALOG = {
  4: [
    '(Rammed earth walls. Cool in the shade. We could nap here ... Focus.)',
    '(Medina walls. Thick, ancient, labyrinthine. I am lost. Again. Always lost without Stefy.)',
  ],
  5: [
    '(Bougainvillea climbing everything. Aggressively pink. Would she\'d love this?)',
    '(Potted flowers everywhere. I would buy her every single one.)',
  ],
  6: [
    '(Dusty. Dry. Hot. I love travel. (I am dying.))',
  ],
  7: [
    '(Riad entrance. The tilework is insane. I would tell her all the fun facts I know.)',
    '(Carved wood, colored glass. I want to live here. Can I live here? Not without Stefy.)',
  ],
  11: [
    '(Door says no. I respect that.)',
  ],
};


export class TradeScene extends GridLevelScene {
  constructor() {
    super('trade', 170);
    this.goalReached = false;
    this.introPlayed = false;
    // Trading state
    this._inventory = [];
    this._tradedWith = new Set();
    this._rooftopUnlocked = false;
  }

  enter(params) {
    this.world?.globals?.audio?.play('trade');
    const level = LEVELS_L5;
    this.goalReached = false;
    this.npcDialogIdx = {};
    this._inventory = [];
    this._tradedWith = new Set();
    this._rooftopUnlocked = false;
    const world = this.world;

    this._spawnLevel(level, { tileRegions: TILE_REGIONS_DAY });
    // Traders talk through _handleTrade, not cycling lines
    for (const npc of level.npcs) this._spawnNpc({ ...npc, dialog: [] });

    if (!this.introPlayed) {
      this.introPlayed = true;
      const dialog = world.globals.dialog;
      if (dialog) dialog.show(level.intro);
    }
    this._showObjective('Trade your way to the flower garden');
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
      dialog.show([{ speaker: 'Mikkel', text: '(Trade items with the merchants. Each one wants something specific. The garden gate opens when you\'ve made the right trades.)' }]);
      return;
    }

    if (!this._moving) this._handleMovement(input);
    this._interpolateMovement(dt);
    this._checkInteractions(input, dialog);
    if (this._rooftopUnlocked) this._checkGoal(dialog);
  }

  render() {
    const renderer = this.world?.globals?.renderer;
    if (!renderer) return;
    const cam = this.world.queryTag('camera')[0]?.get('Position');
    if (!cam) return;
    const ctx = renderer.ctx;

    // Inventory display
    ctx.save();
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(240,220,180,0.9)';
    ctx.textAlign = 'left';
    const inv = this._inventory.length ? this._inventory.join(', ') : '(empty)';
    ctx.fillText(`Carrying: ${inv}`, 10, 52);
    ctx.restore();

    // Garden gate (visible barrier when locked)
    if (!this._rooftopUnlocked) {
      const gateX = 45 * TILE_SIZE - cam.x;
      const gateY = 5 * TILE_SIZE - cam.y;
      // Iron gate bars
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(gateX, gateY, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = '#8a7a60';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const bx = gateX + 5 + i * 7;
        ctx.beginPath();
        ctx.moveTo(bx, gateY + 2);
        ctx.lineTo(bx, gateY + TILE_SIZE - 2);
        ctx.stroke();
      }
      // Lock icon
      ctx.fillStyle = '#c8a84e';
      ctx.beginPath();
      ctx.arc(gateX + TILE_SIZE / 2, gateY + TILE_SIZE / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(gateX + TILE_SIZE / 2 - 3, gateY + TILE_SIZE / 2 + 2, 6, 5);
    }

    // Goal indicator when unlocked
    if (this._rooftopUnlocked && !this.goalReached) {
      const gx = LEVELS_L5.goal.col * TILE_SIZE - cam.x + TILE_SIZE / 2;
      const gy = LEVELS_L5.goal.row * TILE_SIZE - cam.y + TILE_SIZE / 2;
      const pulse = 0.6 + Math.sin(Date.now() / 400) * 0.3;
      const bob = Math.sin(Date.now() / 600) * 3;
      ctx.save(); ctx.globalAlpha = pulse;
      drawFlower(ctx, 4, gx, gy + bob - 4, 1.5);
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
    // Garden gate blocks until unlocked
    if (destRow === 5 && destCol === 45 && !this._rooftopUnlocked) return;
    if (this._npcAt(destCol, destRow)) return;
    this._commitStep(destCol, destRow);
  }

  _checkInteractions(input, dialog) {
    if (!input?.actionPressed('interact')) return;
    if (dialog?.active) { dialog.advance(); return; }
    const npc = this._npcNear();
    if (npc) { this._handleTrade(this._npcId(npc)?.slice(4), dialog); return; }
    if (this._envTalk(LEVELS_L5.envInteractions, dialog)) return;
    this._facingTileTalk(TILE_DIALOG, dialog);
  }

  _handleTrade(npcId, dialog) {
    const trader = LEVELS_L5.traders.find(t => t.id === npcId);
    if (!trader) return;

    // Already traded
    if (this._tradedWith.has(npcId)) {
      dialog.show([{ speaker: trader.name, text: trader.doneText }]);
      return;
    }

    // Check if player has what this NPC wants
    if (trader.wants === null) {
      // First trader gives freely
      this._inventory.push(trader.gives);
      this._tradedWith.add(npcId);
      dialog.show(trader.giveDialog);
      this._checkTradeChainComplete(dialog);
      return;
    }

    const wantIdx = this._inventory.indexOf(trader.wants);
    if (wantIdx === -1) {
      dialog.show(trader.needDialog);
      return;
    }

    // Trade!
    this._inventory.splice(wantIdx, 1);
    if (trader.gives) this._inventory.push(trader.gives);
    this._tradedWith.add(npcId);
    this.world?.globals?.audio?.playPickup();
    dialog.show(trader.giveDialog);
    this._checkTradeChainComplete(dialog);
  }

  _checkTradeChainComplete(dialog) {
    const allTraded = LEVELS_L5.traders.every(t => this._tradedWith.has(t.id));
    if (allTraded && !this._rooftopUnlocked) {
      this._rooftopUnlocked = true;
      setTimeout(() => {
        if (!dialog.active) {
          dialog.show([
            { speaker: 'Mikkel', text: '(The garden gate is open now. Everyone helped me get here.)' },
            { speaker: 'Mikkel', text: '(All it took was listening to what each person needed.)' },
          ]);
        }
      }, 600);
    }
  }

  _checkGoal(dialog) {
    if (this._pCol === LEVELS_L5.goal.col && this._pRow === LEVELS_L5.goal.row) {
      this.goalReached = true;
      this.world?.globals?.audio?.playPickup();
      const mem = LEVELS_L5.memoryItem;
      dialog.show([
        { speaker: '', text: `✦ Memory restored: ${mem.name}` },
        { speaker: '', text: `"${mem.flavor}"` },
      ], () => this._finishLevel(4));
    }
  }
}
