/** ports.js - the signed sample's procedural places ported 1:1 (make_pine, make_tent, make_hedge, make_tap, make_pole) and the game's reception */
import { prune } from '../../sprites.js';
import { P, hsh, spr, font3, font3Width } from './kit.js';

/** make_pine: the flat Mediterranean stone pine (62 x 72, trunk at x 31); extra(s) draws on the trunk layer first. */
export function makePine(extra = null) {
  const w = 62;
  const h = 72;
  const clumps = [[31, 20, 28, 10], [15, 14, 12, 8], [28, 10, 14, 8], [46, 13, 13, 8],
    [20, 21, 11, 6], [42, 22, 12, 6], [35, 7, 9, 5], [8, 19, 7, 5], [55, 18, 6, 5]];
  for (let i = 0; i < 14; i++) {
    const ang = Math.PI * (0.95 + 1.1 * i / 13);
    clumps.push([31 + 27 * Math.cos(ang), 17 + 11 * Math.sin(ang), 3.4, 2.8]);
  }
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
        const shade = 0.55 * nz - 0.35 * nx - 0.55 * ny + (hsh(x >> 1, y, 7) - 0.5) * 0.5;
        col[i] = ny > 0.45 || shade < 0.05 ? P.G4 : shade < 0.5 ? P.G3 : shade < 0.9 ? P.G2 : P.G1;
      }
    }
  }
  const m = prune(Uint8Array.from(zbuf, (z) => (z >= 0 ? 1 : 0)), w, h);
  const s = spr(w, h);
  for (let y = 22; y < h - 1; y++) {
    const t = (y - 22) / (h - 23);
    const cx = 31 + Math.round(2.0 * Math.sin(t * 2.6 + 0.4));
    for (let dx = -2; dx < 2; dx++) {
      let c = dx === 1 ? P.W2 : dx === -2 ? P.W0 : P.W1;
      if (hsh(dx, y, 3) < 0.18) c = P.W2;
      s.set(cx + dx, y, c);
    }
    if (y === h - 2) {
      s.set(cx - 3, y, P.W1);
      s.set(cx + 2, y, P.W2);
    }
  }
  for (let i = 0; i < 6; i++) {
    s.set(31 - 2 - i, 26 - (i >> 1), P.W2);
    s.set(31 + 1 + i, 26 - (i >> 1), P.W2);
  }
  if (extra) extra(s);
  for (let i = 0; i < w * h; i++) if (m[i]) s.set(i % w, Math.floor(i / w), col[i]);
  s.outline();
  return s;
}

/** The tent colours: c1 the body, c2 the lit side, c3 the shade (the sample's terracotta and mustard, and teal). */
export const TENT_COLOURS = {
  terracotta: [P.T1, P.T2, P.T3],
  mustard: [P.TENT2_1, P.TENT2_2, P.TENT2_3],
  teal: [P.CHAR_P_LC, P.PLUSH_TEAL, P.CHAR_P],
};

/** make_tent: the dome tent (40 x 27) with pole sleeves, the door and the vent flap. */
export function makeTent([c1, c2, c3] = TENT_COLOURS.terracotta) {
  const w = 40;
  const h = 27;
  const s = spr(w, h);
  const by = 24;
  const cx = 20;
  const rx = 18.5;
  const ry = 21;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - by) / ry;
      if (!(ny <= 0.05 && nx * nx + ny * ny <= 1)) continue;
      let c = nx < -0.25 ? c2 : nx > 0.5 ? c3 : c1;
      const k = Math.sqrt(Math.max(0, 1 - ny * ny));
      if (Math.abs(Math.abs(nx) - 0.62 * k) < 0.6 / rx) c = nx < 0.5 ? c3 : P.T4;
      if ((nx / 0.34) ** 2 + ((ny - 0.05) / 0.72) ** 2 <= 1) {
        c = nx < 0.06 ? P.T4 : c3;
        if (Math.abs(nx - 0.06) < 0.6 / rx) c = c2;
      }
      if (y >= by) c = c !== P.T4 ? c3 : P.T4;
      s.set(x, y, c);
    }
  }
  for (let x = 16; x < 24; x++) s.set(x, 5, c2);
  s.outline();
  return s;
}

/** make_hedge: the oleander hedge, w wide and 26 high, its tops and flower clusters from hsh(seed). */
export function makeHedge(w, seed) {
  const h = 26;
  const tops = [];
  for (let x = 2; x < w - 2;) {
    tops.push([x, 9 + hsh(x, 2, seed) * 3, 5 + hsh(x, 1, seed) * 3]);
    x += 6 + Math.floor(hsh(x, 3, seed) * 4);
  }
  let m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let on = y >= 13 && y <= h - 2 && x >= 1 && x <= w - 2;
      for (const [cx, cy, r] of tops) if ((x + 0.5 - cx) ** 2 + ((y + 0.5 - cy) * 1.15) ** 2 <= r * r) on = true;
      m[y * w + x] = on ? 1 : 0;
    }
  }
  m = prune(m, w, h);
  const s = spr(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!m[y * w + x]) continue;
      let best = tops[0];
      for (const t of tops) if ((x - t[0]) ** 2 + (y - t[1]) ** 2 < (x - best[0]) ** 2 + (y - best[1]) ** 2) best = t;
      const nx = (x + 0.5 - best[0]) / best[2];
      const ny = (y + 0.5 - best[1]) / best[2];
      const v = -0.5 * nx - 0.7 * ny + (hsh(x, y, seed) - 0.5) * 0.5 - (y - 12) * 0.08;
      s.set(x, y, v > 0.75 ? P.G1 : v > 0.05 ? P.G2 : v > -0.9 ? P.G3 : P.G4);
    }
  }
  for (const [cx, cy, r] of tops) {
    for (let k = 0; k < 3; k++) {
      const fx = Math.floor(cx + (hsh(Math.floor(cx), k, seed + 5) - 0.5) * r * 1.6);
      const fy = Math.floor(cy - r * 0.4 + hsh(Math.floor(cx), k, seed + 9) * (r + 4));
      if (fx >= 1 && fx < w - 2 && fy >= 1 && fy < h - 4 && m[fy * w + fx] && m[(fy + 1) * w + fx + 1]) {
        s.set(fx, fy, P.OL_PINK);
        s.set(fx + 1, fy, P.OL_LIGHT);
        s.set(fx, fy + 1, P.OL_DARK);
        s.set(fx + 1, fy + 1, P.OL_PINK);
      }
    }
  }
  s.outline();
  return s;
}

/** make_tap: the stone tap post with its spout and the little water tray. */
export function makeTap() {
  const s = spr(9, 14);
  s.rect(3, 2, 2, 11, P.ST1);
  s.rect(3, 2, 1, 11, P.ST0);
  s.rect(4, 3, 3, 1, P.ST2);
  s.set(6, 4, P.ST2);
  s.rect(1, 11, 7, 2, P.TAP_WATER);
  s.rect(2, 11, 5, 1, P.TAP_WATER_LIGHT);
  s.outline();
  return s;
}

/** make_pole: the wooden light pole, h px high (the sample's is 46). */
export function makePole(h = 46) {
  const s = spr(4, h);
  s.rect(1, 1, 2, h - 2, P.W1);
  s.rect(2, 1, 1, h - 2, P.W2);
  s.outline();
  return s;
}

const PLUSHIES = [P.PLUSH_PINK, P.PLUSH_TEAL, P.CHAR_L, P.PLUSH_YELLOW];

/**
 * make_reception at the camp's size: the terracotta roof seen from above with the RECEPTION board, the low front wall,
 * the counter window (plushies on the shelf, the key rack) and its desk, the door with the lamp and the step. The bell,
 * Duckie, Peach and the guest book are objects of their own on the desk top (row DESK_TOP).
 */
export const RECEPTION = { x: 562, y: 12, w: 200, h: 87, deskTop: 73, lamp: [184, 61] };

export function makeReception() {
  const { w, h } = RECEPTION;
  const s = spr(w, h);
  const roofH = 57;
  for (let y = 0; y < roofH; y++) {
    const inset = Math.max(0, 6 - y);
    for (let x = inset + 1; x < w - inset - 1; x++) {
      const band = y >> 2;
      const ty = y % 4;
      const off = band % 2 ? 3 : 0;
      let c = ty === 3 ? P.T3 : ty === 0 ? P.T2 : P.T1;
      if ((x + off) % 6 === 0 && ty !== 0) c = P.T3;
      s.set(x, y, c);
    }
  }
  s.rect(7, 6, w - 14, 1, P.T4);
  s.rect(6, 7, w - 12, 1, P.T2);
  s.rect(1, roofH, w - 2, 1, P.T4);
  // the RECEPTION board on the roof's front edge
  const tw = font3Width('RECEPTION');
  const bw = tw + 10;
  const bx = Math.floor((w - bw) / 2) - 10;
  s.rect(bx, 44, bw, 9, P.W1);
  s.rect(bx, 44, bw, 1, P.W0);
  s.rect(bx, 52, bw, 1, P.W2);
  font3(s, 'RECEPTION', bx + 5, 46, P.P0, undefined, { x: bx, y: 45, w: bw, h: 7 });
  // the front wall
  const wy = roofH + 1;
  s.rect(4, wy, w - 8, h - wy - 3, P.P0);
  for (let y = wy; y < h - 3; y++) for (let x = 4; x < w - 4; x++) if (hsh(x, y, 11) < 0.05) s.set(x, y, P.P1);
  s.rect(4, wy, w - 8, 2, P.P2);
  s.rect(4, h - 6, w - 8, 3, P.P1);
  s.rect(4, wy, 2, h - wy - 3, P.W1);
  s.rect(w - 6, wy, 2, h - wy - 3, P.W2);
  // the counter window and the desk
  s.rect(24, wy + 2, 148, 14, P.W2);
  s.rect(25, wy + 3, 146, 12, P.INTERIOR);
  s.rect(26, wy + 7, 60, 1, P.W1);
  PLUSHIES.forEach((c, i) => s.rect(31 + i * 6, wy + 5, 3, 2, c));
  // the key rack: keys on a rail with coloured tags (blind seg 1: eight gold dots in a row read as the string lights)
  s.rect(134, wy + 5, 24, 1, P.W1);
  for (let i = 0; i < 4; i++) {
    const kx = 136 + i * 6;
    s.set(kx, wy + 6, P.GOLD);
    s.set(kx, wy + 7, P.GOLD_D);
    s.rect(kx, wy + 8, 2, 2, PLUSHIES[i % PLUSHIES.length]);
  }
  const dt = RECEPTION.deskTop;
  s.rect(22, dt, 152, 2, P.W0);
  s.rect(22, dt + 2, 152, 6, P.W1);
  for (let x = 25; x < 174; x += 7) s.rect(x, dt + 2, 1, 6, P.W2);
  s.rect(22, dt + 7, 152, 1, P.W2);
  // the door and its lamp
  s.rect(177, wy + 3, 14, h - wy - 6, P.W2);
  s.rect(178, wy + 4, 12, h - wy - 7, P.W1);
  s.rect(184, wy + 4, 1, h - wy - 7, P.W2);
  s.set(181, wy + 14, P.GOLD);
  const [lx, ly] = RECEPTION.lamp;
  s.rect(lx - 1, ly - 2, 3, 2, P.WIRE);
  s.set(lx, ly, P.LAMP);
  // the step
  s.rect(174, h - 4, 20, 3, P.ST0);
  s.rect(174, h - 2, 20, 1, P.ST1);
  s.outline();
  return s;
}
