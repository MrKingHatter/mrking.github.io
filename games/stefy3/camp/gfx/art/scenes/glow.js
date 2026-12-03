/** glow.js - 'scene:glow': the sit spot's soft glow (also the porch's at dusk), a chase of warm dots and rising sparkles */
import { PALETTE as P } from '../../palette.js';
import { hsh } from './paint.js';

const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const BULB = hex(P.BULB);
const GLOW = hex(P.GLOW);
const LAMP = hex(P.LAMP);

/** The rounded rim around a box, as pixel points in order (clockwise from the top left). */
function rim(x, y, w, h) {
  const pts = [];
  for (let i = 1; i < w - 1; i++) pts.push([x + i, y]);
  for (let i = 1; i < h - 1; i++) pts.push([x + w - 1, y + i]);
  for (let i = w - 2; i > 0; i--) pts.push([x + i, y + h - 1]);
  for (let i = h - 2; i > 0; i--) pts.push([x, y + i]);
  return pts;
}

/** A four-point sparkle: a bulb-white centre, warm arms while it is at its brightest. */
function sparkle(ctx, x, y, big) {
  ctx.fillStyle = BULB;
  ctx.fillRect(x, y, 1, 1);
  if (!big) return;
  ctx.fillStyle = GLOW;
  ctx.fillRect(x - 1, y, 1, 1);
  ctx.fillRect(x + 1, y, 1, 1);
  ctx.fillRect(x, y - 1, 1, 1);
  ctx.fillRect(x, y + 1, 1, 1);
}

/** Draws the glow round a screen box at time t (seconds). */
export function drawGlow(ctx, b, t) {
  const x = Math.round(b.x) - 3;
  const y = Math.round(b.y) - 3;
  const w = b.w + 6;
  const h = b.h + 6;
  const step = Math.floor(t * 10);
  const pts = rim(x, y, w, h);
  pts.forEach(([px, py], i) => {
    const ph = (i + step) % 6;
    if (ph > 2) return;
    ctx.fillStyle = ph === 0 ? BULB : ph === 1 ? GLOW : LAMP;
    ctx.fillRect(px, py, 1, 1);
  });
  for (let j = 0; j < 3; j++) {
    const u = t * 0.8 + j / 3;
    const a = u % 1;
    const sx = x + 2 + Math.floor(hsh(j, Math.floor(u), 7) * (w - 4));
    const sy = y - Math.floor(a * 10);
    sparkle(ctx, sx, sy, a > 0.25 && a < 0.7);
  }
}
