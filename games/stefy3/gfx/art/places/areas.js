/** areas.js - areas 7-10 (A2): the lower pitches' camper van and tents, the beach's boulder, cairn and pier, the stream's bridge and pines, the cliff steps and the lookout */
// Drawn by code in the sample's style (2-tone shading, the outline added by code). Ids are new objects: nothing on
// day 1 uses them, so day 1 looks the same.
import { P, hsh, spr, inEllipse } from './kit.js';
import { makeTent, TENT_COLOURS } from './ports.js';
import { prune } from '../../sprites.js';

/** The four tent colours of the lower pitches: the sample's three and a pink one. */
export const TENT_SET = [TENT_COLOURS.terracotta, TENT_COLOURS.mustard, TENT_COLOURS.teal, [P.OL_PINK, P.OL_LIGHT, P.OL_DARK]];

/** A tent half up (one pole gone: the dome sagging to one side) or down (a flat heap of cloth with its pegs). */
function tentState(colours, state) {
  const up = makeTent(colours);
  if (state === 0) return up;
  const [c1, c2, c3] = colours;
  const s = spr(up.w, up.h);
  if (state === 1) {
    // one pole gone: each column squashed toward the ground, more to the right (sampled from the pitched tent)
    for (let x = 0; x < up.w; x++) {
      const k = 1 - 0.55 * (x / up.w);
      for (let y = 0; y < up.h; y++) {
        const sy = Math.round(up.h - 1 - (up.h - 1 - y) / k);
        if (sy >= 0) s.px[y * up.w + x] = up.px[sy * up.w + x];
      }
    }
    return s;
  }
  for (let y = 0; y < up.h; y++) {
    for (let x = 0; x < up.w; x++) {
      if (!inEllipse(x, y, 20, up.h - 5, 18, 4 + hsh(x >> 2, 1, 3) * 1.5)) continue;
      s.set(x, y, y < up.h - 7 ? c2 : (x + y) % 7 === 0 ? c3 : c1);
    }
  }
  for (const x of [3, 36]) s.rect(x, up.h - 3, 1, 2, P.PEG);
  s.rect(10, up.h - 6, 18, 1, c3);
  s.outline();
  return s;
}

/** The tents: 4 colours x (up, half up, down), frame = colour * 3 + state. */
export function makeTents() {
  const out = [];
  for (const c of TENT_SET) for (let st = 0; st < 3; st++) out.push(tentState(c, st));
  return out;
}

/** The storm tents' own colours, used by no pitch (audit d5: "Liiv's tent, the green one" matched pitch 4's teal): A Liiv's green, B Charmie's blue. */
export const STORM_TENT_COLOURS = { A: [P.CHAR_G, P.G2, P.G4], B: [P.CHAR_D, P.TAP_WATER_LIGHT, P.CHAR_D_LC] };

/** A storm tent up and half up (the frames it flaps between). */
export function makeStormTent(which) {
  return [tentState(STORM_TENT_COLOURS[which], 0), tentState(STORM_TENT_COLOURS[which], 1)];
}

/** The Dutch couple's camper van (area 7's landmark): cream, an orange stripe, windows, an awning out. */
export function makeCamper() {
  const w = 64;
  const h = 34;
  const s = spr(w, h);
  s.rect(4, 6, 52, 20, P.P0);
  s.rect(4, 4, 46, 2, P.P0);
  s.rect(6, 2, 40, 2, P.P1);
  s.rect(50, 10, 8, 16, P.P0);
  s.rect(4, 22, 54, 4, P.P2);
  s.rect(4, 16, 54, 2, P.CHAR_O);
  s.rect(4, 18, 54, 1, P.CHAR_E);
  for (const x of [8, 20]) {
    s.rect(x, 8, 9, 6, P.CHAR_L_LC);
    s.rect(x, 8, 9, 1, P.CHAR_D);
    s.rect(x + 6, 9, 2, 1, P.CHAR_N_LC);
  }
  s.rect(51, 11, 6, 5, P.CHAR_L_LC);
  s.rect(51, 11, 6, 1, P.CHAR_D);
  s.rect(33, 8, 8, 14, P.P1);
  s.rect(39, 15, 1, 2, P.CHAR_X);
  for (const x of [14, 46]) {
    s.rect(x - 4, 24, 9, 8, P.CHAR_X_LC);
    s.rect(x - 2, 26, 5, 4, P.CHAR_X);
    s.set(x, 28, P.ST0);
  }
  // the awning on two poles, striped orange and cream
  for (let x = 2; x < 30; x++) s.set(x, 6, (x >> 2) % 2 ? P.CHAR_O : P.P0);
  for (let x = 2; x < 30; x++) s.set(x, 7, P.CHAR_E);
  s.rect(2, 8, 1, 18, P.ST2);
  s.outline();
  return s;
}

/** A stone pine of a size (0 small, 1 middle, 2 tall), its crown swayed one pixel (sway 0 or 1). */
export function makePineSized(size, sway) {
  const k = [0.45, 0.65, 0.85][size];
  const w = Math.round(62 * k) + 2;
  const h = Math.round(72 * k) + 2;
  const cx0 = w / 2;
  const clumps = [[0, 20, 28, 10], [-16, 14, 12, 8], [-3, 10, 14, 8], [15, 13, 13, 8], [-11, 21, 11, 6], [11, 22, 12, 6], [4, 7, 9, 5]]
    .map(([x, y, rx, ry]) => [cx0 + x * k + sway, 1 + y * k, rx * k, ry * k]);
  const zbuf = new Float64Array(w * h).fill(-1);
  const col = new Array(w * h).fill(0);
  for (const [cx, cy, rx, ry] of clumps) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        const z = nz * ry + cy * 0.6;
        const i = y * w + x;
        if (z <= zbuf[i]) continue;
        zbuf[i] = z;
        const shade = 0.55 * nz - 0.35 * nx - 0.55 * ny + (hsh(x >> 1, y, 7 + size) - 0.5) * 0.5;
        col[i] = ny > 0.45 || shade < 0.05 ? P.G4 : shade < 0.5 ? P.G3 : shade < 0.9 ? P.G2 : P.G1;
      }
    }
  }
  const m = prune(Uint8Array.from(zbuf, (z) => (z >= 0 ? 1 : 0)), w, h);
  const s = spr(w, h);
  const top = Math.round(22 * k);
  for (let y = top; y < h - 1; y++) {
    const t = (y - top) / (h - 1 - top);
    const cx = Math.round(cx0 + 1.5 * Math.sin(t * 2.6 + 0.4) + sway * (1 - t));
    for (let dx = -1; dx < 1 + (size > 0 ? 1 : 0); dx++) s.set(cx + dx, y, dx === -1 ? P.W0 : dx === 1 ? P.W2 : P.W1);
  }
  for (let i = 0; i < w * h; i++) if (m[i]) s.set(i % w, Math.floor(i / w), col[i]);
  s.outline();
  return s;
}

/** The pines of the wood: 3 sizes x 2 sway frames, frame = size * 2 + sway. */
export function makePines() {
  const out = [];
  for (let size = 0; size < 3; size++) for (let sw = 0; sw < 2; sw++) out.push(makePineSized(size, sw));
  return out;
}

/** A rounded stone in a sprite: lit top left, shade bottom right. */
function stone(s, cx, cy, rx, ry, seed) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (!inEllipse(x, y, cx, cy, rx, ry)) continue;
      const v = (cx - x) / rx + (cy - y) / ry + (hsh(x, y, seed) - 0.5) * 0.6;
      s.set(x, y, v > 0.7 ? P.ST0 : v > -0.5 ? P.ST1 : P.ST2);
    }
  }
}

/** The boulder on the beach path (day 2, job 8): whole, then split by the sledgehammer (the A gleams in it). */
export function makeBoulder(split) {
  const s = spr(30, 22);
  if (!split) stone(s, 15, 11, 13, 9.5, 3);
  else {
    stone(s, 8, 14, 7, 6, 3);
    stone(s, 22, 13, 7, 7, 4);
    stone(s, 15, 18, 4, 3, 5);
    s.rect(14, 9, 3, 4, P.P0);
    s.set(15, 8, P.GOLD);
  }
  s.outline();
  return s;
}

/** The cairn (area 8's landmark from day 2): five beach stones stacked, the smallest on top. */
export function makeCairn() {
  const s = spr(18, 26);
  const stack = [[9, 21, 7.5, 3.5], [8.5, 15.5, 6, 3], [9.5, 10.5, 4.8, 2.6], [9, 6.2, 3.6, 2.2], [9.5, 2.8, 2.4, 1.6]];
  stack.forEach(([cx, cy, rx, ry], i) => stone(s, cx, cy, rx, ry, 10 + i));
  s.outline();
  return s;
}

/** The pier from the storm's driftwood (day 5): planks out over the water on posts; wobbly = laid in the wrong order;
 * loose = her planks laid, not yet nailed (askew, no nail heads); built = nailed (a nail head at each plank's ends). */
export function makePier(wobbly, loose = false) {
  const w = 36;
  const h = 70;
  const s = spr(w, h);
  for (let y = 2; y < h - 6; y += 3) {
    const off = wobbly ? Math.round((hsh(1, y, 21) - 0.5) * 6) : loose ? ((y / 3) % 2 ? 1 : -1) : 0;
    const len = wobbly && hsh(2, y, 21) > 0.7 ? 24 : 30;
    s.rect(3 + off, y, len, 2, hsh(3, y, 21) > 0.5 ? P.W0 : P.W1);
    s.rect(3 + off, y + 1, len, 1, P.W2);
    if (!wobbly && !loose) for (const x of [4, 31]) s.set(x, y, P.ST2);
  }
  for (const x of [3, 31]) for (const y of [20, 44, h - 8]) s.rect(x, y, 2, 6, P.W2);
  for (let x = 2; x < 34; x += 4) s.set(x, h - 2, P.TAP_WATER_LIGHT);
  s.outline();
  return s;
}

/** The bridge over the stream (day 3, job 15): two tiles wide, rope rails; broken = the old one with planks gone. */
export function makeBridge(broken) {
  const w = 40;
  const h = 34;
  const s = spr(w, h);
  for (let y = 3; y < h - 3; y += 3) {
    if (broken && (y % 9 === 0 || y > h - 12)) continue;
    s.rect(4, y, 32, 2, y % 6 ? P.W1 : P.W0);
    s.rect(4, y + 1, 32, 1, P.W2);
  }
  for (const x of [2, 36]) {
    s.rect(x, 1, 2, h - 2, P.W2);
    s.rect(x, 1, 1, h - 2, P.W1);
    if (!broken) for (let y = 4; y < h - 2; y += 6) s.set(x + (x < 20 ? 2 : -1), y, P.GUY_LINE);
  }
  s.outline();
  return s;
}

/** The lookout (area 10's landmark): a bench on the cliff top behind a wooden rail, looking out to sea. */
export function makeLookout() {
  const s = spr(48, 26);
  for (const x of [2, 23, 44]) s.rect(x, 2, 2, 14, P.W1);
  s.rect(1, 3, 46, 2, P.W0);
  s.rect(1, 9, 46, 1, P.W1);
  for (const x of [2, 23, 44]) s.rect(x + 1, 2, 1, 14, P.W2);
  s.rect(8, 15, 32, 2, P.W1);
  s.rect(8, 14, 32, 1, P.W0);
  s.rect(8, 18, 32, 2, P.W0);
  s.rect(8, 20, 32, 1, P.W2);
  for (const x of [10, 36]) s.rect(x, 21, 2, 4, P.W2);
  s.outline();
  return s;
}

/** The cliff steps (opened on day 5 or 7): stone steps cut up the rock, a rope rail. */
export function makeCliffSteps() {
  const s = spr(30, 44);
  for (let i = 0; i < 7; i++) {
    const y = 2 + i * 6;
    s.rect(4, y, 22, 4, P.ST1);
    s.rect(4, y, 22, 1, P.ST0);
    s.rect(4, y + 4, 22, 2, P.ST2);
  }
  for (let y = 1; y < 42; y++) s.set(2 + Math.round(Math.sin(y / 4)), y, P.GUY_LINE);
  s.outline();
  return s;
}

/** The bramble on the cliff path (she cuts it): thorny canes with a few blackberries. */
export function makeBramble() {
  const s = spr(26, 16);
  for (let i = 0; i < 9; i++) {
    const x0 = 2 + i * 2.6;
    for (let t = 0; t < 12; t++) {
      const x = Math.round(x0 + Math.sin(t / 2 + i) * 2);
      const y = 14 - t;
      if (y < 2) break;
      s.set(x, y, t % 4 === 0 ? P.G4 : i % 2 ? P.G3 : P.G2);
      s.set(x + 1, y, P.G3);
    }
  }
  for (const [x, y] of [[6, 5], [14, 4], [20, 7], [11, 8]]) {
    s.set(x, y, P.CHAR_G_LC);
    s.set(x + 1, y, P.OL_DARK);
  }
  s.outline();
  return s;
}

/** The rocks on the cliff path (he lifts them): three stones. */
export function makeRocks() {
  const s = spr(26, 14);
  stone(s, 7, 8, 6, 4.5, 31);
  stone(s, 17, 9, 6.5, 4, 32);
  stone(s, 12, 5, 4, 3, 33);
  s.outline();
  return s;
}

/** Reeds by the stream (a living detail): 2 frames, the tips leaning with the breeze. */
export function makeReeds(k) {
  const s = spr(16, 18);
  for (let i = 0; i < 6; i++) {
    const x0 = 2 + i * 2;
    const hgt = 10 + ((i * 5) % 6);
    for (let t = 0; t < hgt; t++) s.set(x0 + (t > hgt - 4 ? k : 0), 16 - t, i % 2 ? P.G2 : P.G3);
    if (i % 2 === 0) s.rect(x0 + k, 16 - hgt, 1, 3, P.W2);
  }
  s.outline();
  return s;
}

/** A washing line between two posts (a living detail on the pitches): a towel, a shirt and socks swinging (2 frames). */
export function makeWashing(k) {
  const s = spr(44, 26);
  for (const x of [2, 40]) {
    s.rect(x, 2, 2, 23, P.W1);
    s.rect(x + 1, 2, 1, 23, P.W2);
  }
  const sagAt = (x) => 4 + Math.round(3 * Math.sin(((x - 4) / 36) * Math.PI));
  for (let x = 4; x < 40; x++) s.set(x, sagAt(x), P.GUY_LINE);
  const items = [[8, 7, 9, P.CHAR_D, P.CHAR_N_LC], [19, 8, 7, P.CHAR_E, P.CHAR_E], [30, 3, 5, P.OL_PINK, P.OL_PINK]];
  for (const [x, w, h, c1, c2] of items) {
    for (let i = 0; i < w; i++) {
      const top = sagAt(x + i) + 1;
      const lean = k && i > w / 2 ? 1 : 0;
      for (let y = 0; y < h; y++) s.set(x + i + (y > h / 2 ? lean : 0), top + y, (y >> 1) % 2 ? c2 : c1);
    }
  }
  s.outline();
  return s;
}
