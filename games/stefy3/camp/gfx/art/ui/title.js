/** title.js - the title screen's art: night sky, twinkling stars, the moon (screen-anchored at the sample's 300,13), the camp
 * on the hill under string lights, and the heart; all fillRect, so it draws before any scene sets a canvas factory */
import { PALETTE } from '../../palette.js';
import { UI_KEYS, HEART } from './icons.js';
import { hex } from './frames.js';

const P = PALETTE;
const W = 320;
const H = 180;

/** Sky bands top to bottom: [first row, colour]; a 2-row checker dithers each boundary. */
const SKY = [[0, P.UI_PANEL], [56, P.CHAR_X_LC], [104, P.CHAR_X]];

function hsh(x, y, seed = 0) {
  let n = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const STARS = [];
for (let i = 0; i < 70; i++) {
  const x = Math.floor(hsh(i, 1, 7) * W);
  const y = Math.floor(hsh(i, 2, 7) * 100);
  if (Math.abs(x - 160) < 110 && y > 26 && y < 72) continue;
  STARS.push({ x, y, big: hsh(i, 3, 7) > 0.85, ph: hsh(i, 4, 7) * 6.28 });
}

/** A grid painted with fillRect through UI_KEYS ('.' is transparent). */
export function paintGrid(ctx, grid, x, y) {
  grid.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '.') continue;
      ctx.fillStyle = hex(UI_KEYS[row[c]]);
      ctx.fillRect(x + c, y + r, 1, 1);
    }
  });
}

/** The sample's draw_moon: a disc of radius 6 at (300, 13) with two craters. */
export function drawMoon(ctx, cx = 300, cy = 13, r = 6) {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue;
      const crater = (x - (cx - 2)) ** 2 + (y - (cy - 2)) ** 2 <= 2 || (x - (cx + 2)) ** 2 + (y - (cy + 3)) ** 2 <= 1;
      ctx.fillStyle = hex(crater ? P.MOON_CRATER : P.MOON);
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function sky(ctx) {
  for (let b = 0; b < SKY.length; b++) {
    const [y0, col] = SKY[b];
    const y1 = b + 1 < SKY.length ? SKY[b + 1][0] : H;
    ctx.fillStyle = hex(col);
    ctx.fillRect(0, y0, W, y1 - y0);
    if (!b) continue;
    ctx.fillStyle = hex(SKY[b - 1][1]);
    for (let y = y0; y < y0 + 2; y++) for (let x = (y & 1); x < W; x += 2) ctx.fillRect(x, y, 1, 1);
  }
}

function stars(ctx, t) {
  for (const s of STARS) {
    const tw = Math.sin(t * 2 + s.ph);
    if (tw < -0.7) continue;
    ctx.fillStyle = hex(tw > 0.6 ? P.BULB : P.MOON_LIGHT);
    ctx.fillRect(s.x, s.y, 1, 1);
    if (s.big && tw > 0.3) {
      ctx.fillRect(s.x - 1, s.y, 3, 1);
      ctx.fillRect(s.x, s.y - 1, 1, 3);
    }
  }
}

/** The hill's top edge at x (two layers). */
const backHill = (x) => 128 + Math.round(Math.sin(x / 41) * 5 + Math.sin(x / 17 + 1) * 2);
const frontHill = (x) => 146 + Math.round(Math.sin(x / 29 + 2) * 4);

function pine(ctx, x, base, h) {
  ctx.fillStyle = hex(P.G4);
  for (let i = 0; i < h; i++) {
    const half = Math.floor(((i % 6) + i / 2) / 2);
    ctx.fillRect(x - half, base - h + i, 2 * half + 1, 1);
  }
  ctx.fillStyle = hex(P.OUTLINE);
  ctx.fillRect(x, base - h - 1, 1, 1);
}

function camp(ctx, t) {
  for (let x = 0; x < W; x++) {
    ctx.fillStyle = hex(P.G4);
    ctx.fillRect(x, backHill(x), 1, H - backHill(x));
  }
  pine(ctx, 40, backHill(40) + 2, 26);
  pine(ctx, 58, backHill(58) + 2, 18);
  pine(ctx, 272, backHill(272) + 2, 22);
  // the tent on the hill, lit from inside
  const tx = 214;
  const ty = backHill(tx) + 1;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = hex(P.T3);
    ctx.fillRect(tx - i, ty - 12 + i, 2 * i + 1, 1);
    ctx.fillStyle = hex(P.T1);
    ctx.fillRect(tx - i, ty - 12 + i, i + 1, 1);
  }
  ctx.fillStyle = hex(Math.sin(t * 3) > -0.8 ? P.LAMP : P.GLOW);
  for (let i = 0; i < 6; i++) ctx.fillRect(tx - Math.floor(i / 2), ty - 6 + i, Math.floor(i / 2) * 2 + 1, 1);
  // string lights from the pine to the tent
  const a = [58, backHill(58) - 12];
  const b = [tx, ty - 12];
  for (let k = 0; k <= 200; k++) {
    const u = k / 200;
    const x = Math.round(a[0] + (b[0] - a[0]) * u);
    const y = Math.round(a[1] + (b[1] - a[1]) * u + 14 * 4 * u * (1 - u));
    ctx.fillStyle = hex(P.WIRE);
    ctx.fillRect(x, y, 1, 1);
    if (k % 20 === 10) {
      ctx.fillStyle = hex(Math.sin(t * 2 + k) > -0.5 ? P.BULB : P.LAMP);
      ctx.fillRect(x, y + 1, 1, 2);
    }
  }
  for (let x = 0; x < W; x++) {
    ctx.fillStyle = hex(P.UI_PANEL);
    ctx.fillRect(x, frontHill(x), 1, H - frontHill(x));
  }
}

/** The whole title background at time t (the scene draws its text and menu on top). */
export function drawTitle(ctx, t = 0) {
  sky(ctx);
  stars(ctx, t);
  drawMoon(ctx);
  camp(ctx, t);
  paintGrid(ctx, HEART[Math.floor(t * 1.5) % 2], 157, 22);
}
