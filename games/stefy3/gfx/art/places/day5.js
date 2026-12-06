/** day5.js - the day 5 pieces drawn in the places style: the driftwood beam, the pier's posts before it is built */
import { P, spr } from './kit.js';

/** The driftwood beam (the pier's spine, carried together): a long grey-brown log with knots and a broken end. */
export function makeBeam() {
  const s = spr(28, 8);
  s.rect(1, 2, 26, 4, P.W1);
  s.rect(1, 2, 26, 1, P.W0);
  s.rect(1, 5, 26, 1, P.W2);
  for (const x of [6, 15, 21]) s.set(x, 3, P.W2);
  s.rect(0, 3, 1, 2, P.W2);
  s.set(27, 2, P.W1);
  s.set(27, 4, P.W1);
  s.rect(24, 1, 2, 1, P.W0);
  s.outline();
  return s;
}

/** The pier before it is built: four old posts standing in the water where the planks go (36 x 70, like the pier). */
export function makePierPosts() {
  const s = spr(36, 70);
  for (const x of [3, 31]) {
    for (const y of [20, 44, 62]) {
      s.rect(x, y, 2, 6, P.W2);
      s.set(x, y, P.W1);
    }
  }
  for (let x = 2; x < 34; x += 4) s.set(x, 68, P.TAP_WATER_LIGHT);
  s.outline();
  return s;
}
