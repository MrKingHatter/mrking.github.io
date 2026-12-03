/** dream1.js - 'scene:dream1': day 1's noon nap, her dino doodle cycling across a notebook page with a tent on the rack */
// A hint at the afternoon: a guest arrives by bike, a tent comes with them. Painted by code at 320 x 180 like the sample.
import { PALETTE as P } from '../../palette.js';
import { canvas, px, rect, ellipse, ring, line, blit, stamp, outlined, hsh } from './paint.js';

export const W = 320;
export const H = 180;
const ROAD_Y = 150;

const Z_BIG = ['LLLLL', '...L.', '..L..', '.L...', 'LLLLL'];
const Z_SMALL = ['LLL', '.L.', 'LLL'];

/** The page: ruled paper, a pink margin, a doodled sun, clouds, hills, the road and the sleepy Zzz. */
function page() {
  const s = canvas(W, H);
  rect(s, 0, 0, W, H, P.SHEET_BG);
  for (let y = 14; y < H; y += 14) for (let x = 0; x < W; x++) if (hsh(x, y, 3) > 0.08) px(s, x, y, P.SHEET_FLOOR);
  for (let y = 0; y < H; y++) px(s, 22, y, P.OL_LIGHT);
  // the sun: a gold disc with a warm side, rays as doodled strokes
  const sun = canvas(40, 40);
  ellipse(sun, 20, 20, 9, 9, (nx, ny) => (nx + ny > 0.6 ? P.GOLD_D : P.GOLD));
  outlined(sun);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    line(sun, 20 + Math.cos(a) * 12, 20 + Math.sin(a) * 12, 20 + Math.cos(a) * 16, 20 + Math.sin(a) * 16, P.GOLD_D);
  }
  blit(s, sun, 34, 8);
  // clouds
  for (const [cx, cy, k] of [[150, 30, 1], [236, 44, 0.8]]) {
    const c = canvas(60, 26);
    ellipse(c, 30, 15, 18 * k + 6, 7, (nx, ny) => (ny > 0.4 ? P.P1 : P.ICON_BG));
    ellipse(c, 22, 11, 9 * k + 2, 7, (nx, ny) => (ny > 0.5 ? P.P1 : P.ICON_BG));
    ellipse(c, 36, 9, 8 * k + 2, 6, (nx, ny) => (ny > 0.6 ? P.P1 : P.ICON_BG));
    outlined(c);
    blit(s, c, cx - 30, cy - 13);
  }
  // hills and the sea far right
  const hills = canvas(W, 60);
  ellipse(hills, 70, 60, 110, 34, (nx, ny, x, y) => (nx > 0.35 && ny > -0.8 ? P.G2 : hsh(x, y, 9) > 0.97 ? P.OL_PINK : P.G1));
  ellipse(hills, 210, 62, 80, 22, (nx, ny, x, y) => (nx > 0.3 ? P.G2 : hsh(x, y, 11) > 0.97 ? P.CHAR_Y_LC : P.G1));
  rect(hills, 268, 44, 52, 16, P.CHAR_D);
  for (let x = 270; x < W; x += 6) line(hills, x, 47 + (x % 12 ? 0 : 4), x + 2, 47 + (x % 12 ? 0 : 4), P.CHAR_L_LC);
  rect(hills, 0, 52, W, 8, P.S1);
  outlined(hills);
  blit(s, hills, 0, ROAD_Y - 52);
  for (let x = 0; x < W; x++) if (hsh(x, 7, 5) > 0.7) px(s, x, ROAD_Y + 4 + Math.floor(hsh(x, 8, 5) * 3), P.S2);
  // a little pitched tent on the far hill: where the bike is going
  const tent = canvas(26, 18);
  ellipse(tent, 13, 16, 11, 14, (nx, ny) => (ny > 0.05 ? null : nx > 0.4 ? P.T3 : nx < -0.3 ? P.T2 : P.T1));
  ellipse(tent, 13, 16, 3.5, 8, (nx, ny) => (ny > 0.05 ? null : P.T4));
  outlined(tent);
  blit(s, tent, 236, ROAD_Y - 44);
  // Zzz, top right
  stamp(s, Z_BIG, 292, 10, 'dream1.Z', null);
  stamp(s, Z_SMALL, 284, 20, 'dream1.z', null);
  stamp(s, Z_SMALL, 278, 27, 'dream1.z', null);
  return s;
}

/** The rider (frame k of 2): the dino doodle on a blue bike, a rolled tent on the rack, wheels and pedals turning. */
function rider(k) {
  const s = canvas(64, 52);
  const bob = k;
  const wy = 41;
  // wheels: a dark rim, a grey tyre inside, spokes that turn
  for (const wx of [14, 48]) {
    ring(s, wx, wy, 9, 9, P.OUTLINE);
    ring(s, wx, wy, 8, 8, P.CHAR_X);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + k * (Math.PI / 4);
      line(s, wx - Math.cos(a) * 7, wy - Math.sin(a) * 7, wx + Math.cos(a) * 7, wy + Math.sin(a) * 7, P.CHAR_V);
    }
    px(s, wx, wy, P.CHAR_X_LC);
  }
  // the frame
  line(s, 14, wy, 28, wy - 1, P.CHAR_B);
  line(s, 28, wy - 1, 42, 27, P.CHAR_B);
  line(s, 14, wy, 24, 28, P.CHAR_B);
  line(s, 24, 28, 42, 27, P.CHAR_B_LC);
  line(s, 42, 27, 48, wy, P.CHAR_B);
  line(s, 42, 27, 43, 22, P.CHAR_X_LC);
  line(s, 40, 21, 46, 21, P.CHAR_X_LC);
  line(s, 22, 27, 26, 27, P.CHAR_X_LC);
  // the rack and the rolled tent on it
  line(s, 8, 29, 22, 29, P.CHAR_X);
  ellipse(s, 13, 26 - bob, 6, 3, (nx, ny, x) => (x % 3 === 0 ? P.T3 : ny < -0.2 ? P.T2 : P.T1));
  // the pedals turn
  const pa = k * Math.PI;
  const pdx = Math.round(Math.cos(pa) * 3);
  const pdy = Math.round(Math.sin(pa) * 3);
  line(s, 28 - pdx, wy - 1 - pdy, 28 + pdx, wy - 1 + pdy, P.OUTLINE);
  // the dino: body, belly, tail, neck and head; drawn on its own layer and outlined like the sample's objects
  const d = canvas(64, 52);
  const by = 21 + bob;
  ellipse(d, 25, by, 9, 6.5, (nx, ny) => (ny > 0.35 ? P.G2 : P.G1));
  ellipse(d, 27, by + 2, 5, 3.5, (nx, ny) => (ny > 0.2 ? P.CHAR_Y : P.CHAR_Y_LC));
  for (let i = 0; i < 12; i++) {
    const tx = 16 - i;
    const half = Math.max(0, Math.round(3 - i / 4));
    for (let dy = -half; dy <= half; dy++) px(d, tx, by + 1 + Math.floor(i / 3) + dy, dy > 0 ? P.G2 : P.G1);
  }
  for (let i = 0; i < 9; i++) {
    const nx = 31 + i * 0.6;
    const ny = by - 3 - i;
    for (let dx = -2; dx <= 2; dx++) px(d, nx + dx, ny, dx > 1 ? P.G2 : P.G1);
  }
  ellipse(d, 39, 8 + bob, 6, 4.5, (nx, ny) => (ny > 0.45 ? P.G2 : P.G1));
  ellipse(d, 44, 9 + bob, 3, 2.5, (nx, ny) => (ny > 0.3 ? P.G2 : P.G1));
  // the leg down to the pedal, the arm to the handlebar
  line(d, 27, by + 5, 28 + pdx, wy - 2 + pdy, P.G2);
  line(d, 28, by + 5, 29 + pdx, wy - 2 + pdy, P.G2);
  line(d, 33, by - 4, 41, 21, P.G1);
  line(d, 33, by - 3, 41, 22, P.G2);
  // back spikes, pink
  for (const [sx, sy] of [[18, by - 6], [22, by - 8], [26, by - 8], [30, by - 7], [34, by - 11]]) {
    px(d, sx, sy, P.OL_PINK);
    px(d, sx + 1, sy, P.OL_DARK);
    px(d, sx, sy - 1, P.OL_LIGHT);
  }
  outlined(d);
  // the face: an eye with a white glint, a smile, a pink cheek
  px(d, 40, 6 + bob, P.OUTLINE);
  px(d, 41, 6 + bob, P.OUTLINE);
  px(d, 40, 5 + bob, P.CHAR_N_LC);
  px(d, 40, 9 + bob, P.OL_PINK);
  line(d, 43, 10 + bob, 46, 10 + bob, P.OUTLINE);
  blit(s, d, 0, 0);
  // the rack's tent strap over the dino's layer
  px(s, 13, 24 - bob, P.CHAR_E);
  px(s, 13, 25 - bob, P.CHAR_E);
  return s;
}

export const PAGE = page();
export const RIDERS = [rider(0), rider(1)];
export const RIDER_Y = ROAD_Y + 3 - 51;

/** The page with the rider at x (a still frame). */
export function composite(k, x = 128) {
  const s = canvas(W, H);
  blit(s, PAGE, 0, 0);
  blit(s, RIDERS[k], x, RIDER_Y);
  return s;
}

/** Where the rider is at time t: he crosses the page left to right every 16 s. */
export function riderAt(t) {
  return { x: Math.round(((t * 24) % (W + 80)) - 70), k: Math.floor(t * 6) % 2 };
}
