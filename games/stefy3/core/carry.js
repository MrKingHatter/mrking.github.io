/** carry.js - door 2's two-end carry: the pointer's half decides which end moves; the angel never fails, it only loses value */
import { MANSION_FLOORS, MANSION_STAIRS } from '../gfx/worlds.js';

export const GAP = 90;
export const SPEED = 0.09;
export const MAX_DEV = 0.18;
export const BUMP_DEV = 0.12;
export const BUMP_COOLDOWN_S = 1;
export const BUMP_COST = 5;
export const SCARE_COST = 15;
export const SCARE_COOLDOWN_S = 4;
export const SCARE_DIST = 120;
export const START_VALUE = 100;
export const DONE_P = 0.98;
export const MILESTONE = 0.2;

const { attic, first, ground } = MANSION_FLOORS;
const [down, up] = MANSION_STAIRS;

// The route the feet follow: attic left to the stairs, down to the first floor, right to the next stairs, down, right to the van.
export const ROUTE = [
  { x: 760, y: attic }, { x: down.x0, y: attic }, { x: down.x1, y: down.y1 }, { x: up.x0, y: first },
  { x: up.x1, y: up.y1 }, { x: 1010, y: ground },
];
export const GHOST = { x: 520, y: first };

const LENS = ROUTE.slice(1).map((p, i) => Math.hypot(p.x - ROUTE[i].x, p.y - ROUTE[i].y));
export const ROUTE_LEN = LENS.reduce((a, b) => a + b, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** The point (and heading, 1 right / -1 left) at arc length `s` along the route. */
export function routeAt(s) {
  let rest = clamp(s, 0, ROUTE_LEN);
  for (let i = 0; i < LENS.length; i++) {
    if (rest <= LENS[i] || i === LENS.length - 1) {
      const a = ROUTE[i];
      const b = ROUTE[i + 1];
      const k = LENS[i] ? rest / LENS[i] : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, facing: b.x >= a.x ? 1 : -1 };
    }
    rest -= LENS[i];
  }
  return { ...ROUTE[ROUTE.length - 1], facing: 1 };
}

/**
 * Two ends of one angel: p.L is Mikkel's end, p.R is Stefy's (0..1 of the route each). The pointer's x in its half
 * is the end's target; the end moves toward it at SPEED, never more than MAX_DEV ahead of the other end. A gap
 * wider than BUMP_DEV tilts the angel and bumps it: value drops, the angel never breaks.
 */
export class Carry {
  constructor() {
    this.reset();
  }

  reset() {
    this.p = { L: 0, R: 0 };
    this.value = START_VALUE;
    this.bumps = 0;
    this.scares = 0;
    this.milestone = 0;
    this._bumpAt = -Infinity;
    this._scareAt = -Infinity;
    this._prev = { L: 0, R: 0 };
  }

  get min() {
    return Math.min(this.p.L, this.p.R);
  }

  get done() {
    return this.min >= DONE_P;
  }

  /** The end position (arc length) of Mikkel's (L) or Stefy's (R) end. */
  sOf(h) {
    return h === 'L' ? GAP + this.p.L * (ROUTE_LEN - GAP) : this.p.R * (ROUTE_LEN - GAP);
  }

  /** Signed gap between the ends in route units (positive: Mikkel ahead). */
  get dev() {
    return (this.p.L - this.p.R) * (ROUTE_LEN - GAP);
  }

  /** Tilt in radians. */
  get tilt() {
    return clamp((this.p.L - this.p.R) / MAX_DEV, -1, 1) * 0.6;
  }

  /** The angel's centre. */
  centre() {
    const a = routeAt(this.sOf('L'));
    const b = routeAt(this.sOf('R'));
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 40 };
  }

  /** The pointer x that puts an end at progress `p`. */
  static xFor(half, p, layout) {
    const m = layout.carryX[half];
    return m.x0 + clamp(p, 0, 1) * m.w;
  }

  /**
   * Moves the end of `half` toward the pointer `x`. Returns { bump, scare, milestone } for this frame.
   * `ghost` = the scene's ghost position (a scare needs an end near it, moving).
   */
  update(dt, now, half, x, layout) {
    const out = { bump: false, scare: false, milestone: false };
    if (!half) return out;
    const m = layout.carryX[half];
    const target = clamp((x - m.x0) / m.w, 0, 1);
    const other = this.p[half === 'L' ? 'R' : 'L'];
    const goal = clamp(target, other - MAX_DEV, other + MAX_DEV);
    const d = goal - this.p[half];
    this.p[half] += Math.sign(d) * Math.min(Math.abs(d), SPEED * dt);
    this.p[half] = clamp(this.p[half], 0, 1);
    const moved = this.p[half] !== this._prev[half];
    this._prev[half] = this.p[half];

    if (Math.abs(this.p.L - this.p.R) > BUMP_DEV && now - this._bumpAt >= BUMP_COOLDOWN_S) {
      this._bumpAt = now;
      this.bumps++;
      this.value = Math.max(0, this.value - BUMP_COST);
      out.bump = true;
    }
    const e = routeAt(this.sOf(half));
    if (moved && Math.abs(e.y - GHOST.y) < 40 && Math.abs(e.x - GHOST.x) < SCARE_DIST && now - this._scareAt >= SCARE_COOLDOWN_S) {
      this._scareAt = now;
      this.scares++;
      this.value = Math.max(0, this.value - SCARE_COST);
      out.scare = true;
    }
    const ms = Math.floor(this.min / MILESTONE + 1e-9);
    if (ms > this.milestone) {
      this.milestone = ms;
      out.milestone = true;
    }
    return out;
  }
}
