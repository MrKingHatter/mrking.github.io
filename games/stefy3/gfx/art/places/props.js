/** props.js - the day 1 map objects drawn by code in the sample's style: 2-tone shading, the outline added by code */
import { P, hsh, spr, grid, inEllipse, font3, font3Width } from './kit.js';
import { makeTent, TENT_COLOURS } from './ports.js';

/** A grid with a transparent 1 px border added, so the code outline has room all round. */
export function pad(rows) {
  const e = '.'.repeat(rows[0].length + 2);
  return [e, ...rows.map((r) => '.' + r + '.'), e];
}

// ---- 1 the gate

const SIGN_TEXT = 'CAMPEGGIO GARA';
const SIGN_GONE = [1, 7, 12];
// day 4's storm blows off the M, the P, the first G and the E; day 5 hangs the M, P and G back, day 6's dusk the E
const SIGN_BLOWN = [2, 3, 4, 5];
const SIGN_E = 4;

/** The camp sign on two posts: "C_MPEGGIO GA_A", the C back on it when withC; blown: true (the storm's four) or 'e' (the E only). */
export function makeSign(withC, withA = false, withI = false, blown = false, withR = false, lit = false) {
  const s = spr(70, 22);
  const bw = 66;
  s.rect(9, 12, 3, 9, P.W1);
  s.rect(11, 12, 1, 9, P.W2);
  s.rect(58, 12, 3, 9, P.W1);
  s.rect(60, 12, 1, 9, P.W2);
  s.rect(2, 1, bw, 12, P.W1);
  s.rect(2, 1, bw, 1, P.W0);
  s.rect(2, 12, bw, 1, P.W2);
  for (let x = 4; x < bw; x += 13) s.rect(x, 6, 1, 1, P.W2);
  // a gone letter: the C until day 1's job 1, the A until day 2's dusk, the I until day 3's, the R until day 7's (the seagull's stash)
  const gone = (i) => (SIGN_GONE.includes(i) && !(i === 1 && withA) && !(i === 7 && withI) && !(i === 12 && withR)) || (i === 0 && !withC)
    || (blown === 'e' ? i === SIGN_E : !!blown && SIGN_BLOWN.includes(i));
  const tx = 2 + Math.floor((bw - font3Width(SIGN_TEXT)) / 2);
  const board = { x: 2, y: 2, w: bw, h: 10 };
  font3(s, SIGN_TEXT, tx, 5, P.TEXT_SHADOW, gone, board);
  font3(s, SIGN_TEXT, tx, 4, P.P0, gone, board);
  // a gone letter leaves its two nail holes
  let x = tx;
  [...SIGN_TEXT].forEach((ch, i) => {
    const gw = ch === 'M' ? 5 : ch === 'N' ? 4 : ch === 'I' ? 1 : ch === ' ' ? 2 : 3;
    if (gone(i)) {
      s.set(x, 5, P.W2);
      s.set(x + gw - 1, 7, P.W2);
    }
    x += gw + 1;
  });
  // lit (day 7's festa): a row of warm bulbs along the board's top edge
  if (lit) for (let bx = 4; bx < bw; bx += 4) s.set(bx, 0, P.BULB);
  s.outline();
  return s;
}

/** The fallen C: a cream wooden letter, the sign's own blocky C (blind P2-full-01: the old curl read as a spiral). */
export const LETTER_C = pad([
  '.wwwwwW',
  'wwwwwwW',
  'wwW..WW',
  'ww.....',
  'ww.....',
  'ww.....',
  'wwW..WW',
  'wwwwwwW',
  '.WWWWW.',
]);

export function makePostbox() {
  const s = spr(12, 18);
  s.rect(5, 10, 2, 7, P.ST2);
  s.rect(5, 10, 1, 7, P.ST1);
  s.rect(1, 2, 10, 9, P.T1);
  s.rect(1, 1, 10, 1, P.T2);
  s.rect(2, 0, 8, 1, P.T2);
  s.rect(9, 2, 2, 9, P.T3);
  s.rect(1, 10, 10, 1, P.T3);
  s.rect(3, 4, 5, 1, P.T4);
  s.set(5, 7, P.GOLD);
  s.outline();
  return s;
}

/** The wooden arch over the way in, its beam with a little hanging lantern hook. */
export function makeArch() {
  const s = spr(38, 26);
  for (const x of [3, 32]) {
    s.rect(x, 4, 3, 21, P.W1);
    s.rect(x, 4, 1, 21, P.W0);
    s.rect(x + 2, 4, 1, 21, P.W2);
  }
  s.rect(1, 1, 36, 3, P.W1);
  s.rect(1, 1, 36, 1, P.W0);
  s.rect(1, 3, 36, 1, P.W2);
  s.rect(6, 4, 2, 2, P.W2);
  s.rect(30, 4, 2, 2, P.W2);
  for (let i = 0; i < 6; i++) s.set(10 + i * 4, 4, i % 2 ? P.OL_PINK : P.G2);
  s.outline();
  return s;
}

// ---- 2 reception (the building itself is part of the ground; these stand on its desk)

export const BELL = pad([
  '..F...',
  '.FFF..',
  'FFFFf.',
  'FFFff.',
  'ffffff',
]);

/** Peach: the potted plant on the desk (named after the princess), one pink bloom. */
export function makePeach() {
  const s = spr(12, 14);
  const leaves = [[5, 3, 3, 3], [3, 5, 3, 2.5], [8, 5, 2.5, 2.5], [6, 6, 3, 2]];
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 12; x++) {
      for (const [cx, cy, rx, ry] of leaves) {
        if (!inEllipse(x, y, cx, cy, rx, ry)) continue;
        const v = (cx - x - 0.5) * 0.4 + (cy - y - 0.5) * 0.5 + (hsh(x, y, 13) - 0.5);
        s.set(x, y, v > 0.6 ? P.G1 : v > -0.4 ? P.G2 : P.G3);
      }
    }
  }
  s.set(4, 2, P.OL_LIGHT);
  s.set(5, 2, P.OL_PINK);
  s.set(4, 3, P.OL_PINK);
  s.rect(3, 8, 6, 1, P.T2);
  s.rect(3, 9, 6, 4, P.T1);
  s.rect(7, 9, 2, 4, P.T3);
  s.outline();
  return s;
}

export const GUESTBOOK = pad([
  'bwwwwWwwwwb',
  'bwzzwWwzzwb',
  'bwwwwWwwzwb',
  'bbbbbbbbbbb',
]);

/** A wooden bench seen from the front: backrest, seat, legs. */
export function makeBench(w, back = true) {
  const s = spr(w, 14);
  if (back) {
    s.rect(2, 1, w - 4, 2, P.W1);
    s.rect(2, 1, w - 4, 1, P.W0);
    s.rect(3, 3, 1, 4, P.W2);
    s.rect(w - 4, 3, 1, 4, P.W2);
  }
  s.rect(1, 6, w - 2, 2, P.W0);
  s.rect(1, 8, w - 2, 2, P.W1);
  s.rect(1, 9, w - 2, 1, P.W2);
  for (const x of [2, w - 4]) s.rect(x, 10, 2, 3, P.W2);
  s.outline();
  return s;
}

// ---- the string lights (pole + the catenary from the reception roof to the pole to the pine)

/**
 * The lights object: the pole (make_pole) at its box and, once up, the wire to the reception roof and to the pine with
 * a bulb every segment step (the same curve and bulb places as the scene's static lights). stage 0: the lights still
 * coiled at the pole's foot; 1: up, bulbs off (noon); 2: up and lit.
 */
export function makeLights(stage, box, pts) {
  const x0 = Math.floor(Math.min(...pts.map((p) => p[0]))) - 4;
  const y0 = Math.floor(Math.min(...pts.map((p) => p[1]))) - 4;
  const x1 = Math.ceil(Math.max(box.x + box.w, ...pts.map((p) => p[0]))) + 4;
  const y1 = Math.ceil(Math.max(box.y + box.h, ...pts.map((p) => p[1] + 6))) + 2;
  const s = spr(x1 - x0, y1 - y0);
  const fx = Math.round(box.x + box.w / 2);
  const footY = Math.round(box.y + box.h) - 1;
  const top = Math.round(pts[1][1]) - 2;
  const pole = spr(4, footY - top + 2);
  pole.rect(1, 1, 2, pole.h - 2, P.W1);
  pole.rect(2, 1, 1, pole.h - 2, P.W2);
  pole.outline();
  s.blit(pole, fx - 2 - x0, top - 1 - y0);
  const bulbOn = stage === 2;
  if (stage === 0) {
    for (let a = 0; a < 20; a++) {
      const t = (a / 20) * Math.PI * 2;
      const x = fx + 5 + Math.round(4 * Math.cos(t)) - x0;
      const y = footY - 2 + Math.round(1.6 * Math.sin(t)) - y0;
      s.set(x, y, a % 4 === 0 ? P.BULB_OFF : P.WIRE);
    }
    return s;
  }
  for (let seg = 0; seg < pts.length - 1; seg++) {
    const [ax, ay] = pts[seg];
    const [bx, by] = pts[seg + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 14));
    const steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      s.set(ax + (bx - ax) * t - x0, ay + (by - ay) * t + 4 * Math.sin(t * Math.PI) - y0, P.WIRE);
    }
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = Math.floor(ax + (bx - ax) * t - x0);
      const y = Math.floor(ay + (by - ay) * t + 4 * Math.sin(t * Math.PI) - y0) + 1;
      s.set(x, y, bulbOn ? P.BULB : P.BULB_OFF);
      s.set(x, y + 1, bulbOn ? P.BULB : P.BULB_OFF_D);
    }
  }
  return s;
}

// ---- 4 showers and the shed

/** The tool shed: plank walls, a slanted plank roof, the door with its hinges, a window and the coiled rope. */
export function makeShed() {
  const w = 58;
  const h = 46;
  const s = spr(w, h);
  for (let y = 1; y < 14; y++) {
    for (let x = 1; x < w - 1; x++) {
      const c = y === 13 ? P.W2 : y % 3 === 0 ? P.W1 : hsh(x >> 2, y, 17) < 0.15 ? P.W1 : P.W0;
      s.set(x, y, c);
    }
  }
  for (let y = 14; y < h - 1; y++) {
    for (let x = 3; x < w - 3; x++) s.set(x, y, x % 5 === 0 ? P.W2 : x % 5 === 1 ? P.W0 : P.W1);
  }
  s.rect(3, 14, w - 6, 2, P.W2);
  s.rect(3, h - 2, w - 6, 1, P.W2);
  s.rect(22, 20, 14, h - 21, P.W2);
  s.rect(23, 21, 12, h - 22, P.W1);
  s.rect(29, 21, 1, h - 22, P.W2);
  for (const y of [24, 38]) s.rect(23, y, 4, 1, P.ST2);
  s.set(32, 31, P.GOLD);
  s.rect(7, 20, 9, 7, P.W2);
  s.rect(8, 21, 7, 5, P.INTERIOR);
  s.rect(11, 21, 1, 5, P.W2);
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    s.set(46 + Math.round(3 * Math.cos(t)), 26 + Math.round(4 * Math.sin(t)), P.CHAR_K_LC);
  }
  s.set(46, 22, P.W2);
  s.outline();
  return s;
}

export function makeLadder() {
  const s = spr(10, 22);
  s.rect(1, 1, 2, 20, P.W0);
  s.rect(7, 1, 2, 20, P.W1);
  s.rect(2, 1, 1, 20, P.W1);
  s.rect(8, 1, 1, 20, P.W2);
  for (let y = 3; y < 21; y += 4) s.rect(3, y, 4, 1, P.W1);
  s.outline();
  return s;
}

export const WRENCH_KEYS = { a: P.ST0, b: P.ST1, c: P.ST2 };
export const WRENCH = pad([
  'bb.......',
  '.baaaaaab',
  '.bcccccc.',
  'bb.......',
]);

/** The shower: a tiled stall with its pipe and head; leaking (drips and a puddle) until it is fixed. */
export function makeShower(leaking) {
  const w = 38;
  const h = 40;
  const s = spr(w, h);
  for (let y = 8; y < 33; y++) {
    for (let x = 1; x < w - 1; x++) s.set(x, y, (x - 1) % 6 === 0 || (y - 8) % 5 === 0 ? P.P1 : P.P0);
  }
  s.rect(1, 8, w - 2, 1, P.P2);
  s.rect(w - 3, 8, 2, 25, P.P2);
  s.rect(1, 33, w - 2, 5, P.ST1);
  s.rect(1, 33, w - 2, 1, P.ST0);
  s.rect(17, 36, 4, 1, P.ST2);
  s.rect(18, 1, 2, 30, P.ST1);
  s.rect(18, 1, 1, 30, P.ST0);
  s.rect(19, 1, 6, 2, P.ST2);
  s.rect(23, 3, 4, 2, P.ST1);
  s.rect(23, 5, 4, 1, P.ST2);
  s.rect(15, 22, 6, 2, P.ST2);
  s.outline();
  if (leaking) {
    for (const [x, y] of [[24, 8], [26, 12], [24, 17], [25, 23], [26, 28]]) {
      s.set(x, y, P.TAP_WATER);
      s.set(x, y + 1, P.TAP_WATER_LIGHT);
    }
    s.rect(20, 33, 10, 1, P.TAP_WATER);
    s.rect(22, 34, 7, 1, P.TAP_WATER_LIGHT);
  }
  return s;
}

/** The little shower sign on its stick (three short lines of writing). */
export function makeDemure() {
  const s = spr(16, 14);
  s.rect(7, 8, 2, 5, P.W1);
  s.rect(1, 1, 14, 8, P.P0);
  s.rect(1, 8, 14, 1, P.P2);
  s.rect(3, 3, 7, 1, P.CHAR_D_LC);
  s.rect(3, 5, 10, 1, P.P2);
  s.rect(3, 7, 5, 1, P.P2);
  s.set(12, 3, P.OL_PINK);
  s.outline();
  return s;
}

// ---- 3 the upper pitches

/** Emma's folding chair: black fabric on a grey frame. */
export const CHAIR = pad([
  '.XxxxxX.',
  '.xxxxxx.',
  '.xxXXxx.',
  'VVVVVVVV',
  '.XxxxxX.',
  'V.V..V.V',
  'V..VV..V',
  'V......V',
]);

/** Emma's tent packed in its bag (carried), pitched, or half sunk in the sea. */
export function makeTentFrames(colours) {
  const [c1, c2, c3] = colours;
  const bag = spr(18, 10);
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 18; x++) {
      if (!inEllipse(x, y, 9, 5, 8, 4)) continue;
      bag.set(x, y, y < 3 ? c2 : y > 6 ? c3 : c1);
    }
  }
  for (const x of [5, 12]) bag.rect(x, 1, 1, 8, P.T4);
  bag.rect(2, 4, 1, 2, P.GUY_LINE);
  bag.outline();
  const up = makeTent(colours);
  const sea = spr(up.w, up.h);
  const cut = 18;
  for (let y = 0; y < cut; y++) for (let x = 0; x < up.w; x++) if (up.px[y * up.w + x]) sea.px[(y + 6) * up.w + x] = up.px[y * up.w + x];
  for (let x = 0; x < up.w; x++) {
    const y = up.h - 3 + (x % 5 === 0 ? -1 : 0);
    if (sea.has(x, y - 1) || x % 3 === 0) sea.set(x, y, P.TAP_WATER_LIGHT);
  }
  return [bag, up, sea];
}

// ---- 6 the oleander path, 5 the bar, the cove

/**
 * The bar: a reed roof and a plank front; shut (day 1 until day 3's stools) with its hatch shuttered, or open with the
 * shutter propped up and bottles on the shelf. Its stools and its menu board are things of their own (day 3: playtest 2
 * found them drawn here before the job that brings them).
 */
export function makeBar(open = false) {
  const w = 100;
  const h = 50;
  const s = spr(w, h);
  for (let y = 1; y < 16; y++) {
    const inset = Math.max(0, 4 - y);
    for (let x = 1 + inset; x < w - 1 - inset; x++) {
      const c = y === 15 ? P.SSH : (x + (y >> 1)) % 4 === 0 ? P.S3 : y % 5 === 0 ? P.S2 : hsh(x, y, 19) < 0.2 ? P.S0 : P.S1;
      s.set(x, y, c);
    }
  }
  for (let x = 2; x < w - 2; x += 3) s.set(x, 16, (x >> 1) % 2 ? P.S3 : P.SSH);
  for (let y = 16; y < h - 6; y++) for (let x = 4; x < w - 4; x++) s.set(x, y, x % 6 === 0 ? P.W2 : x % 6 === 1 ? P.W0 : P.W1);
  s.rect(4, 16, w - 8, 2, P.W2);
  if (open) {
    // the hatch open: the dark inside with a shelf of bottles, the shutter propped up above it as a little awning
    s.rect(14, 20, 50, 15, P.INTERIOR);
    s.rect(15, 26, 48, 1, P.W1);
    for (let x = 17; x < 62; x += 4) {
      const c = [P.CHAR_G, P.GOLD, P.T1, P.CHAR_D][(x >> 2) % 4];
      s.rect(x, 22, 2, 4, c);
      s.set(x, 21, c);
    }
    s.rect(12, 17, 54, 3, P.W2);
    s.rect(12, 17, 54, 1, P.W0);
  } else {
    s.rect(14, 20, 50, 15, P.W2);
    for (let y = 21; y < 34; y += 2) s.rect(15, y, 48, 1, P.W1);
  }
  s.rect(10, 35, 58, 2, P.W0);
  s.rect(10, 37, 58, 1, P.W2);
  s.rect(4, h - 6, w - 8, 1, P.W2);
  s.outline();
  return s;
}

/** The bar's parasol, furled while the bar is shut: striped cloth round the pole on a stone foot. */
export function makeUmbrella() {
  const s = spr(10, 28);
  s.rect(4, 1, 2, 24, P.W1);
  s.rect(5, 1, 1, 24, P.W2);
  for (let y = 3; y < 17; y++) {
    const half = y < 6 ? 1 : y < 13 ? 2 : 1;
    for (let x = 5 - half; x < 5 + half; x++) s.set(x, y, ((y >> 1) + (x >= 5 ? 1 : 0)) % 2 ? P.P0 : P.CHAR_D_LC);
  }
  s.rect(2, 24, 6, 3, P.ST1);
  s.rect(2, 24, 6, 1, P.ST0);
  s.outline();
  return s;
}

/** The rowing boat pulled up on the sand: wooden hull with a blue stripe, a seat plank and the oars. */
export function makeBoat() {
  const w = 34;
  const h = 15;
  const s = spr(w, h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (!inEllipse(x, y, 17, 7, 16, 6.5)) continue;
      let c = P.W1;
      if (inEllipse(x, y, 17, 6, 13.5, 4)) c = y < 6 ? P.W2 : P.INTERIOR;
      else if (y >= 9) c = y === 10 ? P.CHAR_D_LC : y > 11 ? P.W2 : P.W1;
      else if (y <= 3) c = P.W0;
      s.set(x, y, c);
    }
  }
  s.rect(15, 3, 3, 7, P.W0);
  for (let i = 0; i < 12; i++) s.set(6 + i, 5 + (i >> 2), P.CHAR_K_LC);
  s.outline();
  return s;
}

/** The day's hidden flower: a little light-blue tulip. */
export const TULIP = pad([
  'D.l.D',
  'DlDDd',
  'DDDDd',
  '.DDd.',
  '..G..',
  'G.G..',
  '.GG..',
  '..G..',
]);

// ---- the day 1 layer: the pitches' markers and the cyclist's pitch once he is checked in

/** A pitch's corner pegs and its numbered post; with the cyclist's mustard tent and his bike when taken. */
export function makePitch(w, h, n, taken) {
  const s = spr(w, h);
  for (const [x, y] of [[1, 1], [w - 3, 1], [1, h - 3], [w - 3, h - 3]]) {
    s.rect(x, y, 2, 2, P.PEG);
    s.set(x, y, P.GUY_LINE);
  }
  if (n) {
    s.rect(3, 4, 7, 7, P.W1);
    s.rect(3, 4, 7, 1, P.W0);
    s.rect(6, 11, 1, 4, P.W2);
    const g = n === 1 ? ['.#', '##', '.#', '.#', '.#'] : ['##.', '..#', '.#.', '#..', '###'];
    g.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') s.set(5 + x, 5 + y, P.P0); });
  }
  if (taken) {
    const t = makeTent(TENT_COLOURS.mustard);
    s.blit(t, Math.floor((w - t.w) / 2) - 2, h - t.h - 3);
    const bx = w - 9;
    const by = h - 7;
    for (const cx of [bx, bx + 6]) {
      for (let a = 0; a < 12; a++) s.set(cx + Math.round(2 * Math.cos(a / 12 * Math.PI * 2)), by + Math.round(2 * Math.sin(a / 12 * Math.PI * 2)), P.WIRE);
    }
    s.rect(bx, by - 2, 6, 1, P.CHAR_B);
    s.set(bx + 4, by - 3, P.CHAR_B);
    s.set(bx + 5, by - 4, P.WIRE);
  }
  s.outline();
  return s;
}

export { grid };
