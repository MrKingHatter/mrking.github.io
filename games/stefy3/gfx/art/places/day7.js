/** day7.js - the day 7 pieces drawn in the places style: the festa lights, the stage, the planks, the delivery van and its crate, the store's crate, the festa table and the risotto pot, her crocheted tulip */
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

/**
 * The festa stage on the oleander path: staked out (planks 0), half its deck (1) or all of it (2); `lights` 'off' strings
 * the festa lights on its posts unlit, 'on' lights them (the festa).
 */
export function makeFestaStage(planks, lights = null) {
  const s = spr(72, 40);
  const n = [0, 4, 8][planks];
  for (let i = 0; i < n; i++) {
    s.rect(2 + i * 8, 24, 8, 4, i % 2 ? P.W0 : P.W1);
    s.rect(2 + i * 8, 27, 8, 1, P.W2);
  }
  // the legs under the deck laid; short stakes and a dashed string round the part still to lay
  for (const x of [3, 33, 66]) {
    if (x < 2 + n * 8) s.rect(x, 28, 2, 10, P.W2);
    else s.rect(x, 24, 1, 5, P.W1);
  }
  for (let x = 2 + n * 8; x < 69; x += 2) {
    s.set(x, 24, P.GUY_LINE);
    s.set(x, 28, P.GUY_LINE);
  }
  if (lights) {
    for (const x of [2, 67]) s.rect(x, 2, 3, 22, P.W1);
    const cols = lights === 'on' ? [P.GOLD, P.OL_PINK, P.CHAR_D, P.BULB] : [P.BULB_OFF, P.BULB_OFF_D, P.BULB_OFF, P.BULB_OFF_D];
    for (let x = 5; x < 67; x++) {
      const y = 6 + Math.round(5 * Math.sin(((x - 5) / 61) * Math.PI));
      s.set(x, y, P.WIRE);
      if (x % 6 === 2) s.rect(x - 1, y + 1, 2, 2, cols[Math.floor(x / 6) % 4]);
    }
  }
  s.outline();
  return s;
}

/** Planks from the woodpile: a short stack of storm wood, sawn straight. */
export function makePlanks() {
  const s = spr(16, 8);
  for (let i = 0; i < 3; i++) {
    s.rect(1 + (i % 2), 5 - i * 2, 13, 2, i % 2 ? P.W0 : P.W1);
    s.rect(1 + (i % 2), 6 - i * 2, 13, 1, P.W2);
  }
  s.outline();
  return s;
}

/** The delivery van at the gate: a white box van with a green stripe, a dark windscreen and two wheels. */
export function makeVan() {
  const s = spr(36, 20);
  s.rect(1, 3, 24, 13, P.P0);
  s.rect(25, 7, 9, 9, P.P0);
  s.rect(26, 8, 6, 4, P.S2);
  s.rect(1, 10, 33, 2, P.G2);
  s.rect(1, 15, 33, 1, P.P2);
  for (const x of [6, 27]) {
    s.rect(x, 15, 5, 5, P.OUTLINE);
    s.rect(x + 2, 17, 1, 1, P.ST1);
  }
  s.outline();
  return s;
}

/** A wooden crate of groceries: `n` (0-5) things still in it (rice, stock, butter, parmesan, a bunch of basil on top). */
export function makeCrate(n) {
  const s = spr(12, 10);
  const goods = [[2, 1, 3, 2, P.P0], [5, 0, 2, 3, P.GOLD], [7, 1, 3, 2, P.OL_LIGHT], [3, 0, 2, 2, P.GOLD_D], [8, 0, 2, 2, P.G2]];
  for (const [x, y, w, h, c] of goods.slice(0, n)) s.rect(x, y, w, h, c);
  s.rect(0, 3, 12, 7, P.W1);
  s.rect(0, 3, 12, 1, P.W0);
  s.rect(0, 6, 12, 1, P.W2);
  s.rect(0, 3, 1, 7, P.W2);
  s.rect(11, 3, 1, 7, P.W2);
  s.outline();
  return s;
}

/** The festa table: a trestle with a flowered cloth; `dinner` puts the risotto pot on it, steaming. */
export function makeFestaTable(dinner) {
  const s = spr(32, 26);
  s.rect(2, 16, 28, 4, P.P0);
  s.rect(2, 19, 28, 1, P.P2);
  for (let x = 4; x < 30; x += 5) s.set(x, 17, (x / 5) % 2 ? P.OL_PINK : P.GOLD);
  s.rect(4, 20, 2, 6, P.W2);
  s.rect(26, 20, 2, 6, P.W2);
  for (const x of [6, 12, 20, 25]) s.rect(x, 14, 3, 2, P.S0);
  if (dinner) {
    s.rect(11, 10, 10, 6, P.ST2);
    s.rect(11, 10, 10, 1, P.ST1);
    s.rect(13, 9, 6, 1, P.P1);
    s.set(14, 7, P.S1);
    s.set(15, 6, P.S1);
    s.set(17, 7, P.S1);
  }
  s.outline();
  return s;
}

/** The risotto pot: a big pot with two handles, the rice cream-gold at its rim. */
export function makeFestaPot() {
  const s = spr(10, 8);
  s.rect(1, 2, 8, 6, P.ST2);
  s.rect(1, 2, 8, 1, P.ST1);
  s.rect(0, 3, 1, 2, P.ST2);
  s.rect(9, 3, 1, 2, P.ST2);
  s.rect(2, 1, 6, 1, P.P1);
  s.outline();
  return s;
}

/** Her crocheted tulip in light blue: a cupped head of stitches on a green yarn stem with one leaf. */
export function makeTulip() {
  const s = spr(7, 12);
  s.rect(3, 5, 1, 7, P.G2);
  s.rect(4, 8, 2, 1, P.G2);
  s.rect(1, 1, 5, 4, P.CHAR_L_LC);
  s.set(1, 0, P.CHAR_L_LC);
  s.set(3, 0, P.CHAR_L_LC);
  s.set(5, 0, P.CHAR_L_LC);
  for (const [x, y] of [[2, 2], [4, 2], [3, 3]]) s.set(x, y, P.CHAR_D_LC);
  s.outline();
  return s;
}
