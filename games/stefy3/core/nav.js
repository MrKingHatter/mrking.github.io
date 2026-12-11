/** nav.js - the one walk mask (8 px cells) for her collision and his A*, re-planned when a layer changes the mask */

export const CELL = 8;

export class WalkMask {
  /** @param {number} w @param {number} h - size in cells */
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = new Uint8Array(w * h);
    this.version = 0;
  }

  /** Marks a pixel rect walkable (1) or blocked (0). */
  fillPx(x, y, w, h, v) {
    const x0 = Math.max(0, Math.floor(x / CELL));
    const y0 = Math.max(0, Math.floor(y / CELL));
    const x1 = Math.min(this.w, Math.ceil((x + w) / CELL));
    const y1 = Math.min(this.h, Math.ceil((y + h) / CELL));
    for (let cy = y0; cy < y1; cy++) for (let cx = x0; cx < x1; cx++) this.cells[cy * this.w + cx] = v;
    this.version++;
  }

  walkableCell(cx, cy) {
    return cx >= 0 && cy >= 0 && cx < this.w && cy < this.h && this.cells[cy * this.w + cx] === 1;
  }

  walkablePx(x, y) {
    return this.walkableCell(Math.floor(x / CELL), Math.floor(y / CELL));
  }

  /** True when a feet box (half-width hw, depth 3 px) at (x, y) stays on walkable cells. */
  fits(x, y, hw = 3) {
    return this.walkablePx(x - hw, y - 3) && this.walkablePx(x + hw - 0.01, y - 3) &&
      this.walkablePx(x - hw, y - 0.01) && this.walkablePx(x + hw - 0.01, y - 0.01);
  }

  /** Cells reachable from a pixel point (flood fill, 4-way). */
  flood(x, y) {
    const seen = new Uint8Array(this.w * this.h);
    const sx = Math.floor(x / CELL);
    const sy = Math.floor(y / CELL);
    if (!this.walkableCell(sx, sy)) return seen;
    const q = [sy * this.w + sx];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop();
      const cx = i % this.w;
      const cy = (i - cx) / this.w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        const j = ny * this.w + nx;
        if (this.walkableCell(nx, ny) && !seen[j]) {
          seen[j] = 1;
          q.push(j);
        }
      }
    }
    return seen;
  }
}

/** The nearest walkable cell centre to a pixel point (searching outwards), as pixels; `reach` (a flood) limits it to those cells. */
export function nearestWalkable(mask, x, y, maxR = 12, reach = null) {
  const cx = Math.floor(x / CELL);
  const cy = Math.floor(y / CELL);
  for (let r = 0; r <= maxR; r++) {
    let best = null;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (!mask.walkableCell(cx + dx, cy + dy)) continue;
        if (reach && !reach[(cy + dy) * mask.w + cx + dx]) continue;
        const px = (cx + dx + 0.5) * CELL;
        const py = (cy + dy + 0.5) * CELL;
        const d = (px - x) ** 2 + (py - y) ** 2;
        if (!best || d < best.d) best = { x: px, y: py, d };
      }
    }
    if (best) return { x: best.x, y: best.y };
  }
  return null;
}

// a lane: walkable ground at most LANE_CELLS cells across that goes on along it (a bridge, a hedge gap)
const LANE_CELLS = 4;
// feet this near a lane cell stand in it
const LANE_BODY_PX = 4;

/** True when the cell at (x, y) is on a lane: its walkable run one way is at most LANE_CELLS cells, the other way longer. */
export function onLane(mask, x, y) {
  const cx = Math.floor(x / CELL);
  const cy = Math.floor(y / CELL);
  if (!mask.walkableCell(cx, cy)) return false;
  const run = (dx, dy) => {
    let n = 1;
    for (const sg of [1, -1]) for (let i = 1; i <= LANE_CELLS && mask.walkableCell(cx + dx * i * sg, cy + dy * i * sg); i++) n++;
    return n;
  };
  const h = run(1, 0);
  const v = run(0, 1);
  return (h <= LANE_CELLS && v > LANE_CELLS) || (v <= LANE_CELLS && h > LANE_CELLS);
}

/** True when feet at (x, y) stand in a lane (within `r` px of a lane cell). */
export function inLane(mask, x, y, r = LANE_BODY_PX) {
  for (let dy = -r; dy <= r; dy += Math.min(r, 4)) {
    for (let dx = -r; dx <= r; dx += Math.min(r, 4)) if (onLane(mask, x + dx, y + dy)) return true;
  }
  return false;
}

/**
 * A settled spot (a guest's pitch spot) moved off any lane (feet within `r` px of it) to the nearest open ground within
 * 48 px, a body clear of the spots in `taken`; else the spot as given.
 */
export function offLane(mask, at, r = LANE_BODY_PX, taken = []) {
  const clear = (x, y) => taken.every(q => Math.hypot(q.x - x, q.y - y) >= 14);
  if (!inLane(mask, at.x, at.y, r) && clear(at.x, at.y)) return at;
  for (let d = 8; d <= 48; d += 8) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = at.x + Math.cos(a) * d;
      const y = at.y + Math.sin(a) * d;
      if (mask.fits(x, y) && !inLane(mask, x, y, r) && clear(x, y)) return { x, y };
    }
  }
  return at;
}

/**
 * A* over the mask (8-way, no corner cutting), string-pulled at foot half-width hw; returns pixel waypoints or null.
 * The last point is the exact goal when his feet fit there, else the nearest walkable cell centre.
 */
export function findPath(mask, from, to, hw = 3) {
  const s = nearestWalkable(mask, from.x, from.y);
  const g = nearestWalkable(mask, to.x, to.y);
  if (!s || !g) return null;
  const W = mask.w;
  const sx = Math.floor(s.x / CELL);
  const sy = Math.floor(s.y / CELL);
  const gx = Math.floor(g.x / CELL);
  const gy = Math.floor(g.y / CELL);
  const start = sy * W + sx;
  const goal = gy * W + gx;
  const N = W * mask.h;
  const gs = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const open = [start];
  const fs = new Float32Array(N).fill(Infinity);
  const h = (i) => {
    const x = i % W;
    const y = (i - x) / W;
    const dx = Math.abs(x - gx);
    const dy = Math.abs(y - gy);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  gs[start] = 0;
  fs[start] = h(start);
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (fs[open[k]] < fs[open[bi]]) bi = k;
    const cur = open[bi];
    open[bi] = open[open.length - 1];
    open.pop();
    if (cur === goal) break;
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % W;
    const cy = (cur - cx) / W;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (!mask.walkableCell(nx, ny)) continue;
        if (dx && dy && (!mask.walkableCell(cx + dx, cy) || !mask.walkableCell(cx, cy + dy))) continue;
        const j = ny * W + nx;
        if (closed[j]) continue;
        const ng = gs[cur] + (dx && dy ? 1.414 : 1);
        if (ng < gs[j]) {
          gs[j] = ng;
          fs[j] = ng + h(j);
          came[j] = cur;
          open.push(j);
        }
      }
    }
  }
  if (came[goal] === -1 && goal !== start) return null;
  const pts = [];
  for (let i = goal; i !== -1 && i !== start; i = came[i]) {
    const x = i % W;
    pts.push({ x: (x + 0.5) * CELL, y: ((i - x) / W + 0.5) * CELL });
  }
  pts.reverse();
  if (mask.fits(to.x, to.y, hw)) {
    if (pts.length) pts[pts.length - 1] = { x: to.x, y: to.y };
    else pts.push({ x: to.x, y: to.y });
  }
  return stringPull(mask, from, pts, hw);
}

/** True when a feet box of half-width hw fits all along the straight line from a to b. */
export function clearLine(mask, a, b, hw = 3) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.max(1, Math.ceil(d));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (!mask.fits(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, hw)) return false;
  }
  return true;
}

/**
 * From each kept point, keeps only the furthest waypoint it has a clear line to, so the walk has no zigzag (a point
 * that is blocked does not stop the search: a further one may still be in sight).
 */
export function stringPull(mask, from, pts, hw = 3) {
  if (pts.length < 2) return pts;
  const out = [];
  let last = from;
  let i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !clearLine(mask, last, pts[j], hw)) j--;
    out.push(pts[j]);
    last = pts[j];
    i = j + 1;
  }
  return out;
}
