/** nap.js - the siesta's dream off the map (playtest 4, 1.5): the day's dream piece, the dream music, any key wakes them */
import { Scene } from '../engine.js';
import { drawText, textWidth } from '../core/font.js';
import { NAP_KEYS } from '../core/siesta.js';
import { uiBox, inkOf, COLORS } from '../gfx/greybox.js';
import { getArt } from '../gfx/art.js';

const DREAM_NOTE = 'A dream. Just watch. Any key: wake up';

export class NapScene extends Scene {
  constructor() {
    super('nap');
    this.game = null;
  }

  /** @param {{ game: object, back: string }} params - the camp's live game (it keeps running) and the scene to go back to */
  enter(params = {}) {
    this.game = params.game || null;
    this._back = params.back || 'camp';
    this._leaving = false;
    this._t = 0;
    // woken (Space) while the camp faded out: straight back, the dream never shows
    if (this.game && this.game.nap.phase !== 'dream') {
      this.manager.switchTo(this._back, { resume: true });
      return;
    }
    this.world.globals.audio?.play?.('dream');
  }

  exit() {
    this.game = null;
  }

  update(dt) {
    const g = this.game;
    if (!g) return;
    this._t += dt;
    if (!this._leaving) {
      const inp = this.world.globals.input;
      const p = (a) => inp.actionPressed(a);
      g.input({ space: p('space'), e: p('e'), q: p('q'), h: p('h'), r: p('r'), n: p('n'), esc: p('esc'), m: p('m'),
        up: p('up'), down: p('down'), left: p('left'), right: p('right') });
    }
    g.update(dt, { dx: 0, dy: 0 });
    if (g.nap.phase !== 'dream' && !this._leaving) {
      this._leaving = true;
      this.manager.transitionTo(this._back, { resume: true });
    }
  }

  render() {
    const ctx = this.world.globals.renderer?.ctx;
    const g = this.game;
    if (!ctx || !g) return;
    const art = getArt(`scene:${g.nap.dream}`);
    if (art?.draw) art.draw(ctx, this._t);
    else {
      ctx.fillStyle = '#2a2440';
      ctx.fillRect(0, 0, 320, 180);
      drawText(ctx, 'Zzz', 160 - textWidth('Zzz') / 2, 80, '#f6ecd8');
    }
    // a picture to watch, not to play (blind L1-17: she waited and walked in dream 7): it says so at the top
    {
      const w = textWidth(DREAM_NOTE) + 8;
      uiBox(ctx, 'keybar', 160 - w / 2, 3, w, 13, COLORS.ui, COLORS.uiDark);
      drawText(ctx, DREAM_NOTE, 164 - w / 2, 4, inkOf('keybar').text);
    }
    // the key hint, drawn like the camp's key bar (bottom right)
    const ink = inkOf('keybar');
    const text = NAP_KEYS.map(k => `${k.key}: ${k.text}`).join(' · ');
    const w = textWidth(text) + 8;
    uiBox(ctx, 'keybar', 318 - w, 165, w, 13, COLORS.ui, COLORS.uiDark);
    let x = 322 - w;
    NAP_KEYS.forEach((k, n) => {
      if (n) x = drawText(ctx, ' · ', x, 166, ink.text) + 1;
      x = drawText(ctx, k.key, x, 166, ink.key) + 1;
      x = drawText(ctx, ': ' + k.text, x, 166, ink.text) + 1;
    });
  }
}
