/** sprites.js - art as data: character grids decoded once to typed arrays, outlined by code, mirrored, framed, validated */
// Ports of the signed sample's rules: check_grid, grid_to_rgba (outline on by default), add_outline (every transparent
// pixel with an opaque 4-neighbour becomes OUTLINE, all from the mask before outlining), prune, lone_pixels, mirror.
// A sprite is { w, h, px: Uint32Array, data: Uint8ClampedArray } over one buffer: data reads px as R, G, B, A bytes.
import { CHAR_PAL, PALETTE, isPaletteColor, packColor } from './palette.js';

export const OUTLINE = PALETTE.OUTLINE;
export const TRANSPARENT = '.';
export const FACINGS = ['front', 'back', 'left', 'right'];
/** The frame counts each action is drawn with (a shorter list is allowed while art is in progress). */
export const CYCLE_FRAMES = Object.freeze({ walk: 4, idle: 2, carry: 4 });
export const CYCLE_FPS = Object.freeze({ walk: 8, idle: 2, carry: 8 });

const LE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

/** A packed 0xrrggbb colour as one opaque pixel of a sprite's Uint32Array. */
export function pixelOf(n) {
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (LE ? ((255 << 24) | (b << 16) | (g << 8) | r) : ((r << 24) | (g << 16) | (b << 8) | 255)) >>> 0;
}

/** An empty sprite of w x h pixels. */
export function makeSprite(w, h) {
  const px = new Uint32Array(w * h);
  return { w, h, px, data: new Uint8ClampedArray(px.buffer) };
}

/** The sample's check_grid: rows all one width, no spaces. Returns the problems found (empty when fine). */
export function checkGrid(name, grid) {
  const errs = [];
  if (!Array.isArray(grid) || !grid.length) return [`${name}: no rows`];
  const w = grid[0].length;
  grid.forEach((r, i) => {
    if (r.length !== w) errs.push(`${name}: row ${i} is ${r.length} wide, expected ${w}`);
    if (r.includes(' ')) errs.push(`${name}: row ${i} has a space`);
  });
  return errs;
}

/** Every problem with a grid: its shape, any character outside the key map, any key colour outside the palette. */
export function validateSprite(name, grid, keys = CHAR_PAL) {
  const errs = checkGrid(name, grid);
  if (errs.length && !Array.isArray(grid)) return errs;
  const seen = new Set();
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === TRANSPARENT || seen.has(ch)) continue;
      seen.add(ch);
      if (!Object.prototype.hasOwnProperty.call(keys, ch)) errs.push(`${name}: '${ch}' at ${x},${y} is not in the key map`);
      else if (!isPaletteColor(keys[ch])) errs.push(`${name}: '${ch}' maps to a colour outside the palette`);
    }
  });
  return errs;
}

/** Throws with every problem when a grid is not valid art. */
export function assertSprite(name, grid, keys = CHAR_PAL) {
  const errs = validateSprite(name, grid, keys);
  if (errs.length) throw new Error(errs.join('; '));
}

/** The 4-neighbour count of every pixel of a 0/1 mask (the sample's neighbours()). */
export function neighbours(m, w, h) {
  const n = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      n[i] = (y > 0 ? m[i - w] : 0) + (y < h - 1 ? m[i + w] : 0) + (x > 0 ? m[i - 1] : 0) + (x < w - 1 ? m[i + 1] : 0);
    }
  }
  return n;
}

/** The opaque mask of a sprite. */
export function maskOf(s) {
  const m = new Uint8Array(s.w * s.h);
  for (let i = 0; i < m.length; i++) m[i] = s.px[i] ? 1 : 0;
  return m;
}

/** The sample's add_outline: in place, transparent pixels touching the opaque mask take the outline colour. */
export function addOutline(s, col = OUTLINE) {
  const m = maskOf(s);
  const n = neighbours(m, s.w, s.h);
  const p = pixelOf(col);
  for (let i = 0; i < m.length; i++) if (!m[i] && n[i] > 0) s.px[i] = p;
  return s;
}

/** The sample's prune: drops mask pixels with at most one 4-neighbour until none is left (a new mask). */
export function prune(mask, w, h) {
  let m = Uint8Array.from(mask);
  for (;;) {
    const n = neighbours(m, w, h);
    let bad = false;
    const next = new Uint8Array(m.length);
    for (let i = 0; i < m.length; i++) {
      if (m[i] && n[i] <= 1) bad = true;
      else next[i] = m[i];
    }
    if (!bad) return m;
    m = next;
  }
}

/** The sample's lone_pixels: [x, y] of every grid pixel with at most one opaque 4-neighbour (a review aid). */
export function lonePixels(grid) {
  const h = grid.length;
  const w = grid[0].length;
  const m = new Uint8Array(w * h);
  grid.forEach((r, y) => { for (let x = 0; x < w; x++) m[y * w + x] = r[x] !== TRANSPARENT ? 1 : 0; });
  const n = neighbours(m, w, h);
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x] && n[y * w + x] <= 1) out.push([x, y]);
  return out;
}

/** The sample's grid_to_rgba: a grid through the key map to a sprite, outlined unless outline is null. */
export function decodeGrid(grid, { keys = CHAR_PAL, outline = OUTLINE, name = 'grid' } = {}) {
  assertSprite(name, grid, keys);
  const h = grid.length;
  const w = grid[0].length;
  const s = makeSprite(w, h);
  const cache = new Map();
  grid.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === TRANSPARENT) continue;
      let p = cache.get(ch);
      if (p === undefined) {
        p = pixelOf(packColor(keys[ch]));
        cache.set(ch, p);
      }
      s.px[y * w + x] = p;
    }
  });
  if (outline !== null) addOutline(s, outline);
  return s;
}

/** The sample's mirror: the sprite flipped left to right (the other facing). */
export function mirror(s) {
  const o = makeSprite(s.w, s.h);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.px[y * s.w + x] = s.px[y * s.w + s.w - 1 - x];
  return o;
}

/** Hard-alpha blit of a sprite into an RGBA buffer of width W, height H (the sample's blit). */
export function blitInto(buf, W, H, s, x, y) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + s.w);
  const y1 = Math.min(H, y + s.h);
  const d = s.data;
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const sp = ((yy - y) * s.w + (xx - x)) * 4;
      if (!d[sp + 3]) continue;
      const p = (yy * W + xx) * 4;
      buf[p] = d[sp];
      buf[p + 1] = d[sp + 1];
      buf[p + 2] = d[sp + 2];
      buf[p + 3] = 255;
    }
  }
}

/** The facing a walker shows for a direction (fx, fy): sideways wins on a diagonal, up the screen is its back. */
export function facingOf(fx = 0, fy = 1) {
  if (Math.abs(fx) > Math.abs(fy)) return fx < 0 ? 'left' : 'right';
  return fy < 0 ? 'back' : 'front';
}

/** The frame index of an action's cycle at time t (seconds). */
export function frameIndex(action, n, t, fps = CYCLE_FPS[action] || 4) {
  return n > 1 ? Math.floor(Math.max(0, t) * fps) % n : 0;
}
