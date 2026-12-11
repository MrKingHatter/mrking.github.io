/** guestbook.js - the dusk guest book: an open book (cover, two pages, gutter, ribbon) and the day's entry written in it */
// The left page is the entry as a guest writes it: the date heading, the caption in ink on faint rules, the stars
// (earned gold, not earned an outline) each with a tiny drawn icon for what it is for. The right page holds the day's
// pressed flower under its heading ("Flowers for Stefy", underlined by hand) and a small sketch of the sign with its
// letter back.
// Nothing is drawn across the gutter; the ribbon hangs from the top edge over the spine.
import { PALETTE } from '../../palette.js';
import { drawText, wrap, textWidth, LINE_HEIGHT } from '../../../core/font.js';
import { rr, hex } from './frames.js';

const P = PALETTE;
const INK = P.CHAR_B_LC;
const RULE = P.P1;
const GUTTER = 6;
const MARGIN = 9;
const RULE_GAP = 11;
const MAX_CAPTION_LINES = 4;

function px(ctx, x, y, col, w = 1, h = 1) {
  ctx.fillStyle = hex(col);
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

/** Paints a grid of keys at (x, y); '.' is empty. */
function grid(ctx, rows, x, y, keys) {
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (keys[row[c]] !== undefined) px(ctx, x + c, y + r, keys[row[c]]);
  });
}

/** A filled disc of radius r (pixel centres inside r + 0.3). */
function disc(ctx, cx, cy, r, col) {
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) if (dx * dx + dy * dy <= (r + 0.3) * (r + 0.3)) px(ctx, cx + dx, cy + dy, col);
  }
}

/** The page rects of a book drawn at (x, y, w, h): [left, right], each { x, y, w, h }, the gutter left out. */
export function pagesOf(x, y, w, h) {
  const mid = x + Math.floor(w / 2);
  const top = y + 3;
  const ph = h - 8;
  return [{ x: x + 4, y: top, w: mid - GUTTER - x - 4, h: ph }, { x: mid + GUTTER, y: top, w: x + w - 4 - mid - GUTTER, h: ph }];
}

/** The open book: leather cover, two pages curving into the gutter, the spine and the ribbon from the top edge. */
export function book(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, P.OUTLINE, 2);
  rr(ctx, x + 1, y + 1, w - 2, h - 2, P.T3, 1);
  rr(ctx, x + 1, y + 1, w - 2, h - 3, P.T1, 1);
  const mid = x + Math.floor(w / 2);
  // the page block: paper edges under each page, then the pages
  rr(ctx, x + 3, y + 3, w - 6, h - 6, P.P2, 1);
  rr(ctx, x + 4, y + 3, mid - x - 4, h - 8, P.P0, 1);
  rr(ctx, mid, y + 3, x + w - 4 - mid, h - 8, P.P0, 1);
  // the gutter: the paper darkens as it curves into the spine
  px(ctx, mid - GUTTER, y + 3, P.P1, GUTTER - 2, h - 8);
  px(ctx, mid - 2, y + 3, P.P2, 2, h - 8);
  px(ctx, mid, y + 3, P.ST1, 1, h - 8);
  px(ctx, mid + 1, y + 3, P.P2, 2, h - 8);
  px(ctx, mid + 3, y + 3, P.P1, GUTTER - 3, h - 8);
  // the ribbon: from the top edge down over the spine, a forked end in the gutter
  const rl = 22;
  px(ctx, mid - 1, y, P.OL_DARK, 3, 1);
  px(ctx, mid - 1, y + 1, P.OL_PINK, 3, rl);
  px(ctx, mid + 1, y + 1, P.OL_DARK, 1, rl);
  px(ctx, mid - 1, y + 1 + rl, P.OL_PINK, 1, 1);
  px(ctx, mid + 1, y + 1 + rl, P.OL_DARK, 1, 1);
}

const STAR = [
  '....O....',
  '...OFO...',
  'OOOFFFOOO',
  'OFFFFFFFO',
  '.OFFFFFO.',
  '..OFFFO..',
  '.OFFOFFO.',
  '.OFO.OFO.',
  '.OO...OO.',
];

/** What each star is for, as a tiny drawn icon: the guests (a heart), the hidden flower, the two together. */
const MEANINGS = [
  ['.U.U.', 'UUUUU', 'UUUUQ', '.UUQ.', '..Q..'],
  ['.U.U.', 'UUFUU', '.UQU.', '..2..', '.22..'],
  ['.k...k.', 'kkk.kkk', '.kkkkk.', '.k...k.', 'k.k.k.k'],
];
const MEANING_KEYS = { U: P.OL_PINK, Q: P.OL_DARK, F: P.GOLD, '2': P.G3, k: INK };

function star(ctx, x, y, earned) {
  if (earned) {
    grid(ctx, STAR, x, y, { O: P.GOLD_D, F: P.GOLD });
    px(ctx, x + 4, y + 2, P.BULB);
  } else grid(ctx, STAR, x, y, { O: P.P2 });
}

/** A long narrow leaf from (x, y) in direction (dx, dy), len pixels, with its midrib. */
function leaf(ctx, x, y, dx, dy, len) {
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  for (let i = 0; i <= len; i++) {
    const half = Math.sin(Math.PI * i / len) * 1.6;
    for (let s = -2; s <= 2; s++) {
      if (Math.abs(s) > half + 0.2) continue;
      px(ctx, x + ux * i - uy * s, y + uy * i + ux * s, s === 0 ? P.G3 : P.G2);
    }
  }
}

/** One five-petal bloom at (cx, cy): petals, their shade, the centre. */
function bloom(ctx, cx, cy, r, petal, shade, centre, turn = 0) {
  for (let i = 0; i < 5; i++) {
    const a = turn + i * Math.PI * 2 / 5;
    disc(ctx, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), r * 0.62, petal);
  }
  for (let i = 0; i < 5; i++) {
    const a = turn + i * Math.PI * 2 / 5 + 0.5;
    px(ctx, Math.round(cx + Math.cos(a) * r * 0.9), Math.round(cy + Math.sin(a) * r * 0.9), shade);
  }
  disc(ctx, cx, cy, Math.max(0.6, r * 0.3), centre);
}

/** A strip of tape across (x, y), w wide, tilted by `lean` px over its width. */
function tape(ctx, x, y, w, lean) {
  for (let i = 0; i < w; i++) {
    const yy = y + Math.round(lean * i / w);
    px(ctx, x + i, yy, P.ST0, 1, 4);
    px(ctx, x + i, yy + 4, P.ST1);
  }
  px(ctx, x, y, P.ST1, 1, 4);
}

/** Pressed flowers by the day's flower id, drawn flat around (cx, cy) in about 40 x 48. */
const PRESSED = {
  oleander(ctx, cx, cy) {
    px(ctx, cx, cy - 6, P.G3, 1, 26);
    px(ctx, cx + 1, cy + 4, P.G3, 1, 16);
    leaf(ctx, cx, cy + 6, -1, 0.9, 17);
    leaf(ctx, cx + 1, cy + 9, 1, 0.75, 17);
    leaf(ctx, cx, cy + 15, -1, 0.35, 14);
    bloom(ctx, cx - 6, cy - 10, 5, P.OL_PINK, P.OL_DARK, P.OL_LIGHT, 0.3);
    bloom(ctx, cx + 7, cy - 8, 4, P.OL_LIGHT, P.OL_PINK, P.OL_DARK, 1.1);
    bloom(ctx, cx, cy - 18, 3, P.OL_PINK, P.OL_DARK, P.OL_LIGHT, 0.7);
  },
  // day 2's hibiscus: one wide red bloom with a long gold stamen, two broad leaves (red as in the world: playtest 2)
  hibiscus(ctx, cx, cy) {
    px(ctx, cx, cy - 6, P.G3, 1, 26);
    leaf(ctx, cx, cy + 6, -1, 0.9, 15);
    leaf(ctx, cx + 1, cy + 11, 1, 0.8, 15);
    bloom(ctx, cx, cy - 11, 8, P.T1, P.T3, P.T2, 0.6);
    px(ctx, cx, cy - 19, P.GOLD, 1, 8);
    px(ctx, cx - 1, cy - 20, P.GOLD, 3, 1);
  },
  // day 1's blue tulip: a light-blue cup of three petals on a straight stem, two long leaves
  tulip(ctx, cx, cy) {
    px(ctx, cx, cy - 10, P.G3, 1, 30);
    leaf(ctx, cx, cy + 6, -1, 0.8, 16);
    leaf(ctx, cx + 1, cy + 10, 1, 0.7, 14);
    disc(ctx, cx, cy - 14, 5, P.CHAR_D);
    disc(ctx, cx - 3, cy - 18, 2.4, P.CHAR_D);
    disc(ctx, cx + 3, cy - 18, 2.4, P.CHAR_D);
    disc(ctx, cx, cy - 19, 2.4, P.CHAR_D_LC);
    px(ctx, cx + 2, cy - 15, P.CHAR_D_LC, 2, 4);
  },
  // day 3's basil: a sprig of green leaves in pairs with a few small white flowers at the top
  basil(ctx, cx, cy) {
    px(ctx, cx, cy - 12, P.G3, 1, 30);
    for (const [dy, len] of [[10, 9], [2, 8], [-6, 6]]) {
      leaf(ctx, cx, cy + dy, -1, -0.4, len);
      leaf(ctx, cx + 1, cy + dy, 1, -0.4, len);
    }
    for (const dy of [-12, -15, -18]) {
      px(ctx, cx - 1, cy + dy, P.CHAR_V_LC);
      px(ctx, cx + 1, cy + dy - 1, P.CHAR_V_LC);
    }
  },
  // day 4's daisy: white petals round a gold eye on a thin stem
  daisy(ctx, cx, cy) {
    px(ctx, cx, cy - 6, P.G3, 1, 26);
    leaf(ctx, cx, cy + 10, -1, 0.5, 10);
    leaf(ctx, cx + 1, cy + 13, 1, 0.5, 9);
    bloom(ctx, cx, cy - 12, 5, P.CHAR_V_LC, P.CHAR_V, P.GOLD, 0.3);
    bloom(ctx, cx, cy - 12, 5, P.CHAR_V_LC, P.CHAR_V, P.GOLD, 0.9);
  },
  // day 5's cyclamen: swept-back pink petals over round leaves
  cyclamen(ctx, cx, cy) {
    px(ctx, cx, cy - 10, P.G3, 1, 28);
    disc(ctx, cx - 5, cy + 12, 4, P.G2);
    disc(ctx, cx + 5, cy + 13, 4, P.G2);
    for (const [dx, dy] of [[-3, -18], [0, -20], [3, -18]]) disc(ctx, cx + dx, cy + dy, 2.2, P.OL_PINK);
    px(ctx, cx - 1, cy - 14, P.OL_DARK, 3, 3);
  },
  // day 4's storm-saved rose: one bloom on a long stem with two leaves and a thorn
  rose(ctx, cx, cy) {
    px(ctx, cx, cy - 8, P.G3, 1, 28);
    leaf(ctx, cx, cy + 4, -1, 0.8, 13);
    leaf(ctx, cx + 1, cy + 10, 1, 0.7, 13);
    px(ctx, cx + 1, cy + 1, P.G2);
    bloom(ctx, cx, cy - 13, 6, P.OL_PINK, P.OL_DARK, P.OL_LIGHT, 0.5);
    bloom(ctx, cx, cy - 13, 3, P.OL_DARK, P.OL_PINK, P.OL_LIGHT, 1.3);
  },
  // day 5's sea lavender: a forked stem with small violet heads along each branch
  seaLavender(ctx, cx, cy) {
    px(ctx, cx, cy - 4, P.G3, 1, 26);
    px(ctx, cx - 6, cy - 14, P.G3, 1, 10);
    px(ctx, cx + 6, cy - 12, P.G3, 1, 8);
    px(ctx, cx - 6, cy - 4, P.G3, 6, 1);
    px(ctx, cx + 1, cy - 4, P.G3, 6, 1);
    leaf(ctx, cx, cy + 12, -1, 0.5, 10);
    for (let i = 0; i < 4; i++) {
      bloom(ctx, cx - 6, cy - 16 + i * 3, 1, P.CHAR_L, P.CHAR_X, P.CHAR_L, i);
      bloom(ctx, cx + 6, cy - 14 + i * 3, 1, P.CHAR_L, P.CHAR_X, P.CHAR_L, i + 1);
      bloom(ctx, cx, cy - 8 + i * 3, 1, P.CHAR_L, P.CHAR_X, P.CHAR_L, i + 2);
    }
  },
  // day 6's moonflower: a big pale open bloom with a gold heart, a closed bud beside it, two leaves
  moonflower(ctx, cx, cy) {
    px(ctx, cx, cy - 4, P.G3, 1, 24);
    px(ctx, cx + 1, cy + 6, P.G3, 1, 14);
    leaf(ctx, cx, cy + 8, -1, 0.7, 13);
    leaf(ctx, cx + 1, cy + 12, 1, 0.6, 12);
    bloom(ctx, cx, cy - 10, 7, P.CHAR_L, P.CHAR_X, P.GOLD, 0.4);
    bloom(ctx, cx, cy - 10, 2, P.GOLD, P.CHAR_L, P.GOLD, 0);
    bloom(ctx, cx + 8, cy + 2, 2, P.CHAR_L, P.CHAR_X, P.GOLD, 0.9);
  },
  // day 7's forget-me-not: a slim stem with a cluster of tiny light-blue five-petal flowers
  forgetmenot(ctx, cx, cy) {
    px(ctx, cx, cy - 6, P.G3, 1, 26);
    leaf(ctx, cx, cy + 8, -1, 0.6, 10);
    leaf(ctx, cx + 1, cy + 12, 1, 0.5, 9);
    for (const [dx, dy] of [[0, -10], [-5, -7], [5, -6], [-2, -14], [3, -13]]) bloom(ctx, cx + dx, cy + dy, 2, P.CHAR_L_LC, P.CHAR_L, P.GOLD, dx);
  },
  // the last page (day 7): the week's seven pressed flowers tied in one small bunch, the stems crossed under a ribbon
  seven(ctx, cx, cy) {
    // a taller bunch than one flower: set lower, under the page's heading
    cy += 10;
    const heads = [[-12, -14], [-6, -19], [0, -22], [6, -19], [12, -14], [-4, -10], [5, -9]];
    // the days' own flowers, day 1 first: tulip, hibiscus, basil, daisy, cyclamen, moonflower, forget-me-not
    const cols = [P.CHAR_D, P.T1, P.G1, P.CHAR_V_LC, P.OL_PINK, P.MOON, P.CHAR_L_LC];
    heads.forEach(([dx, dy]) => {
      const n = Math.max(Math.abs(dx), Math.abs(14 + dy)) || 1;
      for (let k = 0; k <= n; k++) px(ctx, Math.round(cx + dx * (1 - k / n)), Math.round(cy + dy + (14 - dy) * (k / n) * 0.9), P.G3);
    });
    leaf(ctx, cx, cy + 6, -1, 0.7, 11);
    leaf(ctx, cx + 1, cy + 8, 1, 0.6, 11);
    heads.forEach(([dx, dy], i) => bloom(ctx, cx + dx, cy + dy, 3, cols[i], P.OL_DARK, P.GOLD, i * 0.7));
    px(ctx, cx - 3, cy + 4, P.OL_PINK, 7, 2);
  },
  generic(ctx, cx, cy) {
    px(ctx, cx, cy - 4, P.G3, 1, 24);
    leaf(ctx, cx, cy + 8, -1, 0.6, 11);
    leaf(ctx, cx + 1, cy + 12, 1, 0.6, 11);
    bloom(ctx, cx, cy - 10, 5, P.CHAR_L, P.CHAR_L_LC, P.GOLD, 0.2);
  },
};

/** The sign sketch: the camp sign on its post, its letter painted back on, at (x, y) about 34 x 30. */
function signSketch(ctx, x, y, letter) {
  px(ctx, x + 15, y + 17, P.W2, 4, 13);
  px(ctx, x + 15, y + 17, P.W1, 2, 13);
  rr(ctx, x, y, 34, 19, P.W2, 1);
  rr(ctx, x + 1, y + 1, 32, 17, P.W0, 0);
  px(ctx, x + 1, y + 16, P.W1, 32, 1);
  px(ctx, x + 2, y + 2, P.W2);
  px(ctx, x + 31, y + 2, P.W2);
  drawText(ctx, letter, x + 14, y + 3, hex(P.T1), hex(P.T3));
  // a little shine where the letter is new
  px(ctx, x + 26, y + 5, P.BULB);
  px(ctx, x + 25, y + 6, P.BULB, 3, 1);
  px(ctx, x + 26, y + 7, P.BULB);
  px(ctx, x + 8, y + 29, P.P2, 18, 1);
}

/**
 * The day's entry on a book drawn at (x, y, w, h). e: { day, caption, stars: [guests, flower, together] (booleans),
 * flower: the pressed flower's id or null, flowerTitle: the flower page's heading or null, sign: the sign's letter or null }.
 */
export function entry(ctx, x, y, w, h, e) {
  const [L, R] = pagesOf(x, y, w, h);
  const lx = L.x + MARGIN;
  const tw = L.w - 2 * MARGIN;
  const ink = hex(INK);
  drawText(ctx, 'Day ' + e.day, lx, L.y + 5, ink);
  px(ctx, lx, L.y + 16, INK, Math.min(tw, 28), 1);
  // the caption on ruled lines (the rules run on below it, as on a real page)
  const lines = wrap(e.caption || '', tw).slice(0, MAX_CAPTION_LINES);
  const first = L.y + 22;
  for (let i = 0; i < MAX_CAPTION_LINES + 1; i++) px(ctx, L.x + 4, first + i * RULE_GAP + LINE_HEIGHT - 1, RULE, L.w - 8, 1);
  lines.forEach((line, i) => drawText(ctx, line, lx, first + i * RULE_GAP, ink));
  // the stars, each with its tiny meaning beside it
  const sy = L.y + L.h - 18;
  e.stars.forEach((on, i) => {
    const sx = lx + i * Math.floor(tw / 3);
    star(ctx, sx, sy, on);
    grid(ctx, MEANINGS[i], sx + 11, sy + 4, on ? MEANING_KEYS : { ...MEANING_KEYS, U: P.P2, Q: P.P2, F: P.P2, '2': P.P2, k: P.P2 });
  });
  // the right page: the heading over the pressed flower taped below it, the sign sketch at the foot; blank paper when
  // there is none
  const rc = R.x + Math.floor(R.w / 2);
  if (e.flower) {
    if (e.flowerTitle) {
      const tw2 = textWidth(e.flowerTitle);
      const hx = rc - Math.floor(tw2 / 2);
      drawText(ctx, e.flowerTitle, hx, R.y + 5, ink);
      // underlined by hand: a little wobble, and a tiny heart at its end
      for (let i = 0; i < tw2; i++) px(ctx, hx + i, R.y + 16 + Math.round(Math.sin(i / 7) * 0.7), INK);
      grid(ctx, ['U.U', 'UUU', '.U.'], hx + tw2 + 2, R.y + 13, { U: P.OL_PINK });
    }
    const fy = R.y + (e.flowerTitle ? 40 : 30);
    (PRESSED[e.flower] || PRESSED.generic)(ctx, rc, fy);
    tape(ctx, rc - 6, fy + 18, 13, -1);
    tape(ctx, rc - 19, fy + 12, 8, 2);
    tape(ctx, rc + 6, fy - 15, 8, -1);
  }
  if (e.sign) signSketch(ctx, rc - 17, R.y + R.h - 36, e.sign);
}
