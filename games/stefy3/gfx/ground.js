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

/** Rocks: stone in three greys, boulder rims where the noise crosses a level; each boulder lit on top and casting a
 * shadow below it, so the rocks stand up from the ground (P3 M12: a flat grey slab read as open ground). */
function rockAt(x, y) {
  const n = valueNoise(x, y, 8, 41);
  if (n <= 0.62 && (valueNoise(x, y - 1, 8, 41) > 0.62 || valueNoise(x, y - 2, 8, 41) > 0.62)) return C.SSH;
  if (n > 0.62 && valueNoise(x, y + 1, 8, 41) > 0.62 && valueNoise(x, y - 1, 8, 41) <= 0.62) return C.ST0;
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

/** 1 for each 16 px tile of the map's walkable ground (map.WALK: the same rects as the walk mask), else 0. */
function walkTiles(map) {
  const tw = map.MAP_W;
  const th = map.MAP_H;
  const walkT = new Uint8Array(tw * th);
  for (const r of map.WALK || []) {
    const [rx, ry, rw, rh] = r.rect;
    for (let ty = Math.max(0, ry); ty < Math.min(th, ry + rh); ty++) {
      for (let tx = Math.max(0, rx); tx < Math.min(tw, rx + rw); tx++) walkT[ty * tw + tx] = 1;
    }
  }
  return walkT;
}

/**
 * Grass she cannot walk on reads as rough at a glance: one palette step darker, tall blades standing in it, and a jagged
 * fringe of dark tufts along the edge of the open ground. The edge follows the walkable tiles exactly (map.WALK, the
 * same rects as the walk mask), so the drawn border is where her feet stop.
 */
function roughBlocked(map, kb, col, out, W, H) {
  const tw = map.MAP_W;
  const walkT = walkTiles(map);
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

// ---- the walk edges (blind D8 C16: thick grass, the rock band, hedge gaps and the shower yard read as open ground)

// ground kinds that stand up from the open ground where she cannot walk (the sea, sand and paths stay flat)
const HARD = new Set([K.grass, K.hedge, K.wood, K.rock, K.cliff]);
const STONY = new Set([K.rock, K.cliff]);
// the front face of blocked ground over the open ground below it: this many px tall (wobbled 3-5)
const FACE_PX = 4;
// a passage of open ground at most this many tiles wide between blocked ground (a hedge gap) shows a worn path
const GAP_TILES = 3;

/**
 * The art stops where her feet stop: within 4 px of a walk edge, a hard kind wobbled onto the open ground is painted as
 * that ground, and a flat kind wobbled onto blocked ground is painted as the blocked kind (the sample's noise border
 * otherwise put hedge pixels where she walks and path pixels where she cannot).
 */
function snapKinds(map, tiles, walkT, kb, col, W, H) {
  const tw = map.MAP_W;
  const walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && walkT[Math.floor(y / T) * tw + Math.floor(x / T)] === 1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ex = x % T;
      const ey = y % T;
      if (ex >= 4 && ex < T - 4 && ey >= 4 && ey < T - 4) continue;
      const i = y * W + x;
      const w = walk(x, y);
      const tk = tiles[Math.floor(y / T) * tw + Math.floor(x / T)];
      const k = kb[i];
      if (k === tk) continue;
      if (w ? HARD.has(k) && k !== K.grass : HARD.has(tk) && !HARD.has(k) && k !== K.water) {
        const near = walk(x - 4, y) !== w || walk(x + 4, y) !== w || walk(x, y - 4) !== w || walk(x, y + 4) !== w;
        if (!near) continue;
        kb[i] = tk;
        col[i] = PAINTS[tk](x, y);
      }
    }
  }
}

/**
 * Every edge of the walkable ground drawn as an edge: blocked ground over open ground below it shows a front face
 * (thick blades, or a rock wall with its strata) and casts a 1-2 px shadow onto the open ground; open ground squeezed
 * between blocked ground (a hedge gap) is worn to bare earth down its middle, so a way through reads as one.
 */
function walkEdges(map, tiles, walkT, out, W, H) {
  const tw = map.MAP_W;
  const th = map.MAP_H;
  const walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && walkT[Math.floor(y / T) * tw + Math.floor(x / T)] === 1;
  const hardAt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !walk(x, y) && HARD.has(tiles[Math.floor(y / T) * tw + Math.floor(x / T)]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (walk(x, y)) {
        // the shadow it casts: 1 px under any blocked edge, a dithered second px
        if (hardAt(x, y - 1) || (hardAt(x, y - 2) && (x + y) % 2 === 0)) out[i] = DARKER.get(out[i]) ?? out[i];
        continue;
      }
      const tk = tiles[Math.floor(y / T) * tw + Math.floor(x / T)];
      if (!HARD.has(tk)) continue;
      // its other sides: a 2 px rim (a dark foot line, then a mid shade) where open ground is beside it or above it
      const side = walk(x - 1, y) || walk(x + 1, y) || walk(x, y - 1) ? 1 : walk(x - 2, y) || walk(x + 2, y) || walk(x, y - 2) ? 2 : 0;
      if (side) out[i] = STONY.has(tk) ? (side === 1 ? C.SSH : C.ST2) : side === 1 ? C.G4 : C.G3;
      // thick growth below open ground: a bushy top over the rim, its tufts catching the light (P3 M12: the yard's rough
      // grass south of the reception and the bar read as a lawn she could walk on)
      if (!STONY.has(tk) && !side) {
        const up = walk(x, y - 3) ? 3 : walk(x, y - 4) ? 4 : walk(x, y - 5) ? 5 : 0;
        if (up) out[i] = (x + Math.floor(hsh(x >> 1, y >> 4, 21) * 4)) % 4 === 0 ? C.G4 : up === 3 ? C.G2 : C.G3;
      }
      const faceH = FACE_PX - 1 + Math.floor(hsh(x >> 1, Math.floor(y / T), 13) * 3);
      let d = 0;
      for (let k = 1; k <= faceH; k++) {
        if (walk(x, y + k)) {
          d = k;
          break;
        }
      }
      if (!d) continue;
      if (STONY.has(tk)) {
        // a low rock wall: a dark foot, a lit top edge, strata between
        out[i] = d === 1 ? C.SSH : d === faceH ? C.ST0 : (y + Math.floor(hsh(x >> 2, y, 14) * 2)) % 2 ? C.ST1 : C.ST2;
      } else {
        // a thick bank of blades: dark at the foot, blade tips catching the light at the top
        const blade = (x + Math.floor(hsh(x >> 2, y >> 4, 15) * 3)) % 3 === 0;
        out[i] = d === 1 ? C.G4 : d === faceH ? (blade ? C.G2 : C.G3) : blade ? C.G4 : C.G3;
      }
    }
  }
  // the hedge gaps: runs of open tiles at most GAP_TILES long with blocked ground at both ends, along x or along y; each
  // tile keeps its run's centre and half width (px) across the way through
  const cx = new Float32Array(tw * th).fill(-1);
  const cy = new Float32Array(tw * th).fill(-1);
  const half = new Float32Array(tw * th * 2);
  const shut = (tx, ty) => walkT[ty * tw + tx] !== 1 && HARD.has(tiles[ty * tw + tx]);
  const runs = (len, open, closed, mark) => {
    let s = -1;
    for (let k = 0; k <= len; k++) {
      const o = k < len && open(k);
      if (o && s < 0) s = k;
      if (!o && s >= 0) {
        if (s > 0 && k < len && k - s <= GAP_TILES && closed(s - 1) && closed(k)) for (let j = s; j < k; j++) mark(j, ((s + k) / 2) * T, ((k - s) * T) / 2);
        s = -1;
      }
    }
  };
  for (let ty = 0; ty < th; ty++) {
    runs(tw, (tx) => walkT[ty * tw + tx] === 1, (tx) => shut(tx, ty), (tx, c, h) => {
      cx[ty * tw + tx] = c;
      half[(ty * tw + tx) * 2] = h;
    });
  }
  for (let tx = 0; tx < tw; tx++) {
    runs(th, (ty) => walkT[ty * tw + tx] === 1, (ty) => shut(tx, ty), (ty, c, h) => {
      cy[ty * tw + tx] = c;
      half[(ty * tw + tx) * 2 + 1] = h;
    });
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = Math.floor(y / T) * tw + Math.floor(x / T);
      if ((cx[t] < 0 && cy[t] < 0) || !GREEN.has(tiles[t])) continue;
      // worn down the middle of the way through: bare earth, lighter trodden grass at its sides
      const ax = cx[t] >= 0 ? Math.abs(x + 0.5 - cx[t]) / half[t * 2] : Infinity;
      const ay = cy[t] >= 0 ? Math.abs(y + 0.5 - cy[t]) / half[t * 2 + 1] : Infinity;
      const across = Math.min(ax, ay);
      const n = valueNoise(x, y, 4, 16);
      if (across < 0.3 + n * 0.25) out[y * W + x] = n > 0.55 ? C.S1 : C.S2;
      else if (across < 0.65 && n > 0.45) out[y * W + x] = C.G0;
    }
  }
}

/**
 * A low wooden fence round a yard (map.FENCES rects in tiles): posts and two rails just outside the edge of its open
 * ground wherever the ground beyond is blocked, a taller gate post at each end of a way in (the shower yard).
 */
function fences(map, walkT, out, W, H) {
  const tw = map.MAP_W;
  const walk = (x, y) => x >= 0 && y >= 0 && x < W && y < H && walkT[Math.floor(y / T) * tw + Math.floor(x / T)] === 1;
  const set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < W && y < H && !walk(x, y)) out[y * W + x] = c;
  };
  for (const f of map.FENCES || []) {
    const [rx, ry, rw, rh] = f.rect.map((v) => v * T);
    // each side: the line of px just outside the yard, its direction and which way is out
    const sides = [
      { x0: rx, y0: ry - 3, dx: 1, dy: 0, n: rw, ox: 0, oy: -1 },
      { x0: rx, y0: ry + rh + 2, dx: 1, dy: 0, n: rw, ox: 0, oy: 1 },
      { x0: rx - 3, y0: ry, dx: 0, dy: 1, n: rh, ox: -1, oy: 0 },
      { x0: rx + rw + 2, y0: ry, dx: 0, dy: 1, n: rh, ox: 1, oy: 0 },
    ];
    for (const s of sides) {
      let prev = false;
      for (let k = 0; k <= s.n; k++) {
        const x = s.x0 + s.dx * k;
        const y = s.y0 + s.dy * k;
        // fenced where the yard's ground inside is open and the ground just outside is not
        const fenced = k < s.n && walk(x - s.ox * 4, y - s.oy * 4) && !walk(x, y) && !walk(x + s.ox, y + s.oy);
        if (fenced !== prev && k > 0) {
          // a gate post at each end of a way in (and at the corners): taller, with a lit cap
          const gx = fenced ? x : x - s.dx;
          const gy = fenced ? y : y - s.dy;
          for (let h = 0; h < 7; h++) set(gx, gy - h, h === 6 ? C.W0 : C.W2);
          set(gx + 1, gy, C.G4);
        }
        prev = fenced;
        if (!fenced) continue;
        if (s.dx) {
          // a horizontal run: two rails, a post every 8 px, its shadow on the grass
          set(x, y - 1, C.W1);
          set(x, y - 3, C.W0);
          if (k % 8 === 0) for (let h = 0; h < 5; h++) set(x, y - h, h === 4 ? C.W0 : C.W2);
          set(x, y + 1, C.G4);
        } else {
          // a vertical run seen from above: the rail 2 px wide, a post (a lit top, its shadow) every 8 px
          set(x, y, C.W1);
          set(x + s.ox, y, C.W2);
          if (k % 8 === 0) {
            set(x, y - 1, C.W0);
            set(x + s.ox, y - 1, C.W0);
            set(x, y + 1, C.G4);
            set(x + s.ox, y + 1, C.G4);
          }
        }
      }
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
 * every walk edge drawn as an edge (walkEdges: faces, shadows, worn gaps), the yards' fences (map.FENCES),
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
  const walkT = walkTiles(map);
  snapKinds(map, tiles, walkT, kb, col, W, H);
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
  walkEdges(map, tiles, walkT, out, W, H);
  fences(map, walkT, out, W, H);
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
