/** ground.js - the ground generator seam: value noise from world coordinates (the sample's hsh, value_noise), typed pixels */
// Driven by world pixel coordinates only, so any area gives the same pixels wherever it is cut: no seams at 16 px tiles.

/** The sample's hsh: a 32-bit integer hash of (x, y, seed) to [0, 1). */
export function hsh(x, y, seed = 0) {
  let v = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) >>> 0;
  v = Math.imul((v ^ (v >>> 13)) >>> 0, 1274126177) >>> 0;
  return ((v ^ (v >>> 16)) & 0xffff) / 65536;
}

/**
 * The sample's value_noise at one world pixel: lattice values every `scale` px, smoothstep between them. The sample draws
 * its lattice from numpy's generator; here the lattice is hsh(ix, iy, seed), so it is the same noise but endless.
 */
export function valueNoise(x, y, scale, seed) {
  const xs = x / scale;
  const ys = y / scale;
  const x0 = Math.floor(xs);
  const y0 = Math.floor(ys);
  let fx = xs - x0;
  let fy = ys - y0;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hsh(x0, y0, seed) * (1 - fx) + hsh(x0 + 1, y0, seed) * fx;
  const b = hsh(x0, y0 + 1, seed) * (1 - fx) + hsh(x0 + 1, y0 + 1, seed) * fx;
  return a * (1 - fy) + b * fy;
}

/**
 * The ground of the world area [x0, x0 + w) x [y0, y0 + h) as RGBA pixels: paint(x, y) gives each world pixel's colour
 * as packed 0xrrggbb (a palette colour). Deterministic: the same area always gives the same pixels.
 */
export function groundPixels(x0, y0, w, h, paint) {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = paint(x0 + x, y0 + y);
      const p = (y * w + x) * 4;
      out[p] = (c >> 16) & 255;
      out[p + 1] = (c >> 8) & 255;
      out[p + 2] = c & 255;
      out[p + 3] = 255;
    }
  }
  return out;
}

/** A ground art def for registerArt('ground:<kind>', ...) from a paint(x, y) function. */
export function groundArt(paint) {
  return { paint, pixels: (x0, y0, w, h) => groundPixels(x0, y0, w, h, paint) };
}
