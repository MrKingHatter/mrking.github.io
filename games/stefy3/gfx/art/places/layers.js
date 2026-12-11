/** layers.js - the day layers of days 2-7 (A2): each day's additions placed on the same map, and the storm's mess */
// Drawn by code in the sample's style. Day 2: the word board, pitch posts 3-9, Joel's penguins, the flower box, the
// sign's letters. Day 3: stools, the menu board, the oven and its smoke, his name tag, planks. Day 4: the nest, the
// flytrap, the rose in the vase, driftwood, the storm's mess. Day 5: lantern posts, the hammock, crates, the seagull's
// stash. Day 6: the first-aid shed, the mannequin, the bin, Tom's basket, the stage, the bunting.
import { P, hsh, spr, inEllipse, grid, font3, font3Width } from './kit.js';

const DIGITS = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
};

/** A pitch's numbered post (3-9), as day 1's posts. */
export function makePitchPost(n) {
  const s = spr(11, 15);
  s.rect(1, 1, 9, 8, P.W1);
  s.rect(1, 1, 9, 1, P.W0);
  s.rect(5, 9, 1, 5, P.W2);
  // a two-digit number (day 5's pitches 10 and 11) sits as two narrow digits side by side
  const ds = String(n).split('').map(Number);
  ds.forEach((d, i) => DIGITS[d].forEach((r, y) => {
    for (let x = 0; x < 3; x++) if (r[x] === '#') s.set((ds.length > 1 ? 2 + i * 4 : 4) + x, 3 + y, P.P0);
  }));
  s.outline();
  return s;
}

/** The reception's word board (day 2): a cork board pinned with picture words (a tent, a sun, a bun, a wave, a flower). */
export function makeWordBoard(full) {
  const s = spr(42, 30);
  s.rect(1, 1, 40, 22, P.W1);
  s.rect(3, 3, 36, 18, P.S3);
  for (let i = 0; i < 40; i++) s.set(3 + Math.floor(hsh(i, 1, 41) * 36), 3 + Math.floor(hsh(i, 2, 41) * 18), P.SSH);
  const cards = full ? 5 : 2;
  const pics = [[P.T1, P.T3], [P.GOLD, P.GOLD_D], [P.W0, P.W2], [P.CHAR_D, P.CHAR_D_LC], [P.OL_PINK, P.OL_DARK]];
  for (let i = 0; i < cards; i++) {
    const x = 5 + i * 7;
    const y = i % 2 ? 9 : 5;
    s.rect(x, y, 6, 7, P.P0);
    s.rect(x + 1, y + 2, 4, 3, pics[i][0]);
    s.rect(x + 1, y + 4, 4, 1, pics[i][1]);
    s.set(x + 2, y, P.CHAR_E);
  }
  for (const x of [6, 35]) s.rect(x, 23, 2, 6, P.W2);
  s.outline();
  return s;
}

/** Joel's penguins on his pitch (day 2): the found plush and, once she crochets one, a mini penguin beside it. */
export function makePenguins(both) {
  const rows = ['.xx......', 'xvvx.....', 'xOvx..xx.', 'xvvx.xvOx', '.OO...OO.'];
  return grid(both ? rows : rows.map((r) => r.slice(0, 5) + '....'), { name: 'penguins' });
}
/** A flower box under the hedge (one per happy guest): empty, then with five flowers. */
export function makeFlowerBox(full) {
  const s = spr(28, 14);
  s.rect(1, 7, 26, 6, P.W1);
  s.rect(1, 7, 26, 1, P.W0);
  s.rect(1, 12, 26, 1, P.W2);
  s.rect(2, 6, 24, 1, P.SSH);
  if (full) {
    const cols = [P.OL_PINK, P.GOLD, P.CHAR_L, P.CHAR_E, P.CHAR_D];
    cols.forEach((c, i) => {
      const x = 4 + i * 5;
      s.rect(x, 3, 1, 3, P.G2);
      s.set(x - 1, 2, c);
      s.set(x + 1, 2, c);
      s.set(x, 1, c);
      s.set(x, 2, P.CHAR_Y_LC);
      s.set(x + 1, 4, P.G1);
    });
  }
  s.outline();
  return s;
}

/** One of the sign's lost letters (A, I, E, M, P, N, R) as a cream wooden letter, like day 1's C. */
export function makeLetter(ch) {
  const g = { A: ['.##.', '#..#', '####', '#..#', '#..#'], I: ['###', '.#.', '.#.', '.#.', '###'], E: ['####', '#...', '###.', '#...', '####'],
    M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], P: ['###.', '#..#', '###.', '#...', '#...'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
    R: ['###.', '#..#', '###.', '#.#.', '#..#'], G: ['.###', '#...', '#.##', '#..#', '.###'] }[ch];
  const w = g[0].length * 2 + 2;
  const s = spr(w, 12);
  g.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') s.rect(1 + x * 2, 1 + y * 2, 2, 2, y === 4 ? P.CHAR_W : P.CHAR_W_LC); });
  s.outline();
  return s;
}

/** The bar's two stools (day 3). */
export function makeStools() {
  const s = spr(24, 14);
  for (const x of [2, 14]) {
    s.rect(x, 2, 8, 2, P.T1);
    s.rect(x, 3, 8, 1, P.T3);
    s.rect(x + 1, 4, 1, 8, P.W2);
    s.rect(x + 6, 4, 1, 8, P.W2);
    s.rect(x + 1, 8, 6, 1, P.W1);
  }
  s.outline();
  return s;
}

/** The menu board (day 3): blank slate, her "NO CREAM", or his wrong one: "CREAM" with a heart. who: 'blank' | 'her' | 'his'. */
export function makeMenuBoard(who) {
  const s = spr(36, 30);
  s.rect(2, 1, 32, 22, P.W1);
  s.rect(4, 3, 28, 18, P.CHAR_G_LC);
  const his = who === 'his';
  const text = who === 'blank' ? '' : his ? 'CREAM' : 'NO CREAM';
  if (text) font3(s, text, 18 - Math.floor(font3Width(text) / 2), 6, P.P0);
  if (his) {
    for (const [x, y] of [[16, 14], [18, 14], [15, 15], [16, 15], [17, 15], [18, 15], [19, 15], [16, 16], [17, 16], [18, 16], [17, 17]]) s.set(x, y, P.OL_PINK);
  } else if (text) {
    for (let x = 8; x < 28; x += 2) s.set(x, 14, P.P1);
    for (let x = 8; x < 22; x += 2) s.set(x, 17, P.P1);
  }
  for (const x of [5, 28]) s.rect(x, 23, 2, 6, P.W2);
  s.outline();
  return s;
}

/** The pizza oven behind the bar: a clay dome, cold (frame 0) or lit with fire in its mouth (frame 1). */
export function makeOven(lit) {
  const s = spr(30, 26);
  for (let y = 0; y < 26; y++) {
    for (let x = 0; x < 30; x++) {
      if (!inEllipse(x, y, 15, 17, 13, 15) || y > 18) continue;
      s.set(x, y, x < 11 ? P.T2 : x > 21 ? P.T3 : P.T1);
    }
  }
  s.rect(2, 18, 26, 6, P.ST1);
  s.rect(2, 18, 26, 1, P.ST0);
  for (let y = 10; y < 18; y++) for (let x = 10; x < 20; x++) if (inEllipse(x, y, 15, 18, 5, 8)) s.set(x, y, lit ? (y > 14 ? P.LAMP : y > 12 ? P.GLOW : P.T4) : P.INTERIOR);
  s.rect(13, 0, 4, 4, P.ST2);
  s.outline();
  return s;
}

/** The oven's smoke (no outline): two soft puffs that drift up (2 frames). */
export function makeSmoke(k) {
  const s = spr(14, 22);
  for (const [cx, cy, r] of [[7 + k, 17, 3], [6 - k, 11, 3.5], [8 + k, 4, 3]]) {
    for (let y = 0; y < 22; y++) for (let x = 0; x < 14; x++) if (inEllipse(x, y, cx, cy - k * 2, r, r * 0.8)) s.set(x, y, (x + y) % 3 ? P.ST0 : P.P1);
  }
  return s;
}

/** His name tag (an overlay on his shirt, day 3, job 12): "Mikkael" crossed out (frame 0), then fixed by her (frame 1). */
export function makeNameTag(fixed) {
  const s = spr(6, 5);
  s.rect(1, 1, 4, 3, P.CHAR_N_LC);
  if (fixed) s.rect(2, 2, 2, 1, P.CHAR_B);
  else {
    s.set(1, 2, P.CHAR_E);
    s.set(2, 2, P.CHAR_E);
    s.set(3, 2, P.CHAR_E);
    s.set(4, 2, P.CHAR_E);
  }
  s.outline();
  return s;
}

/** A heap of planks (the bridge job's gather, day 3, and the stage, day 6). */
export function makePlanks() {
  const s = spr(30, 14);
  for (let i = 0; i < 5; i++) {
    const y = 10 - i * 2;
    const x = 2 + (i % 2) * 2;
    s.rect(x, y, 24, 2, i % 2 ? P.W0 : P.W1);
    s.rect(x, y + 1, 24, 1, P.W2);
  }
  s.outline();
  return s;
}

/** The bird's nest (day 4, job 17): twigs round three pale blue eggs. */
export function makeNest() {
  const s = spr(16, 10);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (inEllipse(x, y, 8, 6, 7, 3.5)) s.set(x, y, (x + y * 2) % 3 ? P.W1 : P.W2);
  for (const x of [5, 8, 11]) {
    s.rect(x - 1, 2, 2, 3, P.CHAR_L_LC);
    s.set(x - 1, 2, P.CHAR_N_LC);
  }
  s.outline();
  return s;
}

/** Her flytrap in its pot (day 4: saved from the storm, as she lost one in a storm in life). */
export function makeFlytrap() {
  const s = spr(14, 16);
  for (const [x, y, d] of [[3, 3, 1], [9, 2, -1], [6, 5, 1]]) {
    s.rect(x, y, 3, 2, P.G1);
    s.set(x + 1, y + 1, P.CHAR_M_LC);
    s.set(x, y - 1, P.G2);
    s.set(x + 2, y - 1, P.G2);
    s.rect(x + 1 + d, y + 2, 1, 7 - y, P.G3);
  }
  s.rect(3, 9, 8, 1, P.T2);
  s.rect(3, 10, 8, 5, P.T1);
  s.rect(8, 10, 3, 5, P.T3);
  s.outline();
  return s;
}

/** The storm-saved rose in the bar's vase (day 4, job 22; it stays till the festa). */
export function makeRoseVase() {
  const s = spr(10, 18);
  s.rect(4, 1, 3, 2, P.CHAR_E);
  s.set(5, 0, P.CHAR_M_LC);
  s.set(4, 2, P.CHAR_M_LC);
  s.rect(5, 3, 1, 6, P.G3);
  s.set(6, 5, P.G2);
  s.set(4, 6, P.G2);
  s.rect(3, 9, 5, 1, P.CHAR_L_LC);
  s.rect(2, 10, 7, 6, P.CHAR_L_LC);
  s.rect(6, 10, 2, 6, P.CHAR_D);
  s.outline();
  return s;
}

/** Her blue tulip in a little glass vase on the bar (from day 3; the bench's "blue tulip from the bar"). */
export function makeTulipVase() {
  const s = spr(10, 18);
  s.rect(3, 1, 4, 3, P.CHAR_D);
  s.set(3, 0, P.CHAR_D);
  s.set(6, 0, P.CHAR_D);
  s.set(4, 1, P.CHAR_L_LC);
  s.rect(6, 2, 1, 2, P.CHAR_D_LC);
  s.rect(5, 4, 1, 6, P.G3);
  s.set(4, 7, P.G2);
  s.rect(3, 10, 5, 6, P.TAP_WATER_LIGHT);
  s.rect(6, 10, 1, 6, P.TAP_WATER);
  s.rect(3, 10, 5, 1, P.CHAR_V_LC);
  s.outline();
  return s;
}

/** Driftwood on the beach after the storm (day 4; it becomes the pier on day 5). */
export function makeDriftwood() {
  const s = spr(40, 14);
  for (const [x0, y0, x1, y1] of [[2, 10, 30, 7], [8, 5, 36, 9], [4, 3, 22, 2]]) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      s.set(x, y, P.ST1);
      s.set(x, y + 1, P.ST2);
      s.set(x, y - 1, P.ST0);
    }
  }
  s.outline();
  return s;
}

/** The storm's mess (10 frames): 0-3 fallen branches, 4-5 puddles, 6-7 leaf drifts, 8 a blown-over chair, 9 a bucket. */
export function makeStormMess() {
  const out = [];
  for (let k = 0; k < 4; k++) {
    const s = spr(30, 14);
    const y0 = 3 + k;
    for (let x = 2; x < 28; x++) {
      const y = Math.round(y0 + ((x - 2) * (8 - k * 2)) / 26);
      s.set(x, y, P.W1);
      s.set(x, y + 1, P.W2);
      if (x % 6 === k) for (let t = 1; t < 4; t++) s.rect(x + t, y - t, 2, 1, P.W2);
      if (x % 5 === 0) {
        s.set(x, y - 1, P.G3);
        s.set(x + 1, y - 1, P.G2);
      }
    }
    s.outline();
    out.push(s);
  }
  for (let k = 0; k < 2; k++) {
    const s = spr(28, 10);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 28; x++) if (inEllipse(x, y, 14, 5, 12 - k * 3, 4 - k)) s.set(x, y, y < 4 ? P.TAP_WATER_LIGHT : P.TAP_WATER);
    out.push(s);
  }
  for (let k = 0; k < 2; k++) {
    const s = spr(22, 10);
    for (let i = 0; i < 26; i++) {
      const x = 2 + Math.floor(hsh(i, k, 51) * 18);
      const y = 3 + Math.floor(hsh(i, k + 3, 51) * 5);
      s.rect(x, y, 2, 1, i % 3 ? P.G2 : P.SSH);
    }
    s.outline();
    out.push(s);
  }
  const chair = spr(14, 12);
  chair.rect(1, 6, 12, 2, P.CHAR_X_LC);
  chair.rect(2, 2, 1, 5, P.CHAR_V);
  chair.rect(10, 2, 1, 5, P.CHAR_V);
  chair.rect(2, 8, 9, 1, P.CHAR_V);
  chair.outline();
  out.push(chair);
  const bucket = spr(12, 10);
  bucket.rect(1, 2, 9, 6, P.CHAR_D);
  bucket.rect(1, 2, 2, 6, P.CHAR_D_LC);
  bucket.rect(9, 2, 1, 6, P.CHAR_L_LC);
  bucket.outline();
  out.push(bucket);
  return out;
}

/**
 * A heap of storm leaves (day 5, her sweeping; blind d5-1a: the branch art on her heaps read as his branches): a low
 * mound of green, gold and orange leaves, no wood in it.
 */
export function makeLeafHeap(k = 0) {
  const s = spr(30, 14);
  const TONES = [P.G1, P.GOLD, P.CHAR_O, P.G2, P.GOLD_D, P.T2];
  for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) if (inEllipse(x, y, 15, 9, 13, 4)) s.set(x, y, y < 8 ? P.G2 : P.G3);
  for (let i = 0; i < 34; i++) {
    const x = 3 + Math.floor(hsh(i, k, 77) * 23);
    const y = 5 + Math.floor(hsh(i, k + 5, 77) * 7);
    if (!inEllipse(x, y, 15, 9, 13, 5)) continue;
    const c = TONES[(i + k) % TONES.length];
    s.set(x, y, c);
    s.set(x + 1, y, c);
    s.set(x, y + 1, c);
  }
  // a few leaves blown loose beside the heap
  for (const [x, y, c] of [[1, 12, P.GOLD], [28, 11, P.CHAR_O], [26, 4, P.G1]]) s.set(x + (k % 2), y, c);
  s.outline();
  return s;
}

/** A lantern post along the beach (day 5): unlit (frame 0) and lit (frame 1). */
export function makeLanternPost(lit) {
  const s = spr(10, 30);
  s.rect(4, 6, 2, 23, P.W1);
  s.rect(5, 6, 1, 23, P.W2);
  s.rect(1, 6, 8, 1, P.W2);
  s.rect(2, 7, 1, 2, P.WIRE);
  s.rect(1, 9, 3, 4, lit ? P.LAMP : P.BULB_OFF);
  s.set(1, 9, lit ? P.BULB : P.BULB_OFF_D);
  s.rect(1, 13, 3, 1, P.WIRE);
  s.outline();
  return s;
}

/** The hammock from the storm's torn canvas (day 5), slung between two posts. */
export function makeHammock() {
  const s = spr(46, 22);
  for (const x of [2, 42]) {
    s.rect(x, 2, 2, 19, P.W1);
    s.rect(x + 1, 2, 1, 19, P.W2);
  }
  for (let x = 4; x < 42; x++) {
    const sag = Math.round(7 * Math.sin(((x - 4) / 38) * Math.PI));
    s.set(x, 6 + sag, P.GUY_LINE);
    if (x > 9 && x < 37) {
      s.set(x, 7 + sag, (x >> 2) % 2 ? P.T1 : P.P0);
      s.set(x, 8 + sag, (x >> 2) % 2 ? P.T3 : P.P1);
    }
  }
  s.outline();
  return s;
}

/** The lantern crates (day 5's haul over the sand, together). */
export function makeCrates() {
  const s = spr(30, 18);
  for (const [x, y] of [[2, 7], [15, 7], [8, 1]]) {
    s.rect(x, y, 12, 9, P.W1);
    s.rect(x, y, 12, 1, P.W0);
    s.rect(x, y + 4, 12, 1, P.W2);
    s.rect(x, y, 1, 9, P.W2);
    s.rect(x + 11, y, 1, 9, P.W2);
  }
  s.set(13, 3, P.BULB_OFF);
  s.set(5, 9, P.BULB_OFF);
  s.outline();
  return s;
}

/** The seagull's stash on the roof: a sock, a sun hat, a spoon, a penguin wing, a flip-flop; half (frame 0) or all. */
export function makeStash(all, empty = false) {
  const s = spr(30, 14);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) if (inEllipse(x, y, 15, 10, 13, 3.5)) s.set(x, y, (x + y) % 3 ? P.W1 : P.W2);
  const things = [[4, 4, 5, 3, P.GOLD], [11, 5, 3, 4, P.OL_PINK], [17, 4, 6, 2, P.CHAR_V], [24, 5, 3, 3, P.CHAR_D], [8, 2, 4, 2, P.CHAR_X_LC]];
  for (const [x, y, w, h, c] of empty ? [] : all ? things : things.slice(0, 3)) s.rect(x, y, w, h, c);
  s.outline();
  return s;
}

/** The first-aid shed (opened on day 6, job 31): shut (frame 0) or open; : the sign's gold E inside, till she takes it. */
export function makeFirstAid(open, e = false) {
  const s = spr(40, 38);
  for (let y = 1; y < 10; y++) {
    const inset = Math.max(0, 8 - y);
    s.rect(1 + inset, y, 38 - inset * 2, 1, y % 3 ? P.T1 : P.T3);
  }
  s.rect(3, 10, 34, 24, P.P0);
  s.rect(3, 10, 34, 1, P.P2);
  s.rect(30, 10, 7, 24, P.P1);
  s.rect(16, 13, 8, 2, P.CHAR_E);
  s.rect(19, 10, 2, 8, P.CHAR_E);
  if (open) {
    s.rect(13, 20, 12, 14, P.INTERIOR);
    s.rect(24, 20, 3, 14, P.W0);
    s.rect(17, 27, 3, 4, P.CHAR_W_LC);
    s.set(18, 26, P.GOLD);
    if (e) {
      s.rect(14, 22, 1, 7, P.GOLD);
      s.rect(14, 22, 3, 1, P.GOLD);
      s.rect(14, 25, 2, 1, P.GOLD);
      s.rect(14, 28, 3, 1, P.GOLD);
    }
  } else {
    s.rect(13, 20, 12, 14, P.W1);
    s.rect(13, 20, 12, 1, P.W0);
    s.set(22, 27, P.GOLD);
  }
  s.outline();
  return s;
}

/** The first-aid mannequin: bare (frame 0), then with the towel over its face (frame 1). */
export function makeMannequin(towel) {
  const s = spr(14, 30);
  for (let y = 1; y < 8; y++) for (let x = 0; x < 14; x++) if (inEllipse(x, y, 7, 4.5, 3.5, 3.5)) s.set(x, y, P.P1);
  s.rect(6, 8, 2, 2, P.P2);
  s.rect(3, 10, 8, 10, P.P1);
  s.rect(9, 10, 2, 10, P.P2);
  s.rect(6, 20, 2, 7, P.ST2);
  s.rect(3, 27, 8, 2, P.ST2);
  if (towel) {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 14; x++) if (inEllipse(x, y, 7, 5, 5, 5) || (y > 6 && x > 1 && x < 12)) s.set(x, y, (y >> 1) % 2 ? P.CHAR_D : P.CHAR_N_LC);
  } else {
    s.set(5, 4, P.P2);
    s.set(8, 4, P.P2);
  }
  s.outline();
  return s;
}

/** The camp bin by the bar: knocked over by the boar (frame 0), then boar-proof with its lid strapped (frame 1). */
export function makeBin(proof) {
  const s = spr(18, 20);
  if (proof) {
    s.rect(3, 4, 12, 15, P.G3);
    s.rect(3, 4, 3, 15, P.G2);
    s.rect(2, 2, 14, 3, P.G4);
    s.rect(2, 9, 14, 2, P.GUY_LINE);
    s.rect(8, 1, 2, 9, P.GUY_LINE);
  } else {
    s.rect(1, 10, 15, 8, P.G3);
    s.rect(1, 10, 15, 2, P.G2);
    s.rect(14, 9, 3, 10, P.G4);
    s.set(4, 18, P.T1);
    s.set(8, 18, P.CHAR_V);
    s.set(11, 18, P.GOLD);
  }
  s.outline();
  return s;
}

/** Tom's basket at reception (day 6): empty (frame 0), then Tom asleep curled round Duckie (frame 1). */
export function makeBasket(tom) {
  const s = spr(24, 14);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) if (inEllipse(x, y, 12, 9, 11, 5)) s.set(x, y, (x + y) % 2 ? P.W1 : P.W0);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) if (inEllipse(x, y, 12, 8, 8, 3)) s.set(x, y, tom ? P.BULB_OFF_D : P.OL_LIGHT);
  if (tom) {
    for (let x = 6; x < 17; x++) s.set(x, 6 + (x % 3 === 0 ? 0 : 1), x % 3 ? P.BULB_OFF_D : P.PEG);
    s.rect(15, 4, 4, 4, P.CHAR_V_LC);
    s.rect(18, 5, 1, 1, P.GOLD);
    s.set(16, 3, P.GOLD);
    s.set(17, 5, P.OUTLINE);
  }
  s.outline();
  return s;
}

/**
 * The festa stage (days 6-7): half built (stage 0), built and decorated (1), lit for the festa (2): a second string of
 * big coloured bulbs under the flags; `flowers` puts her flowers along its front (day 7's step 2).
 */
export function makeStage(stage, flowers = false) {
  const w = 72;
  const s = spr(w, 40);
  const planks = stage === 0 ? 4 : 8;
  for (let i = 0; i < planks; i++) {
    s.rect(2 + i * 8 + (stage === 0 ? 0 : 0), 24, 8, 4, i % 2 ? P.W0 : P.W1);
    s.rect(2 + i * 8, 27, 8, 1, P.W2);
  }
  for (const x of [3, 33, 66]) if (stage > 0 || x < 40) s.rect(x, 28, 3, 10, P.W2);
  if (stage === 0) {
    // the half not built yet is staked out (a stake and a guide line round its deck): the whole stage stands there
    s.rect(66, 28, 2, 10, P.W1);
    for (let x = 34; x < 69; x++) {
      s.set(x, 24, P.GUY_LINE);
      s.set(x, 27, P.GUY_LINE);
    }
    s.rect(68, 24, 1, 4, P.GUY_LINE);
  }
  if (stage > 0) {
    for (const x of [2, 67]) s.rect(x, 2, 3, 22, P.W1);
    for (let x = 4; x < 68; x++) {
      const y = 4 + Math.round(3 * Math.sin(((x - 4) / 63) * Math.PI));
      s.set(x, y, P.WIRE);
      if (x % 5 === 0) {
        const c = [P.CHAR_D, P.OL_PINK, P.GOLD, P.G1][(x / 5) % 4];
        s.rect(x - 1, y + 1, 3, 1, c);
        s.set(x, y + 2, c);
      }
    }
  }
  if (stage === 2) {
    // the festa lights: a lower loop, one big bulb every 6 px, in turn gold, pink, blue and warm white
    const cols = [P.GOLD, P.OL_PINK, P.CHAR_D, P.BULB];
    for (let x = 5; x < 67; x++) {
      const y = 11 + Math.round(4 * Math.sin(((x - 5) / 61) * Math.PI));
      s.set(x, y, P.WIRE);
      if (x % 6 === 2) s.rect(x - 1, y + 1, 2, 2, cols[Math.floor(x / 6) % 4]);
    }
  }
  if (flowers) {
    const cols = [P.OL_PINK, P.GOLD, P.CHAR_L, P.CHAR_D, P.CHAR_E];
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 7;
      s.set(x, 23, P.G2);
      s.rect(x - 1, 21, 2, 2, cols[i % cols.length]);
    }
  }
  s.outline();
  return s;
}

/** The bunting on its own (day 6): a string of little flags in her blue, pink, gold and green. */
export function makeBunting() {
  const s = spr(60, 10);
  for (let x = 1; x < 59; x++) {
    const y = 2 + Math.round(2 * Math.sin(((x - 1) / 58) * Math.PI));
    s.set(x, y, P.WIRE);
    if (x % 6 === 3) {
      const c = [P.CHAR_D, P.OL_PINK, P.GOLD, P.G1][Math.floor(x / 6) % 4];
      s.rect(x - 1, y + 1, 3, 1, c);
      s.rect(x - 1, y + 2, 3, 1, c);
      s.set(x, y + 3, c);
    }
  }
  s.outline();
  return s;
}
