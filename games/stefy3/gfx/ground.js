/** ground.js - the ground generator: value noise from world coordinates (the sample's hsh, value_noise), kinds, compose */
// Driven by world pixel coordinates only, so any area gives the same pixels wherever it is cut: no seams at 16 px tiles.
// The kinds come from the map's rects; their borders are wobbled by noise (the sample's sand edges), never per tile.
import { PALETTE as C } from './palette.js';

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


// ---- the camp's ground: kinds, their paints, compose

const T = 16;
export const KINDS = ['grass', 'path', 'sand', 'water', 'rock', 'cliff', 'wood', 'hedge', 'road', 'pitch'];
const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));
/** Map kinds painted as another: the void and the locked parts are plain grass (drawn, just not open yet). */
export const KIND_ALIAS = { void: 'grass', locked: 'grass' };
const kindId = (k) => K[KIND_ALIAS[k] || k] ?? K.grass;
const GREEN = new Set([K.grass, K.pitch]);
const SANDY = new Set([K.path, K.sand]);

/** The sample's grass: G1 with value-noise patches (GRASS_MID, G2) and light speckles; a few tiny flowers. */
function grassAt(x, y) {
  const n1 = valueNoise(x, y, 14, 3);
  const n2 = valueNoise(x, y, 5, 4);
  const f = hsh(x >> 3, y >> 3, 5);
  if (f < 0.025 && (x & 7) === Math.floor(f * 280) % 6 + 1 && (y & 7) === Math.floor(f * 1000) % 6 + 1) return f < 0.012 ? C.OL_LIGHT : C.P0;
  if (n1 > 0.72) return C.G2;
  if (n1 > 0.58) return C.GRASS_MID;
  if (n2 > 0.8 && n1 < 0.4) return C.GRASS_LIGHT;
  return C.G1;
}

/** The sample's sand path: S0 with S1 patches (value noise at 9 px) and S3 pebbles. */
function pathAt(x, y) {
  if (hsh(x, y, 1) < 0.012) return C.S3;
  return valueNoise(x, y, 9, 21) > 0.6 ? C.S1 : C.S0;
}

/** Beach sand: S0 with wind ripples (noise stretched along x), a few pebbles and shells. */
function sandAt(x, y) {
  if (hsh(x, y, 2) < 0.005) return C.P0;
  if (hsh(x, y, 1) < 0.008) return C.S2;
  if (valueNoise(x, y * 3, 20, 23) > 0.66) return C.S1;
  return valueNoise(x, y, 9, 22) > 0.7 ? C.S1 : C.S0;
}

/** The sea: turquoise-blue with lighter and deeper swells, short glints. */
function waterAt(x, y) {
  if (hsh(x >> 1, y, 34) < 0.01) return C.TAP_WATER_LIGHT;
  const n = valueNoise(x, y * 2, 24, 31);
  if (n < 0.32) return C.CHAR_D_LC;
  if (n > 0.66) return C.CHAR_D;
  return C.TAP_WATER;
}

/** Rocks: stone in three greys, boulder rims where the noise crosses a level. */
function rockAt(x, y) {
  const n = valueNoise(x, y, 8, 41);
  if (Math.abs(n - 0.62) < 0.018) return C.ST2;
  if (n > 0.62) return valueNoise(x, y, 3, 42) > 0.5 ? C.ST0 : C.ST1;
  return n < 0.36 ? C.ST2 : C.ST1;
}

/** The cliff: wobbled strata of stone. */
function cliffAt(x, y) {
  const wy = y + (valueNoise(x, y, 10, 51) - 0.5) * 8;
  const b = ((Math.floor(wy / 5) % 3) + 3) % 3;
  if (wy - Math.floor(wy / 5) * 5 < 1) return C.ST2;
  return b === 0 ? C.ST0 : b === 1 ? C.ST1 : C.S3;
}

/** The pine wood's floor: shaded greens with fallen needles. */
function woodAt(x, y) {
  if (hsh(x, y, 62) < 0.03) return C.W2;
  if (hsh(x, y, 63) < 0.008) return C.W1;
  const n = valueNoise(x, y, 11, 61);
  return n > 0.6 ? C.G4 : n < 0.35 ? C.G2 : C.G3;
}

/** Dense oleander shrubs seen from above: clumps of green with pink flower clusters. */
function hedgeAt(x, y) {
  const cx = x >> 2;
  const cy = y >> 2;
  const f = hsh(cx, cy, 73);
  if (f < 0.07) {
    const ox = (cx << 2) + Math.floor(hsh(cx, cy, 74) * 3);
    const oy = (cy << 2) + Math.floor(hsh(cx, cy, 75) * 3);
    if (x - ox >= 0 && x - ox < 2 && y - oy >= 0 && y - oy < 2) return [[C.OL_PINK, C.OL_LIGHT], [C.OL_DARK, C.OL_PINK]][y - oy][x - ox];
  }
  const v = valueNoise(x, y, 6, 71) + (valueNoise(x, y, 3, 72) - 0.5) * 0.4;
  return v > 0.68 ? C.G1 : v > 0.52 ? C.G2 : v > 0.36 ? C.G3 : C.G4;
}

/** The road: grey gravel and asphalt, a dashed middle line. */
function roadAt(x, y) {
  if ((y & 15) >= 7 && (y & 15) <= 8 && x % 12 < 6) return C.P1;
  if (hsh(x, y, 82) < 0.08) return C.ST1;
  return valueNoise(x, y, 4, 81) > 0.65 ? C.ST1 : C.ST2;
}

/** A pitch: worn, lighter grass with bare patches. */
function pitchAt(x, y) {
  if (valueNoise(x, y, 4, 92) > 0.8) return C.S1;
  const n = valueNoise(x, y, 7, 91);
  return n > 0.6 ? C.GRASS_LIGHT : n > 0.4 ? C.G0 : C.GRASS_MID;
}

/** Each kind's paint(x, y): a palette colour for a world pixel (the aliases included). */
export const GROUND_PAINT = {
  grass: grassAt, path: pathAt, sand: sandAt, water: waterAt, rock: rockAt, cliff: cliffAt, wood: woodAt,
  hedge: hedgeAt, road: roadAt, pitch: pitchAt, void: grassAt, locked: grassAt,
};
const PAINTS = KINDS.map((k) => GROUND_PAINT[k]);

/** One palette step darker for each ground colour: the ground shadows by code, never outside the palette. */
export const DARKER = new Map([
  [C.G0, C.G1], [C.GRASS_LIGHT, C.G1], [C.G1, C.G2], [C.GRASS_MID, C.G2], [C.G2, C.G3], [C.G3, C.G4], [C.G4, C.G4],
  [C.S0, C.S2], [C.S1, C.S2], [C.S2, C.S3], [C.S3, C.SSH], [C.SSH, C.SSH], [C.P0, C.P2], [C.P1, C.P2], [C.P2, C.ST2],
  [C.ST0, C.ST1], [C.ST1, C.ST2], [C.ST2, C.ST2], [C.W0, C.W1], [C.W1, C.W2], [C.W2, C.W2],
  [C.TAP_WATER_LIGHT, C.CHAR_D], [C.CHAR_D, C.TAP_WATER], [C.TAP_WATER, C.CHAR_D_LC], [C.CHAR_D_LC, C.CHAR_B_LC],
  [C.OL_LIGHT, C.OL_PINK], [C.OL_PINK, C.OL_DARK], [C.OL_DARK, C.OL_DARK],
]);

/**
 * Grass she cannot walk on reads as rough at a glance: one palette step darker, tall blades standing in it, and a jagged
 * fringe of dark tufts along the edge of the open ground. The edge follows the walkable tiles exactly (map.WALK, the
 * same rects as the walk mask), so the drawn border is where her feet stop.
 */
function roughBlocked(map, kb, col, out, W, H) {
  const tw = map.MAP_W;
  const th = map.MAP_H;
  const walkT = new Uint8Array(tw * th);
  for (const r of map.WALK || []) {
    const [rx, ry, rw, rh] = r.rect;
    for (let ty = Math.max(0, ry); ty < Math.min(th, ry + rh); ty++) {
      for (let tx = Math.max(0, rx); tx < Math.min(tw, rx + rw); tx++) walkT[ty * tw + tx] = 1;
    }
  }
  const walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && walkT[Math.floor(y / T) * tw + Math.floor(x / T)] === 1;
  const R = 3;
  const seed = (x, y) => y < H && walk(x, y) === false && GREEN.has(kb[y * W + x]) && hsh(x, y, 11) < 0.045;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!GREEN.has(kb[i]) || walk(x, y)) continue;
      // the distance (in px, square) to open ground: only pixels near a tile edge can be near it
      let d = Infinity;
      const ex = x % T;
      const ey = y % T;
      if (ex < R || ex >= T - R || ey < R || ey >= T - R) {
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) if (walk(x + dx, y + dy)) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy)));
        }
      }
      const jag = 1 + Math.floor(hsh(x >> 1, y >> 1, 17) * R);
      if (d <= jag) {
        out[i] = d === 1 ? C.G4 : C.G3;
        continue;
      }
      if (seed(x, y)) out[i] = C.G4;
      else if (seed(x, y + 1)) out[i] = C.G3;
      else if (seed(x, y + 2)) out[i] = C.G2;
      else out[i] = DARKER.get(out[i]) ?? DARKER.get(col[i]) ?? out[i];
    }
  }
}

/** The kind of every 16 px tile, from the map's scenery, its walkable ground and the pitches on grass (later rects win). */
export function kindTiles(map, zones = []) {
  const tw = map.MAP_W;
  const th = map.MAP_H;
  const t = new Uint8Array(tw * th).fill(K.grass);
  const fill = ([x, y, w, h], kind, onGrass = false) => {
    const id = kindId(kind);
    for (let yy = Math.max(0, y); yy < Math.min(th, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(tw, x + w); xx++) if (!onGrass || t[yy * tw + xx] === K.grass) t[yy * tw + xx] = id;
    }
  };
  for (const s of map.SCENERY || []) fill(s.rect, s.kind);
  for (const r of map.WALK || []) fill(r.rect, r.kind || 'grass');
  for (const z of zones) if (z.kind === 'pitch') fill(z.rect, 'pitch', true);
  return t;
}

/**
 * The whole map's ground as RGBA (MAP_W x MAP_H tiles): every pixel's kind from its tile, looked up at a point wobbled
 * by value noise (so no border runs along a tile edge), painted by its kind, then the sample's edges (sand S2 against
 * grass G2, foam on the shore, dark rims under hedges and woods), grass tufts, the rough grass off the walkable ground,
 * and the ground shadows: shadows
 * [{ cx, cy, rx, ry }] darken one palette step. Deterministic; every pixel a palette colour.
 */
export function composeGround(map, zones = [], { shadows = [] } = {}) {
  const tw = map.MAP_W;
  const th = map.MAP_H;
  const W = tw * T;
  const H = th * T;
  const tiles = kindTiles(map, zones);
  const kb = new Uint8Array(W * H);
  const col = new Uint32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const wx = x + (valueNoise(x, y, 6, 9) - 0.5) * 6;
      const wy = y + (valueNoise(x, y, 6, 19) - 0.5) * 6;
      const tx = Math.min(tw - 1, Math.max(0, Math.floor(wx / T)));
      const ty = Math.min(th - 1, Math.max(0, Math.floor(wy / T)));
      const k = tiles[ty * tw + tx];
      kb[y * W + x] = k;
      col[y * W + x] = PAINTS[k](x, y);
    }
  }
  const at = (x, y) => kb[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  const out = Uint32Array.from(col);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const k = kb[i];
      const n4 = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      const other = n4.filter((n) => n !== k);
      if (k === K.water) {
        if (other.length) out[i] = C.TAP_WATER_LIGHT;
        else if ([at(x - 2, y), at(x + 2, y), at(x, y - 2), at(x, y + 2)].some((n) => n !== K.water)) out[i] = C.CHAR_D;
        continue;
      }
      if (other.length) {
        if (SANDY.has(k) && other.some((n) => !SANDY.has(n))) out[i] = C.S2;
        else if (GREEN.has(k) && other.some((n) => SANDY.has(n) || n === K.road)) out[i] = C.G2;
        else if (k === K.rock) out[i] = C.ST2;
        else if (k === K.hedge || k === K.wood) out[i] = C.G4;
        else if (k === K.pitch) out[i] = C.GRASS_MID;
        continue;
      }
      if (GREEN.has(k) && x > 0 && y < H - 1) {
        const tuft = (a, b) => hsh(a, b, 1) < 0.02 && at(a, b) === k;
        if (tuft(x, y) || tuft(x + 1, y + 1) || tuft(x - 1, y + 1)) out[i] = col[i] === C.G0 || col[i] === C.GRASS_LIGHT ? C.G2 : C.G3;
      }
    }
  }
  roughBlocked(map, kb, col, out, W, H);
  for (const s of shadows) {
    for (let y = Math.floor(s.cy - s.ry); y <= s.cy + s.ry; y++) {
      for (let x = Math.floor(s.cx - s.rx); x <= s.cx + s.rx; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if (((x + 0.5 - s.cx) / s.rx) ** 2 + ((y + 0.5 - s.cy) / s.ry) ** 2 > 1) continue;
        out[y * W + x] = DARKER.get(out[y * W + x]) ?? out[y * W + x];
      }
    }
  }
  const rgba = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < out.length; i++) {
    const c = out[i];
    rgba[i * 4] = (c >> 16) & 255;
    rgba[i * 4 + 1] = (c >> 8) & 255;
    rgba[i * 4 + 2] = c & 255;
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}