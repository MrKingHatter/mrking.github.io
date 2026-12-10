/** day7.js - the day 7 pieces drawn in the places style: the festa lights, the festa table (bare, with dinner, with the cake), the pot, the cake, the fireworks box, the forget-me-not */
import { P, spr } from './kit.js';

/** The festa lights, coiled on the ground by reception: a loop of wire with big coloured bulbs (blind d7-1a: read as dirt). */
export function makeFestaLights() {
  const s = spr(10, 8);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    s.set(5 + Math.round(Math.cos(a) * 4), 4 + Math.round(Math.sin(a) * 2.5), P.G3);
  }
  const cols = [P.GOLD, P.OL_PINK, P.CHAR_D, P.BULB, P.CHAR_O, P.OL_LIGHT];
  [[0, 3], [4, 0], [8, 3], [4, 6], [2, 1], [6, 5]].forEach(([x, y], i) => s.rect(x, y, 2, 2, cols[i]));
  s.outline();
  return s;
}

/** The festa table: a trestle with a flowered cloth; `dinner` puts the pot on it, `cake` the cake beside it. */
export function makeFestaTable(dinner, cake) {
  const s = spr(32, 26);
  s.rect(2, 16, 28, 4, P.P0);
  s.rect(2, 19, 28, 1, P.P2);
  for (let x = 4; x < 30; x += 5) s.set(x, 17, (x / 5) % 2 ? P.OL_PINK : P.GOLD);
  s.rect(4, 20, 2, 6, P.W2);
  s.rect(26, 20, 2, 6, P.W2);
  if (dinner) {
    s.rect(5, 11, 9, 5, P.ST2);
    s.rect(5, 11, 9, 1, P.ST1);
    s.rect(7, 9, 5, 2, P.GOLD);
    s.set(9, 7, P.P2);
    s.set(10, 6, P.P2);
  }
  if (cake) {
    s.rect(18, 11, 10, 5, P.P0);
    s.rect(19, 7, 8, 4, P.OL_LIGHT);
    s.rect(21, 4, 4, 3, P.P0);
    s.rect(18, 13, 10, 1, P.OL_PINK);
    s.set(23, 2, P.BULB);
    s.set(23, 3, P.GOLD);
  }
  s.outline();
  return s;
}

/** The festa pot: her carbonara in a big pot with two handles. */
export function makeFestaPot() {
  const s = spr(10, 8);
  s.rect(1, 2, 8, 6, P.ST2);
  s.rect(1, 2, 8, 1, P.ST1);
  s.rect(0, 3, 1, 2, P.ST2);
  s.rect(9, 3, 1, 2, P.ST2);
  s.rect(2, 1, 6, 1, P.GOLD);
  s.outline();
  return s;
}

/** The cake: three wobbly floors, pink icing and a candle. */
export function makeCake() {
  const s = spr(16, 14);
  s.rect(1, 9, 14, 5, P.P0);
  s.rect(1, 9, 14, 1, P.OL_PINK);
  s.rect(3, 5, 10, 4, P.OL_LIGHT);
  s.rect(3, 5, 10, 1, P.OL_PINK);
  s.rect(5, 2, 6, 3, P.P0);
  s.set(8, 0, P.BULB);
  s.set(8, 1, P.GOLD);
  for (const x of [3, 7, 11]) s.set(x, 11, P.OL_DARK);
  s.outline();
  return s;
}

/** The fireworks: a wooden crate with three slender rockets (gold pointed noses, a band) standing in it and a gold star on its front; lit, the tallest one's fuse sparks. */
export function makeFireworksBox(lit) {
  const s = spr(12, 12);
  for (const [x, top, c] of [[2, 4, P.OL_PINK], [5, 2, P.CHAR_D], [8, 3, P.OL_PINK]]) {
    s.rect(x, top, 2, 7 - top, c);
    s.rect(x, top, 2, 1, P.GOLD);
    s.set(x, top - 1, P.GOLD);
    s.rect(x, top + 2, 2, 1, P.OL_LIGHT);
  }
  s.set(5, 0, lit ? P.BULB : P.GUY_LINE);
  if (lit) {
    s.set(4, 0, P.GOLD);
    s.set(6, 0, P.GOLD);
  }
  s.rect(1, 7, 10, 5, P.W1);
  s.rect(1, 7, 10, 1, P.W0);
  s.rect(1, 11, 10, 1, P.W2);
  for (const [x, y] of [[4, 8], [6, 8], [5, 9], [4, 10], [6, 10]]) s.set(x, y, P.GOLD);
  s.outline();
  return s;
}

/** Day 7's hidden flower: a tiny forget-me-not, five light-blue petals and a gold eye. */
export function makeForgetMeNot() {
  const s = spr(6, 6);
  s.rect(2, 3, 1, 3, P.G2);
  for (const [x, y] of [[2, 0], [1, 1], [3, 1], [1, 2], [3, 2]]) s.set(x, y, P.CHAR_L_LC);
  s.set(2, 1, P.GOLD);
  s.outline();
  return s;
}
