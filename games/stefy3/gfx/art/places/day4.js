/** day4.js - the day 4 pieces drawn in the places style: the pillow, the reception shelf, the rose in its pot, the radio, the storm's branch, Liiv's tent bag and the bar vase */
import { P, spr } from './kit.js';

/** Charmie's pillow: a small cream cushion with a seam. */
export function makePillow() {
  const s = spr(10, 6);
  s.rect(1, 1, 8, 4, P.P0);
  s.rect(1, 4, 8, 1, P.P1);
  s.rect(2, 2, 6, 1, P.S0);
  s.set(0, 2, P.P1);
  s.set(9, 3, P.P1);
  s.outline();
  return s;
}

/**
 * The small table by the reception door, where her plants stand: a plank top on two legs with a crossbar, under its own
 * little reed roof on two posts, so the plants stand dry in day 4's storm (playtest 4, 4.5: they stood in the rain).
 */
export function makeShelf() {
  // 20 px wide over the 16 px table, so the roof's eaves reach past both plants (the flytrap's leaves stick out)
  const s = spr(20, 32);
  for (const x of [1, 18]) s.rect(x, 4, 1, 19, P.W2);
  for (let y = 0; y < 5; y++) {
    const inset = Math.max(0, 2 - y);
    for (let x = inset; x < 20 - inset; x++) s.set(x, y, y === 4 ? P.SSH : (x + y) % 3 === 0 ? P.S3 : P.S1);
  }
  s.rect(2, 23, 16, 1, P.W0);
  s.rect(2, 24, 16, 2, P.W1);
  s.rect(2, 25, 16, 1, P.W2);
  for (const x of [3, 15]) s.rect(x, 26, 2, 6, P.W2);
  s.rect(5, 29, 10, 1, P.W1);
  s.outline();
  return s;
}

/** The rose in a little clay pot, red like the rose in the bar's vase it becomes from day 5 (playtest 2: oleander pink). */
export function makeRose() {
  const s = spr(8, 12);
  s.rect(2, 1, 4, 3, P.CHAR_E);
  s.rect(3, 1, 2, 1, P.T2);
  s.set(3, 2, P.T3);
  s.rect(4, 4, 1, 4, P.G2);
  s.set(5, 5, P.G1);
  s.set(3, 6, P.G1);
  s.rect(1, 8, 6, 4, P.T2);
  s.rect(1, 8, 6, 1, P.T1);
  s.outline();
  return s;
}

/** The radio on the reception desk: a small box with a dial and an aerial. */
export function makeRadio() {
  const s = spr(10, 8);
  s.rect(0, 2, 10, 6, P.W2);
  s.rect(1, 3, 4, 4, P.ST1);
  s.rect(6, 3, 3, 2, P.GOLD);
  s.set(7, 6, P.ST0);
  s.rect(8, 0, 1, 2, P.ST2);
  s.outline();
  return s;
}

/** The branch the storm broke off the pine: a long bough with needles, lying across the path. */
export function makeBranch() {
  const s = spr(34, 10);
  s.rect(1, 5, 30, 3, P.W1);
  s.rect(1, 5, 30, 1, P.W0);
  s.rect(12, 2, 2, 4, P.W1);
  s.rect(22, 7, 2, 3, P.W1);
  for (const [x, y] of [[26, 1], [29, 3], [31, 5], [10, 1], [14, 0], [20, 8], [24, 9], [4, 3]]) s.rect(x, y, 3, 2, P.G2);
  s.outline();
  return s;
}


/** Liiv's tent bag lying at reception: a rolled orange sack with its drawstring and a pole end. */
export function makeTentBag() {
  const s = spr(12, 8);
  s.rect(1, 2, 10, 6, P.TENT2_1);
  s.rect(1, 2, 10, 1, P.TENT2_2);
  s.rect(1, 7, 10, 1, P.TENT2_3);
  s.rect(3, 2, 1, 6, P.TENT2_3);
  s.rect(9, 0, 1, 2, P.ST1);
  s.outline();
  return s;
}

/** The little bar vase: pale glass with a sprig in it. */
export function makeVase() {
  const s = spr(8, 6);
  s.rect(2, 2, 4, 4, P.TAP_WATER_LIGHT);
  s.rect(2, 4, 4, 2, P.TAP_WATER);
  s.rect(3, 0, 1, 2, P.G2);
  s.set(4, 0, P.OL_PINK);
  s.outline();
  return s;
}
