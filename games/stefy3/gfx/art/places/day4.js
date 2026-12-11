/** day4.js - the day 4 pieces drawn in the places style: the pillow, the storm lamp, the lighthouse rock, the reception shelf and the rose in its pot */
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

/** The storm lamp: a brass lantern on a ring; lit, its glass glows. */
export function makeStormLamp(lit) {
  const s = spr(6, 10);
  s.rect(2, 0, 2, 1, P.GOLD_D);
  s.rect(1, 1, 4, 1, P.GOLD);
  s.rect(1, 2, 4, 6, lit ? P.BULB : P.ST1);
  s.rect(2, 3, 2, 4, lit ? P.LAMP : P.ST0);
  s.rect(0, 8, 6, 2, P.GOLD_D);
  s.rect(1, 8, 4, 1, P.GOLD);
  s.outline();
  return s;
}

/** The rock by the cove where he stands as the lighthouse: a grey boulder with a flat top. */
export function makeRock() {
  const s = spr(20, 14);
  for (let y = 2; y < 14; y++) {
    const inset = Math.max(0, 4 - y) + (y > 11 ? 1 : 0);
    for (let x = inset; x < 20 - inset; x++) s.set(x, y, y < 4 ? P.ST0 : (x * 3 + y) % 7 === 0 ? P.ST2 : P.ST1);
  }
  s.rect(3, 12, 14, 2, P.ST2);
  s.rect(5, 6, 2, 1, P.ST2);
  s.rect(12, 8, 3, 1, P.ST2);
  s.outline();
  return s;
}

/** The small table by the reception door: a plank top on two legs with a crossbar, where her plants stand. */
export function makeShelf() {
  const s = spr(16, 12);
  s.rect(0, 3, 16, 1, P.W0);
  s.rect(0, 4, 16, 2, P.W1);
  s.rect(0, 5, 16, 1, P.W2);
  for (const x of [1, 13]) s.rect(x, 6, 2, 6, P.W2);
  s.rect(3, 9, 10, 1, P.W1);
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
