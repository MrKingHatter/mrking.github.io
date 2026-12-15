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
  // the legs under the deck laid; round the part still to lay a building plot (P3-full H5: a dashed string at deck
  // height read as a rope fence that guests stood in): corner stakes with orange tips round its whole footprint
  const x0 = 2 + n * 8;
  for (const x of [3, 33, 66]) if (x < x0) s.rect(x, 28, 2, 10, P.W2);
  const site = x0 < 69;
  if (site) {
    for (const [x, y] of [[x0 - 1, 12], [68, 12], [x0 - 1, 32], [68, 32]]) {
      s.rect(x, y, 2, 6, P.W1);
      s.rect(x, y, 2, 2, P.CHAR_O);
    }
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
  // the plot inside the stakes: raked level sand (darker, with rake lines) and a thin string from stake to stake, drawn
  // after the outline so the string stays one pixel (an outlined string read as a fence)
  if (site) {
    for (let y = 15; y <= 36; y++) {
      for (let x = x0 + 1; x <= 67; x++) {
        if (s.has(x, y)) continue;
        s.set(x, y, y % 3 === 0 && (x + y) % 5 ? P.S3 : P.S2);
      }
    }
    for (let x = x0; x <= 68; x++) {
      for (const y of [14, 34]) if (!s.has(x, y)) s.set(x, y, P.GUY_LINE);
    }
    for (let y = 14; y <= 34; y++) {
      for (const x of [x0, 68]) if (!s.has(x, y)) s.set(x, y, P.GUY_LINE);
    }
  }
  return s;
}

/** Planks from the woodpile: a short stack of storm wood, sawn straight. */
export function makeWoodpilePlanks() {
  const s = spr(16, 8);
  for (let i = 0; i < 3; i++) {
    s.rect(1 + (i % 2), 5 - i * 2, 13, 2, i % 2 ? P.W0 : P.W1);
    s.rect(1 + (i % 2), 6 - i * 2, 13, 1, P.W2);
  }
  s.outline();
  return s;
}

/**
 * The delivery van at the gate (playtest 5, 7.1: it was small and plain beside the campervan): a long white box van, its
 * cargo doors and a green stripe with a basil-leaf mark, the cab with its windscreen and side window, a mirror, a
 * headlight, a bumper and two wheels with hubs.
 */
export function makeVan() {
  const s = spr(52, 28);
  // the cargo box and the cab, a shade along their foot
  s.rect(1, 2, 35, 20, P.P0);
  s.rect(1, 2, 35, 1, P.P1);
  s.rect(36, 8, 14, 14, P.P0);
  s.rect(36, 6, 9, 2, P.P0);
  s.rect(1, 19, 49, 3, P.P2);
  // the cargo doors' seams and a handle
  for (const x of [12, 24]) s.rect(x, 3, 1, 16, P.P2);
  s.rect(30, 11, 2, 1, P.ST1);
  // the green stripe and the basil-leaf mark on the side
  s.rect(1, 14, 49, 2, P.G2);
  s.rect(4, 6, 6, 4, P.G2);
  s.rect(5, 5, 4, 1, P.G2);
  s.rect(6, 7, 2, 2, P.OL_LIGHT);
  s.rect(14, 7, 8, 1, P.G2);
  s.rect(14, 9, 6, 1, P.G2);
  // the cab: windscreen, side window, mirror, headlight
  s.rect(44, 9, 5, 5, P.S2);
  s.rect(37, 9, 5, 4, P.S2);
  s.rect(38, 9, 1, 1, P.P1);
  s.rect(50, 10, 1, 3, P.OUTLINE);
  s.rect(48, 17, 2, 2, P.GOLD);
  // the bumper and the wheels
  s.rect(0, 22, 51, 1, P.ST1);
  for (const x of [5, 37]) {
    s.rect(x, 21, 8, 7, P.OUTLINE);
    s.rect(x + 3, 23, 2, 2, P.ST1);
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

/** The day 7 layer's art (core/day7.js shows each by the day's state): the stage, its planks and lights, the van and the crates, the table and the pot. */
export function registerDay7(registerArt) {
  registerArt('obj:festaLights', { frames: [makeFestaLights()] });
  registerArt('obj:festaTable', { frames: [makeFestaTable(false), makeFestaTable(true)], bake: true, frame: (g) => (g.m.built.has('festaDinner') ? 1 : 0) });
  registerArt('obj:festaPot', { frames: [makeFestaPot()] });
  // the stage: staked out, half its deck, all of it; the festa lights strung on it (in any order: playtest 5, 7.7), unlit until the festa
  registerArt('obj:stage', { frames: [makeFestaStage(0), makeFestaStage(1), makeFestaStage(2), makeFestaStage(2, 'off'), makeFestaStage(2, 'on'),
    makeFestaStage(0, 'off'), makeFestaStage(1, 'off')], bake: true,
    frame: (g) => {
      if (g.m.built.has('festaOn')) return 4;
      if (g.m.built.has('stageFull')) return 3;
      const st = g.jobs.get('j36')?.steps;
      const planks = (st?.[0]?.done ? 1 : 0) + (st?.[1]?.done ? 1 : 0);
      if (st?.[2]?.done) return [5, 6, 3][planks];
      return planks;
    } });
  registerArt('obj:plankA', { frames: [makeWoodpilePlanks()] });
  registerArt('obj:plankB', { frames: [makeWoodpilePlanks()] });
  // not baked: it drives off
  registerArt('obj:van', { frames: [makeVan()] });
  registerArt('obj:newCrate', { frames: [makeCrate(5)] });
  // the store's crate: day 3's emptied one until the new one is in, then the risotto's things leave it one by one
  registerArt('obj:pantry', { frames: [0, 1, 2, 3, 4, 5].map(makeCrate), frame: (g) => {
    const f = g.features?.find(x => x.id === 'recipe7');
    return g.jobs.get('j37')?.steps[0]?.done && f ? Math.min(5, f.recipe.toAdd.length) : 0;
  } });
}
