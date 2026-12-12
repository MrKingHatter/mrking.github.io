/** day6.js - the day 6 pieces drawn in the places style: the torch stand, the fluff trail, the bins, Tom's basket, the moonflower, Duckie loose */
import { P, spr } from './kit.js';
import { makeBin, makeBasket, makePlanks } from './layers.js';
import { makeFlowerTuft } from './day5.js';
import { DUCK } from '../cast/guests.js';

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

/** A tuft of Duckie's fluff on the ground (the trail Tom left from the desk to the bins corner). */
export function makeFluff(n) {
  const s = spr(8, 6);
  const dots = [[[1, 3], [3, 2], [4, 3], [6, 3], [2, 4], [5, 4]], [[2, 2], [3, 3], [5, 2], [4, 4], [1, 4], [6, 4]], [[1, 2], [4, 2], [3, 4], [6, 3], [5, 4], [2, 3]]][n % 3];
  for (const [x, y] of dots) s.set(x, y, P.OL_LIGHT);
  s.set(dots[1][0], dots[1][1], P.P2);
  s.outline();
  return s;
}

/** The day 6 layer's art (core/day6.js shows each by the day's state). */
export function registerDay6(registerArt) {
  registerArt('obj:bin', { frames: [makeBin(false)], bake: true });
  registerArt('obj:tomBasket', { frames: [makeBasket(false)] });
  // the desk's places (where the basket goes, where Duckie sits): nothing of their own to draw
  registerArt('obj:basketSpot', { frames: [spr(24, 14)], outline: null });
  registerArt('obj:duckieSpot', { frames: [spr(10, 10)], outline: null });
  registerArt('obj:duckieLoose', { frames: [DUCK] });
  registerArt('obj:stagePlanks', { frames: [makePlanks()] });
  // a bud all week; open tonight once she followed the fluff to it
  registerArt('obj:moonflower', { frames: [makeFlowerTuft('bud'), makeFlowerTuft('open')], frame: (g) => (g.day.day >= 6 && g.m.done.has('j34') ? 1 : 0) });
  registerArt('obj:torchStand', { frames: [makeTorchStand()], bake: true });
  for (let i = 1; i <= 3; i++) registerArt('obj:fluff' + i, { frames: [makeFluff(i)] });
}
