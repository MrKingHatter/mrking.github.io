/** day6.js - the day 6 pieces drawn in the places style: the torch stand, the key on the rocks, the towel, the fluff trail */
import { P, spr } from './kit.js';

/** The torch on its stand at reception: a pole with a bracket and the unlit torch head, ready to be taken. */
export function makeTorchStand() {
  const s = spr(8, 12);
  s.rect(3, 4, 2, 8, P.W2);
  s.rect(3, 4, 1, 8, P.W1);
  s.rect(1, 3, 6, 1, P.W2);
  s.rect(2, 0, 4, 3, P.GUY_LINE);
  s.set(3, 0, P.GOLD);
  s.outline();
  return s;
}

/** The first-aid shed's key, stashed on the rocks by the seagull: a small key gleaming on a flat stone. */
export function makeKeyStash() {
  const s = spr(10, 8);
  s.rect(0, 5, 10, 3, P.ST2);
  s.rect(1, 4, 8, 1, P.ST2);
  s.rect(0, 5, 10, 1, P.G2);
  s.rect(2, 3, 4, 1, P.GOLD);
  s.rect(5, 2, 2, 3, P.GOLD);
  s.set(6, 1, P.BULB);
  s.outline();
  return s;
}

/** The striped towel for the mannequin's face, folded. */
export function makeTowel() {
  const s = spr(8, 8);
  for (let y = 1; y < 7; y++) s.rect(1, y, 6, 1, y % 2 ? P.CHAR_N_LC : P.CHAR_D);
  s.rect(1, 6, 6, 1, P.CHAR_D);
  s.outline();
  return s;
}

/** A tuft of Duckie's fluff on the ground (the trail leads to Tom's basket). */
export function makeFluff(n) {
  const s = spr(8, 6);
  const dots = [[[1, 3], [3, 2], [4, 3], [6, 3], [2, 4], [5, 4]], [[2, 2], [3, 3], [5, 2], [4, 4], [1, 4], [6, 4]], [[1, 2], [4, 2], [3, 4], [6, 3], [5, 4], [2, 3]]][n % 3];
  for (const [x, y] of dots) s.set(x, y, P.OL_LIGHT);
  s.set(dots[1][0], dots[1][1], P.P2);
  s.outline();
  return s;
}
