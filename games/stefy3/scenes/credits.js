/** credits.js - the credits after the ending: the seven rent flowers with their captions, then the names, then the title */
import { Scene } from '../engine.js';
import { drawText, textWidth } from '../core/font.js';
import { uiBox, inkOf, COLORS } from '../gfx/greybox.js';
import { getArt } from '../gfx/art.js';
import { festaNames } from '../core/day7.js';

// the rows roll up under the garland, this fast
const TOP = 32;
const BOTTOM = 160;
const ROLL_PX_S = 9;
const ROW = 11;
// the title comes this long after the last row has rolled off
const AFTER_S = 3;
// keys do nothing for this long (a Space tapped through the end card must not skip the credits)
const DEAF_S = 1.2;
const KEYS = 'Space: back to the title';

// the rent's seven flowers with what each was for (outline-d7-ending.md)
const FLOWER_ROWS = ['Oleander. Emma\'s fault.', 'Hibiscus. I was the firstt.', 'Basil. MY basil.', 'The rose. The storm lost.',
  'Cyclamen. I scream strategically.', 'Moonflower. Tom says sorry.', 'Forget-me-not. Three bouquets now.'];

/** The guests who came this week (core/day7.js), a party a row; the week's festa table when day 7 did not run here. */
function guestRows() {
  const names = festaNames();
  if (!names?.length) return ['Guests: everyone at the festa table.'];
  return ['Guests:', ...names];
}

/** The credits' rows (an empty string is a gap). */
function creditRows() {
  return [
    'Seven flowers, seven days of rent:', '',
    ...FLOWER_ROWS, '',
    'Campeggio Gara', '', 'A camp for Stefy,', 'built by Mikkel.', '',
    'The boss: Stefy', 'Staff, fired every day: Mikkel', '',
    ...guestRows(), 'And Duckie, of course.', '',
    'Seven flowers for Stefy.', 'Thank you for playing.', 'See u next summer.',
  ];
}

export class CreditsScene extends Scene {
  constructor() {
    super('credits');
  }

  /** @param {{ jar?: number, done?: number }} params - the flowers in the rent jar (the garland's days), the last day played */
  enter(params = {}) {
    this._flowers = params.jar !== undefined ? Array.from({ length: params.jar }, (_, i) => i + 1) : null;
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
    if (this._t >= DEAF_S) {
      const ink = inkOf('keybar');
      const w = textWidth(KEYS) + 8;
      uiBox(ctx, 'keybar', 318 - w, 165, w, 13, COLORS.ui, COLORS.uiDark);
      drawText(ctx, KEYS, 322 - w, 166, ink.text);
    }
  }
}
