/** paint.js - a tiny pixel painter for the scene pieces: palette colours only, shapes by code like the signed sample */
import { makeSprite, pixelOf, addOutline, decodeGrid, OUTLINE } from '../../sprites.js';
import { CHAR_PAL, PALETTE as P } from '../../palette.js';

/** The scene key map: CHAR_PAL plus digits and signs for the palette colours the scenes use. */
export const SCENE_KEYS = Object.freeze({
  ...CHAR_PAL,
  1: P.BULB, 2: P.LAMP, 3: P.WIRE, 4: P.BULB_OFF, 5: P.TAP_WATER, 6: P.TAP_WATER_LIGHT,
  7: P.G1, 8: P.G2, 9: P.G3, 0: P.G4,
  '+': P.P0, '-': P.P1, '=': P.P2, '#': P.OUTLINE, '*': P.GLOW, '~': P.MOON, '^': P.MOON_CRATER,
  '!': P.OL_PINK, '?': P.OL_LIGHT, '$': P.OL_DARK, ':': P.W0, ';': P.W1, '%': P.W2,
  '<': P.S0, '>': P.S1, '/': P.S2, '|': P.S3,
});

/** The sample's hash noise (hsh), exact: a value in [0, 1) for a pixel and a seed. */
export function hsh(x, y, seed = 0) {
  let v = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) >>> 0;
  v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0;
  return ((v ^ (v >>> 16)) & 0xffff) / 65536;
}

/** An empty w x h sprite to paint on. */
export function canvas(w, h) {
  return makeSprite(w, h);
}

/** One pixel of a palette colour (outside the sprite is ignored; null clears it). */
export function px(s, x, y, col) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= s.w || y >= s.h) return;
  s.px[y * s.w + x] = col === null ? 0 : pixelOf(col);
}

/** True when the pixel is painted. */
export function isSet(s, x, y) {
  return x >= 0 && y >= 0 && x < s.w && y < s.h && s.px[y * s.w + x] !== 0;
}

/** A filled rectangle. */
export function rect(s, x, y, w, h, col) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) px(s, xx, yy, col);
}

/** A filled ellipse; col is a colour or fn(nx, ny, x, y) giving one (null skips the pixel). */
export function ellipse(s, cx, cy, rx, ry, col) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const c = typeof col === 'function' ? col(nx, ny, x, y) : col;
      if (c !== null && c !== undefined) px(s, x, y, c);
    }
  }
}

/** An ellipse's one-pixel rim (from angle a0 to a1, radians; the whole rim by default). */
export function ring(s, cx, cy, rx, ry, col, a0 = 0, a1 = Math.PI * 2) {
  const steps = Math.ceil((rx + ry) * 4 * (a1 - a0) / (Math.PI * 2)) + 1;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    px(s, Math.floor(cx + Math.cos(a) * rx), Math.floor(cy + Math.sin(a) * ry), col);
  }
}

/** A one-pixel line (Bresenham). */
export function line(s, x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    px(s, x0, y0, col);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

/** Copies the painted pixels of src onto dst at (x, y). */
export function blit(dst, src, x, y) {
  for (let yy = 0; yy < src.h; yy++) {
    for (let xx = 0; xx < src.w; xx++) {
      const p = src.px[yy * src.w + xx];
      const X = x + xx;
      const Y = y + yy;
      if (p && X >= 0 && Y >= 0 && X < dst.w && Y < dst.h) dst.px[Y * dst.w + X] = p;
    }
  }
}

/** A grid (scene keys) decoded to a sprite; outline as decodeGrid (null for none). */
export function fromGrid(grid, name, outline = OUTLINE) {
  return decodeGrid(grid, { keys: SCENE_KEYS, outline, name });
}

/** Stamps a grid onto a sprite at (x, y), outlined unless outline is null. */
export function stamp(s, grid, x, y, name = 'stamp', outline = OUTLINE) {
  blit(s, fromGrid(grid, name, outline), x, y);
}

/** The sample's outline on a painted sprite (in place). */
export function outlined(s, col = OUTLINE) {
  return addOutline(s, col);
}

/** A sprite through a colour swap ([from, to] packed colours), as a new sprite. */
export function recolor(s, pairs) {
  const o = canvas(s.w, s.h);
  const map = new Map(pairs.map(([a, b]) => [pixelOf(a), pixelOf(b)]));
  for (let i = 0; i < s.px.length; i++) o.px[i] = map.get(s.px[i]) ?? s.px[i];
  return o;
}

/** A sprite drawn straight onto a 2d context, one fillRect per pixel run (ungraded; for full-screen and ui pieces). */
export function drawSprite(ctx, s, x, y) {
  const d = s.data;
  for (let yy = 0; yy < s.h; yy++) {
    let run = -1;
    let col = '';
    for (let xx = 0; xx <= s.w; xx++) {
      const i = (yy * s.w + xx) * 4;
      const c = xx < s.w && d[i + 3] ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : '';
      if (c !== col) {
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x + run, y + yy, xx - run, 1);
        }
        col = c;
        run = xx;
      }
    }
  }
}
