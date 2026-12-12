/** day3.js - the day 3 pieces drawn in the places style: the stove, rope, plates, guanciale, basil, the fallen pine and the jam table with its wasps */
import { P, spr } from './kit.js';

/** The camp stove: a grey box on the bar's back wall with two rings and a pan. */
export function makeStove() {
  const s = spr(14, 12);
  s.rect(0, 3, 14, 9, P.ST1);
  s.rect(0, 3, 14, 1, P.ST0);
  s.rect(0, 10, 14, 2, P.ST2);
  s.rect(2, 4, 5, 2, P.OUTLINE);
  s.rect(8, 4, 5, 2, P.OUTLINE);
  s.rect(3, 1, 4, 3, P.W2);
  s.rect(1, 2, 3, 1, P.W1);
  s.rect(9, 8, 2, 2, P.GOLD);
  s.rect(4, 8, 2, 2, P.GOLD);
  s.outline();
  return s;
}

/** A coil of rope. */
export function makeRope() {
  const s = spr(8, 6);
  s.rect(1, 1, 6, 4, P.W0);
  s.rect(2, 2, 4, 2, P.W1);
  s.rect(3, 2, 2, 1, P.W0);
  s.set(0, 3, P.W0);
  s.set(7, 4, P.W0);
  s.outline();
  return s;
}

/** A small stack of plates. */
export function makePlates() {
  const s = spr(8, 6);
  s.rect(0, 3, 8, 2, P.P0);
  s.rect(1, 1, 6, 2, P.P0);
  s.rect(0, 4, 8, 1, P.ST1);
  s.rect(1, 2, 6, 1, P.ST1);
  s.outline();
  return s;
}

/** The guanciale: a rolled pink and white pork cheek. */
export function makeGuanciale() {
  const s = spr(8, 6);
  s.rect(0, 1, 8, 4, P.OL_PINK);
  s.rect(1, 0, 6, 6, P.OL_PINK);
  for (const x of [1, 3, 5]) s.rect(x, 1, 1, 4, P.P0);
  s.rect(1, 4, 6, 1, P.OL_DARK);
  s.outline();
  return s;
}

/** A pot of basil: a clay pot and green leaves. */
export function makeBasil() {
  const s = spr(8, 8);
  s.rect(1, 5, 6, 3, P.W1);
  s.rect(1, 5, 6, 1, P.W0);
  s.rect(1, 1, 3, 3, P.G2);
  s.rect(4, 0, 3, 4, P.G2);
  s.rect(3, 3, 2, 2, P.G2);
  s.set(2, 1, P.G0);
  s.set(5, 1, P.G0);
  s.outline();
  return s;
}

/** The fallen pine: a long grey-brown trunk with a cut end and a few needles. */
export function makeFallenPine() {
  const s = spr(48, 12);
  s.rect(2, 4, 44, 6, P.W1);
  s.rect(2, 4, 44, 1, P.W0);
  s.rect(2, 9, 44, 1, P.W2);
  for (const x of [8, 17, 26, 35]) s.rect(x, 6, 3, 1, P.W2);
  s.rect(0, 4, 3, 6, P.W0);
  s.rect(1, 6, 1, 2, P.W2);
  for (const [x, y] of [[40, 2], [42, 1], [44, 3], [38, 3]]) s.rect(x, y, 3, 2, P.G2);
  s.outline();
  return s;
}

/** The jam table: a plank on trestles with a jar, a lid and a few wasps (frame 1: the wasps gone). */
export function makeJam(wasps) {
  const s = spr(14, 10);
  s.rect(0, 4, 14, 2, P.W1);
  s.rect(0, 4, 14, 1, P.W0);
  s.rect(1, 6, 2, 4, P.W2);
  s.rect(11, 6, 2, 4, P.W2);
  s.rect(5, 1, 4, 3, P.OL_DARK);
  s.rect(5, 0, 4, 1, P.ST1);
  s.rect(6, 1, 1, 1, P.OL_PINK);
  if (wasps) {
    for (const [x, y] of [[2, 1], [10, 0], [11, 2]]) {
      s.set(x, y, P.GOLD);
      s.set(x + 1, y, P.OUTLINE);
    }
  }
  s.outline();
  return s;
}

/** One cut plank. */
export function makePlank() {
  const s = spr(8, 5);
  s.rect(0, 1, 8, 3, P.W1);
  s.rect(0, 1, 8, 1, P.W0);
  s.rect(0, 3, 8, 1, P.W2);
  s.set(5, 2, P.W2);
  s.outline();
  return s;
}

/** The pantry crate: a wooden box; full, the guanciale, cheese and eggs peep over its rim (empty once she cooked). */
export function makePantryCrate(empty) {
  const s = spr(12, 10);
  s.rect(0, 3, 12, 7, P.W1);
  s.rect(0, 3, 12, 1, P.W0);
  s.rect(0, 6, 12, 1, P.W2);
  s.rect(0, 9, 12, 1, P.W2);
  if (!empty) {
    s.rect(1, 1, 3, 2, P.OL_PINK);
    s.rect(5, 0, 3, 3, P.GOLD);
    s.rect(9, 1, 2, 2, P.P0);
  }
  s.outline();
  return s;
}

/** One plate: empty, or with her carbonara on it. */
export function makePlate(full) {
  const s = spr(10, 5);
  s.rect(0, 2, 10, 2, P.P0);
  s.rect(1, 4, 8, 1, P.ST1);
  if (full) {
    s.rect(2, 0, 6, 3, P.GOLD);
    s.set(3, 1, P.OL_PINK);
    s.set(6, 0, P.OL_PINK);
    s.set(5, 1, P.OL_DARK);
  }
  s.outline();
  return s;
}
