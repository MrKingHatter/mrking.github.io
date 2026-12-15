/** rent.js - the rent's art: the jar on the counter (0-7 flowers), the flower held up, his forget-me-not pot */
import { P, spr } from './kit.js';

// the week's rent, day 1 first: each flower's head colour and its darker shade (outline-week.md, the seven flowers)
export const RENT_FLOWERS = [
  ['oleander', P.OL_PINK, P.OL_DARK],
  ['hibiscus', P.T1, P.T3],
  ['basil', P.CHAR_V_LC, P.CHAR_V],
  ['rose', P.OL_DARK, P.T4],
  ['cyclamen', P.PLUSH_PINK, P.OL_DARK],
  ['moonflower', P.MOON, P.CHAR_V],
  ['forgetmenot', P.CHAR_D, P.CHAR_D_LC],
];

/** The index of a rent flower by id (0 for an unknown one). */
export function rentIndex(id) {
  return Math.max(0, RENT_FLOWERS.findIndex(f => f[0] === id));
}

// Each flower's head as a 7 x 7 key grid (playtest 4, 2.9, drawn the way Stefy 1 drew its seven: one silhouette each):
// L petal light, p petal, s shade, c centre, g leaf; [L, p, s, c] colours per flower
const HEADS = {
  oleander: [['...Lp..', '.p.Lp..', '.ppcLL.', '..Lcpp.', '.LLp.p.', '..pL...', '.......'], [P.OL_LIGHT, P.OL_PINK, P.OL_DARK, P.OL_DARK]],
  hibiscus: [['.pp.pp.', 'pLpLpLp', '.psssp.', 'ppscspp', '.psssp.', 'pLp.pLp', '.p...p.'], [P.T2, P.T1, P.T4, P.GOLD]],
  basil: [['...L...', '..LpL..', '...p...', '..LpL..', '...s...', '.gLpLg.', 'gg.s.gg'], [P.CHAR_V_LC, P.MOON_LIGHT, P.CHAR_V, P.CHAR_V]],
  rose: [['..ppp..', '.pLsLp.', 'psLsspp', 'pLsccsp', '.psLsp.', '..ppp.g', '....gg.'], [P.T1, P.OL_DARK, P.T3, P.T4]],
  cyclamen: [['.L.L.L.', '.p.p.p.', '.pLpLp.', '..psp..', '...c...', '.gg.gg.', '..ggg..'], [P.OL_LIGHT, P.PLUSH_PINK, P.OL_DARK, P.T4]],
  moonflower: [['...L...', '.L.L.L.', '..LpL..', 'LLpspLL', '..LpL..', '.L.p.L.', '...p...'], [P.CHAR_V_LC, P.MOON, P.MOON_LIGHT, P.MOON_LIGHT]],
  forgetmenot: [['.p...p.', 'pcp.pcp', '.p.p.p.', '..pcp..', '.p.p.g.', 'pcp.g..', '.p..g..'], [P.CHAR_D, P.CHAR_D, P.CHAR_D_LC, P.PLUSH_YELLOW]],
};

/** Paints flower `ix`'s head with its top-left at (x, y) (the world's tufts use it too: places/day5.js). */
export function head(s, ix, x, y) {
  const [rows, [L, p, sh, cc]] = HEADS[RENT_FLOWERS[ix]?.[0]] || HEADS.oleander;
  const col = { L, p, s: sh, c: cc, g: P.G2 };
  rows.forEach((r, yy) => [...r].forEach((k, xx) => { if (col[k]) s.set(x + xx, y + yy, col[k]); }));
}

/** A stem from (x0, y0) to (x1, y1), one pixel wide. */
function stem(s, x0, y0, x1, y1, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let t = 0; t <= n; t++) s.set(Math.round(x0 + (x1 - x0) * t / n), Math.round(y0 + (y1 - y0) * t / n), c);
}

// where each paid flower's head stands in the jar's bouquet, first paid at the back (top-left of its 7 x 7 head)
const BOUQUET = [[8, 0], [1, 2], [14, 2], [4, 4], [11, 4], [0, 6], [8, 6]];

/** The jar on the reception counter with the first `n` rent flowers: a bouquet in glass, stems meeting at the neck. */
export function makeJar(n) {
  const s = spr(22, 24);
  // the stems first (behind the heads), meeting at the neck
  for (let i = 0; i < n; i++) stem(s, BOUQUET[i][0] + 3, BOUQUET[i][1] + 6, 11, 13, P.G3);
  for (let i = 0; i < n; i++) head(s, i, BOUQUET[i][0], BOUQUET[i][1]);
  // the glass: a pale body, the water, a rim and a shine; the stems seen through the water, lighter and a pixel off
  s.rect(5, 13, 12, 10, P.TAP_WATER_LIGHT);
  s.rect(5, 17, 12, 6, P.TAP_WATER);
  s.rect(4, 12, 14, 1, P.CHAR_V_LC);
  s.rect(6, 14, 1, 7, P.CHAR_V_LC);
  for (let i = 0; i < n; i++) stem(s, 11, 14, 8 + i, 22, P.G1);
  s.outline();
  return s;
}

/** The day's rent flower held up in her hand: its head on a stem with a leaf. */
export function makeHeldFlower(ix) {
  const s = spr(11, 16);
  stem(s, 5, 7, 5, 15, P.G3);
  s.rect(6, 10, 2, 1, P.G2);
  s.rect(7, 9, 2, 1, P.G1);
  head(s, ix, 2, 0);
  s.outline();
  return s;
}

/**
 * His forget-me-not pot on the porch: 0 a sprout, 1 in bud, 2 in bloom, 3 picked (the stem only). Planted, not empty:
 * a leafy tuft and his seed label on a stick with its blue flower, so it never reads as the place a flower goes
 * (playtest 4, 1.3: the pot by the bench read as where the day's flower belonged).
 */
export function makeFmnPot(stage) {
  const s = spr(14, 18);
  // terracotta with a rim light, soil
  s.rect(3, 11, 8, 6, P.T3);
  s.rect(2, 9, 10, 2, P.T1);
  s.rect(2, 9, 10, 1, P.T2);
  s.rect(4, 12, 1, 4, P.T2);
  s.rect(3, 10, 8, 1, P.W2);
  if (stage === 0) {
    s.rect(6, 6, 1, 4, P.G2);
    for (const [x, y] of [[4, 7], [5, 6], [7, 5], [8, 7], [5, 8], [8, 8]]) s.set(x, y, P.G1);
  } else if (stage === 1) {
    stem(s, 6, 3, 6, 9, P.G3);
    s.set(5, 6, P.G2);
    s.set(7, 5, P.G2);
    s.rect(5, 1, 3, 3, P.G1);
    s.set(6, 1, P.CHAR_D);
  } else if (stage === 2) {
    // in bloom: the spray of tiny blue flowers with yellow eyes
    stem(s, 6, 6, 6, 9, P.G3);
    head(s, 6, 3, 0);
  } else {
    // picked: the stub and its leaves
    stem(s, 6, 6, 6, 9, P.G3);
    s.set(5, 7, P.G2);
    s.set(7, 7, P.G2);
  }
  // his seed label: a cream card with the blue flower on a stick in the soil (until it blooms the card says what grows)
  if (stage < 2) {
    s.rect(11, 5, 1, 5, P.W2);
    s.rect(10, 2, 3, 3, P.P0);
    s.set(11, 3, P.CHAR_D);
  }
  s.outline();
  return s;
}
