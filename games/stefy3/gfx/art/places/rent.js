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

/** The jar on the reception counter with the first `n` rent flowers standing in it. */
export function makeJar(n) {
  const s = spr(14, 18);
  // the flowers' stems and heads over the rim, fanned left to right in the order paid
  for (let i = 0; i < n; i++) {
    const [, head, dark] = RENT_FLOWERS[i];
    const x = 2 + Math.round(i * 10 / 6);
    const top = 1 + (i % 2) * 2;
    s.rect(x, top + 2, 1, 7 - (i % 2) * 2, P.G3);
    s.rect(x - 1, top, 3, 2, head);
    s.set(x, top + 1, dark);
  }
  // the glass: a pale body, a rim, a shine, the water line
  s.rect(2, 8, 10, 9, P.TAP_WATER_LIGHT);
  s.rect(2, 12, 10, 5, P.TAP_WATER);
  s.rect(1, 7, 12, 1, P.CHAR_V_LC);
  s.rect(3, 9, 1, 6, P.CHAR_V_LC);
  for (let i = 0; i < n; i++) s.set(2 + Math.round(i * 10 / 6), 10 + (i % 3), P.G3);
  s.outline();
  return s;
}

/** The day's rent flower held up in her hand: a stem with its head. */
export function makeHeldFlower(ix) {
  const [, head, dark] = RENT_FLOWERS[ix] || RENT_FLOWERS[0];
  const s = spr(7, 11);
  s.rect(3, 4, 1, 7, P.G3);
  s.set(2, 7, P.G2);
  s.rect(1, 1, 5, 3, head);
  s.rect(2, 0, 3, 5, head);
  s.set(3, 2, dark);
  s.outline();
  return s;
}

/**
 * His forget-me-not pot on the porch: 0 a sprout, 1 in bud, 2 in bloom, 3 picked (the stem only). Planted, not empty:
 * a leafy tuft and his seed label on a stick with its blue flower, so it never reads as the place a flower goes
 * (playtest 4, 1.3: the pot by the bench read as where the day's flower belonged).
 */
export function makeFmnPot(stage) {
  const s = spr(10, 14);
  s.rect(2, 8, 6, 5, P.T3);
  s.rect(1, 7, 8, 2, P.T1);
  s.rect(3, 9, 1, 3, P.T2);
  if (stage === 0) {
    s.rect(4, 4, 1, 3, P.G2);
    for (const [x, y] of [[2, 5], [3, 4], [5, 3], [6, 5], [3, 6], [5, 6]]) s.set(x, y, P.G1);
  } else {
    s.rect(4, stage === 3 ? 3 : 2, 1, 5, P.G3);
    s.set(3, 5, P.G2);
    s.set(5, 4, P.G2);
    if (stage === 1) s.rect(4, 0, 2, 2, P.G1);
    if (stage === 2) {
      for (const [x, y] of [[2, 1], [4, 0], [6, 1], [3, 3], [6, 3]]) {
        s.rect(x, y, 2, 2, P.CHAR_D);
        s.set(x, y, P.GOLD);
      }
    }
  }
  // his seed label: a cream card with the blue flower on a stick in the soil (until it blooms the card says what grows)
  if (stage < 2) {
    s.rect(8, 4, 1, 4, P.W2);
    s.rect(7, 1, 3, 3, P.P0);
    s.set(8, 2, P.CHAR_D);
  }
  s.outline();
  return s;
}
