/** title.js - the title: start day 1, continue from the save, or go to Stefy 1 or 2 (arrows and Space) */
import { Scene } from '../engine.js';
import { drawText, textWidth } from '../core/font.js';
import { readSave, clearSave, weekOfSave } from '../core/save.js';
import { DAYS, hasDay } from '../data/days/index.js';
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
    const sv = this._save;
    // a finished day's save (its porch's end) opens the next day, carrying the week; one in progress continues
    const ended = sv?.dusk === 'end';
    const day = sv?.day || 1;
    if (sv && ended && hasDay(day + 1)) this._items.push({ id: 'next', text: 'Day ' + (day + 1) + ': start', day: day + 1, prev: weekOfSave(sv) });
    if (sv && !ended && !params.done) this._items.push({ id: 'continue', text: 'Continue day ' + day });
    if (sv && ended && day > 1) this._items.push({ id: 'next', text: 'Play day ' + day + ' again', day, prev: sv.prev });
    this._items.push({ id: 'new', text: params.done && day === 1 ? 'Play day 1 again' : 'New game: day 1' });
    // the controls yard is off the menu (playtest 6, F3); the first two games instead
    this._items.push({ id: 'link', text: 'Play Flowers for Stefy 1', href: '../stefy1/' });
    this._items.push({ id: 'link', text: 'Play Flowers for Stefy 2', href: '../stefy2/' });
    this._ix = 0;
    this._confirm = false;
    this._done = params.done || null;
    this._t = 0;
    this.world.globals.audio?.play?.('title');
  }

  update(dt) {
    this._t += dt;
    const inp = this.world.globals.input;
    const n = this._items.length;
    if (inp.actionPressed('m')) this.world.globals.volume?.toggleMute();
    // New game over a day in progress asks once (Space: yes; any other key: no)
    if (this._confirm) {
      const any = ['up', 'down', 'left', 'right', 'space', 'e', 'q', 'h', 'r', 'm', 'esc'].some(a => inp.actionPressed(a));
      if (!any) return;
      this._confirm = false;
      if (!inp.actionPressed('space')) return;
      clearSave(this._storage);
      this.manager.transitionTo('camp', {});
      return;
    }
    if (inp.actionPressed('up')) this._ix = (this._ix + n - 1) % n;
    if (inp.actionPressed('down')) this._ix = (this._ix + 1) % n;
    if (!inp.actionPressed('space')) return;
    const it = this._items[this._ix];
    if (it.id === 'continue') this.manager.transitionTo('camp', { save: this._save });
    else if (it.id === 'next') this.manager.transitionTo('camp', { day: it.day, prev: it.prev });
    else if (it.id === 'new') {
      if (this._save && this._save.dusk !== 'end' && !this._done) {
        this._confirm = true;
        return;
      }
      clearSave(this._storage);
      this.manager.transitionTo('camp', {});
    } else if (it.href) window.location.href = it.href;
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
    const title = 'Flowers for Stefy 3: Campeggio Gara';
    drawText(ctx, title, 160 - textWidth(title) / 2, 34, '#ffe9a8', '#120c18');
    if (this._done) {
      // the last day's end (after the credits): the week is done, nothing comes later
      const d = DAYS[this._done]?.ending ? 'The week is done. Grazie, Stefy.' : hasDay(this._done + 1) ? 'Day ' + this._done + ' done.' : 'Day ' + this._done + ' done. Day ' + (this._done + 1) + ' comes later.';
      drawText(ctx, d, 160 - textWidth(d) / 2, 62, '#ffd36a');
    }
    // five choices (a finished day's next and again) close up so the last clears the key line
    const gap = this._items.length > 4 ? 15 : 18;
    this._items.forEach((it, i) => {
      const w = textWidth(it.text) + 12;
      const fill = i === this._ix ? '#ffe9a8' : COLORS.ui;
      if (art) uiBox(ctx, 'choice', 160 - w / 2, 84 + i * gap, w, 14, fill, COLORS.uiDark);
      else drawBox(ctx, 160 - w / 2, 84 + i * gap, w, 14, fill, COLORS.uiDark);
      drawText(ctx, it.text, 166 - w / 2, 86 + i * gap, art ? inkOf('choice').text : COLORS.text);
    });
    const keys = this._confirm ? 'Start over? This day is lost. Space: yes · Esc: no' : 'Arrows: choose · Space or Enter: start · M: mute';
    drawText(ctx, keys, 160 - textWidth(keys) / 2, 160, this._confirm ? '#ffd36a' : '#c8c0d8');
  }
}
