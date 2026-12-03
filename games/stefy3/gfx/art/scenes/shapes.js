/** shapes.js - 'scene:shapes': the special shapes at game size for the art check (moon, heart, sign letters, tulip, crown) */
// Reference versions in the sample's grids. The sheet's draw also shows, beside them, whatever the other groups have
// registered for the same things (the sign, the C, Duckie), so the two can be compared.
import { PALETTE as P } from '../../palette.js';
import { canvas, px, rect, blit, fromGrid, outlined } from './paint.js';

/** The sample's moon (draw_moon), exact: a radius-6 disc with its two craters; no outline, it sits on the sky. */
export function moon() {
  const s = canvas(12, 12);
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 12; x++) {
      if (Math.hypot(x + 0.5 - 6, y + 0.5 - 6) > 6) continue;
      const crater = (x - 4) ** 2 + (y - 4) ** 2 <= 2 || (x - 8) ** 2 + (y - 9) ** 2 <= 1;
      px(s, x, y, crater ? P.MOON_CRATER : P.MOON);
    }
  }
  return s;
}

export const HEART = [
  '.!!!.!!!.',
  '!??!!!!!!',
  '!?!!!!!!$',
  '!!!!!!!!$',
  '.!!!!!!$.',
  '..!!!!$..',
  '...!!$...',
  '....$....',
];

// the light-blue tulip: a three-tipped cup, the stem and two leaves
export const TULIP = [
  '.D.l.D.',
  '.DlDDd.',
  '.DlDDd.',
  '.DDDdd.',
  '..Ddd..',
  '...8...',
  '7..8..9',
  '78.8.99',
  '.78899.',
  '..889..',
  '...8...',
  '...8...',
];

// Duckie's crooked crown: left side up, one jewel, tilted to her right
export const CROWN = [
  'y..y...',
  'F..F..y',
  'FF.F..F',
  'FFFF.FF',
  'F!FFFFF',
  'ffffF!F',
  '....fff',
];

// the sign's letters, 7 rows (x = paint)
export const GLYPHS = {
  C: ['.xxx', 'x...', 'x...', 'x...', 'x...', 'x...', '.xxx'],
  A: ['.xx.', 'x..x', 'x..x', 'xxxx', 'x..x', 'x..x', 'x..x'],
  M: ['x...x', 'xx.xx', 'x.x.x', 'x...x', 'x...x', 'x...x', 'x...x'],
  P: ['xxx.', 'x..x', 'x..x', 'xxx.', 'x...', 'x...', 'x...'],
  I: ['xxx', '.x.', '.x.', '.x.', '.x.', '.x.', 'xxx'],
  N: ['x...x', 'xx..x', 'x.x.x', 'x..xx', 'x...x', 'x...x', 'x...x'],
  G: ['.xxx', 'x...', 'x...', 'x.xx', 'x..x', 'x..x', '.xxx'],
  S: ['.xxx', 'x...', 'x...', '.xx.', '...x', '...x', 'xxx.'],
  T: ['xxxxx', '..x..', '..x..', '..x..', '..x..', '..x..', '..x..'],
  E: ['xxxx', 'x...', 'x...', 'xxx.', 'x...', 'x...', 'xxxx'],
  F: ['xxxx', 'x...', 'x...', 'xxx.', 'x...', 'x...', 'x...'],
  Y: ['x...x', 'x...x', '.x.x.', '..x..', '..x..', '..x..', '..x..'],
  O: ['.xx.', 'x..x', 'x..x', 'x..x', 'x..x', 'x..x', '.xx.'],
  R: ['xxx.', 'x..x', 'x..x', 'xxx.', 'x.x.', 'x..x', 'x..x'],
};

/** Paints a word in the sign's letters (cream, a dark-wood drop shadow); returns the x after it. */
function word(s, text, x, y) {
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (!g) {
      x += 2;
      continue;
    }
    g.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) if (row[xx] === 'x') px(s, x + xx + 1, y + yy + 1, P.W2); });
    g.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) if (row[xx] === 'x') px(s, x + xx, y + yy, P.P0); });
    x += g[0].length + 1;
  }
  return x;
}

/** The gate sign at 72 x 14: a wooden board with CAMPEGGIO GARA; missing letters are left out ('_' in text). */
export function signBoard(text = 'CAMPEGGIO GARA') {
  const s = canvas(74, 16);
  rect(s, 1, 1, 72, 14, P.W1);
  rect(s, 1, 1, 72, 1, P.W0);
  rect(s, 1, 14, 72, 1, P.W2);
  const glyphs = [...text].map(c => (c === '_' ? 'C' : c));
  const width = glyphs.reduce((n, c) => n + (GLYPHS[c] ? GLYPHS[c][0].length + 1 : 2), -1);
  let x = 1 + Math.floor((72 - width) / 2);
  for (const ch of text) {
    const g = GLYPHS[ch === '_' ? 'C' : ch];
    if (ch !== '_') word(s, ch, x, 4);
    x += g ? g[0].length + 1 : 2;
  }
  outlined(s);
  return s;
}

/** A loose letter as a wooden cut-out (the fallen C is one): cream face, a shaded right side, outlined. */
export function looseLetter(ch) {
  const g = GLYPHS[ch];
  const s = canvas(g[0].length + 3, 9);
  g.forEach((row, yy) => {
    for (let xx = 0; xx < row.length; xx++) {
      if (row[xx] !== 'x') continue;
      px(s, xx + 2, yy + 1, P.P2);
      px(s, xx + 1, yy + 1, P.P0);
    }
  });
  return outlined(s);
}

/** Every pixel scaled by k (nearest). */
export function scaled(src, k) {
  const s = canvas(src.w * k, src.h * k);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px[y * s.w + x] = src.px[Math.floor(y / k) * src.w + Math.floor(x / k)];
  return s;
}

/** The pieces of the sheet: name, sprite. */
export function pieces() {
  return [
    ['moon', moon()],
    ['heart', fromGrid(HEART, 'shapes.heart')],
    ['tulip', fromGrid(TULIP, 'shapes.tulip')],
    ['crown', fromGrid(CROWN, 'shapes.crown')],
    ['C', looseLetter('C')],
    ['sign', signBoard()],
  ];
}

/** Where each piece sits on the 320 x 180 sheet: game size along the top, 3x below (all but the sign). */
export const SHEET_LAYOUT = { top: 26, zoomTop: 84, zoom: 3 };

/** Where each piece sits along the top row (x); its label goes beneath it. */
export const PIECE_X = Object.freeze({ moon: 17, heart: 52, tulip: 80, crown: 106, C: 142, sign: 162 });

/** The sheet: the paper, the pieces at 1x in a row and at 3x beneath; labels are drawn by the sheet's draw. */
export function sheet() {
  const s = canvas(320, 180);
  rect(s, 0, 0, 320, 180, P.SHEET_BG);
  const night = canvas(30, 30);
  rect(night, 0, 0, 30, 30, P.UI_PANEL);
  blit(s, night, 8, SHEET_LAYOUT.top - 8);
  const list = pieces();
  for (const [name, sp] of list) blit(s, sp, PIECE_X[name], SHEET_LAYOUT.top + (name === 'moon' ? 0 : 14 - sp.h));
  let zx = 8;
  for (const [name, sp] of list) {
    if (name === 'sign') continue;
    const z = scaled(sp, SHEET_LAYOUT.zoom);
    if (name === 'moon') {
      const bg = canvas(z.w + 8, z.h + 8);
      rect(bg, 0, 0, bg.w, bg.h, P.UI_PANEL);
      blit(s, bg, zx - 4, SHEET_LAYOUT.zoomTop - 4);
    }
    blit(s, z, zx, SHEET_LAYOUT.zoomTop);
    zx += z.w + 14;
  }
  return s;
}
