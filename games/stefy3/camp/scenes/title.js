/** title.js - the title: start day 1, continue from the save, or the controls yard (arrows and Space) */
import { Scene } from '../engine.js';
import { drawText, textWidth } from '../core/font.js';
import { readSave, clearSave } from '../core/save.js';
import { drawBox, uiBox, inkOf, COLORS } from '../gfx/greybox.js';
import { getArt } from '../gfx/art.js';

export class TitleScene extends Scene {
  constructor(storage) {
    super('title');
    this._storage = storage;
  }

  enter(params = {}) {
    this._save = readSave(this._storage);
    this._items = [];
    if (this._save && !params.done) this._items.push({ id: 'continue', text: 'Continue day 1' });
    this._items.push({ id: 'new', text: params.done ? 'Play day 1 again' : 'New game: day 1' });
    this._items.push({ id: 'yard', text: 'The controls yard' });
    this._ix = 0;
    this._done = params.done || null;
    this._t = 0;
    this.world.globals.audio?.play?.('title');
  }

  update(dt) {
    this._t += dt;
    const inp = this.world.globals.input;
    const n = this._items.length;
    if (inp.actionPressed('up')) this._ix = (this._ix + n - 1) % n;
    if (inp.actionPressed('down')) this._ix = (this._ix + 1) % n;
    if (inp.actionPressed('m')) this.world.globals.volume?.toggleMute();
    if (!inp.actionPressed('space')) return;
    const it = this._items[this._ix];
    if (it.id === 'continue') this.manager.transitionTo('camp', { save: this._save });
    else if (it.id === 'new') {
      clearSave(this._storage);
      this.manager.transitionTo('camp', {});
    } else this.manager.transitionTo('yard', {});
  }

  render() {
    const ctx = this.world.globals.renderer.ctx;
    const art = getArt('ui:title');
    if (art?.draw) art.draw(ctx, this._t);
    else {
      ctx.fillStyle = '#2a2440';
      ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = '#f6ecd8';
      ctx.fillRect(296, 8, 12, 12);
    }
    const title = 'Flowers for Stefy 3: Camping Stefy';
    drawText(ctx, title, 160 - textWidth(title) / 2, 34, '#ffe9a8', '#120c18');
    const sub = 'greybox (G0): boxes, controls, day 1';
    drawText(ctx, sub, 160 - textWidth(sub) / 2, 48, '#c8c0d8');
    if (this._done) {
      const d = 'Day 1 done. Day 2 comes later.';
      drawText(ctx, d, 160 - textWidth(d) / 2, 62, '#ffd36a');
    }
    this._items.forEach((it, i) => {
      const w = textWidth(it.text) + 12;
      const fill = i === this._ix ? '#ffe9a8' : COLORS.ui;
      if (art) uiBox(ctx, 'choice', 160 - w / 2, 84 + i * 18, w, 14, fill, COLORS.uiDark);
      else drawBox(ctx, 160 - w / 2, 84 + i * 18, w, 14, fill, COLORS.uiDark);
      drawText(ctx, it.text, 166 - w / 2, 86 + i * 18, art ? inkOf('choice').text : COLORS.text);
    });
    const keys = 'Arrows: choose · Space or Enter: start · M: mute';
    drawText(ctx, keys, 160 - textWidth(keys) / 2, 160, '#c8c0d8');
  }
}
