/** credits.js - the credits after the ending (plan 2.1): the week's mix-ups one by one in a polaroid under the rolling names, then the title */
import { Scene } from '../engine.js';
import { drawText, textWidth, wrap, LINE_HEIGHT } from '../core/font.js';
import { uiBox, inkOf, COLORS } from '../gfx/greybox.js';
import { getArt } from '../gfx/art.js';

// the names roll up between the garland and the album's polaroid, this fast
const TOP = 32;
const BOTTOM = 106;
const ROLL_PX_S = 9;
const ROW = 11;
// the week's mix-ups: one framed polaroid at a time, bottom left (clear of Duckie at the foot), its title just above it
const PHOTO_X = 10;
const PHOTO_W = 136;
const PHOTO_BOTTOM = 161;
const PHOTO_LINES = 2;
const ALBUM_TITLE = 'The week\'s mix-ups';
// each album photo stays this long; the title comes this long after the last name has rolled off
const PHOTO_S = 3.2;
const AFTER_S = 3;
// keys do nothing for this long (a Space tapped through the end card must not skip the credits)
const DEAF_S = 1.2;
const KEYS = 'Space: back to the title';

/** The credits' rows (an empty string is a gap). */
function creditRows() {
  return [
    'Campeggio Gara', '', 'A camp for Stefy,', 'built by Mikkel.', '',
    'The boss: Stefy', 'Staff, fired every day: Mikkel', '',
    'Guests: Emma, Joel and Ollie, Andri,', 'Ricky (behind the rope), Liiv,', 'brambuska, Charmie, Ju, Tom', 'and Duckie, of course.', '',
    'Seven flowers for Stefy.', 'Thank you for playing.', 'See u next summer.',
  ];
}

export class CreditsScene extends Scene {
  constructor() {
    super('credits');
  }

  /**
   * @param {{ album?: { caption: string, day: number }[], flowers?: number[], done?: number }} params - the week's album,
   *   the days whose hidden flower she found (the garland; all seven when not given), the last day played
   */
  enter(params = {}) {
    this._album = params.album || [];
    this._flowers = params.flowers || null;
    this._done = params.done || 7;
    this._rows = creditRows();
    this._t = 0;
    this._leaving = false;
    this.world.globals.audio?.play?.('ending');
  }

  _end() {
    if (this._leaving) return;
    this._leaving = true;
    this.manager.transitionTo('title', { done: this._done });
  }

  update(dt) {
    this._t += dt;
    const inp = this.world.globals.input;
    if (inp.actionPressed('m')) this.world.globals.volume?.toggleMute();
    const rolled = BOTTOM + this._rows.length * ROW - TOP;
    if (this._t > rolled / ROLL_PX_S + AFTER_S) this._end();
    if (this._t < DEAF_S) return;
    if (inp.actionPressed('space') || inp.actionPressed('esc')) this._end();
  }

  render() {
    const ctx = this.world.globals.renderer?.ctx;
    if (!ctx) return;
    const art = getArt('scene:credits');
    if (art?.draw) art.draw(ctx, { flowers: this._flowers });
    else {
      ctx.fillStyle = '#2a2440';
      ctx.fillRect(0, 0, 320, 180);
    }
    // a row fades in at the bottom and out at the top of the band, whole at every moment (blind D8 19b: a clip cut through
    // the glyphs and read as a render glitch)
    const y0 = BOTTOM - this._t * ROLL_PX_S;
    this._rows.forEach((r, i) => {
      const y = Math.round(y0 + i * ROW);
      const alpha = Math.min(1, (y - TOP) / ROW, (BOTTOM - ROW - y) / ROW);
      if (!r || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawText(ctx, r, 160 - textWidth(r) / 2, y, i === 0 ? '#ffe9a8' : '#f6ecd8', '#120c18');
      ctx.restore();
    });
    // the week's mix-ups under the names, clear of their roll: one caption at a time in a framed polaroid's photo window
    // (the window is dark, a photo: its caption in light ink)
    {
      const a = this._album.length ? this._album[Math.floor(this._t / PHOTO_S) % this._album.length] : null;
      // a week with no mix-ups keeps an empty album: the polaroid says so
      const text = a ? a.caption : 'The album: no mix-ups all week. Suspicious.';
      const rows = wrap(text, PHOTO_W - 10).slice(0, PHOTO_LINES);
      const ph = PHOTO_LINES * LINE_HEIGHT + 4;
      const h = ph + 14;
      const y = PHOTO_BOTTOM - h;
      drawText(ctx, ALBUM_TITLE, PHOTO_X + PHOTO_W / 2 - textWidth(ALBUM_TITLE) / 2, y - 13, '#ffe9a8', '#120c18');
      uiBox(ctx, 'polaroid', PHOTO_X, y, PHOTO_W, h, '#ffffff', COLORS.uiDark);
      const top = y + 3 + Math.floor((ph - rows.length * LINE_HEIGHT) / 2);
      rows.forEach((r, i) => drawText(ctx, r, PHOTO_X + PHOTO_W / 2 - textWidth(r) / 2, top + i * LINE_HEIGHT, '#f6ecd8'));
      if (a) {
        const day = `day ${a.day}`;
        drawText(ctx, day, PHOTO_X + PHOTO_W / 2 - textWidth(day) / 2, y + ph + 4, COLORS.text);
      }
    }
    if (this._t >= DEAF_S) {
      const ink = inkOf('keybar');
      const w = textWidth(KEYS) + 8;
      uiBox(ctx, 'keybar', 318 - w, 165, w, 13, COLORS.ui, COLORS.uiDark);
      drawText(ctx, KEYS, 322 - w, 166, ink.text);
    }
  }
}
