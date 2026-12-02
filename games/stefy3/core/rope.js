/** rope.js - door 4's roped climb: the pointer's half moves that climber; stamina, ledges, a slip; never below the last ledge */
import { PEAK_LEDGES } from '../gfx/worlds.js';
import { clamp } from '../gfx/tween.js';

export const ROPE = 230;
export const WALK_SPEED = 150;
export const CLIMB_SPEED = 60;
export const DRAIN = 0.2;
export const REST = 0.3;
export const SLIDE_STAMINA = 0.35;
export const SLIP_WALL = 2;
export const START = { L: 140, R: 110 };
export const EDGE_SNAP = 12;

// The route the feet follow: along each ledge (20 px in from its ends), then up the rock to the next ledge. The summit
// part stops short of the tree.
const EDGE = 20;
const SUMMIT_END_X = 1050;
const POINTS = [];
PEAK_LEDGES.forEach((l, i) => {
  const last = i === PEAK_LEDGES.length - 1;
  POINTS.push({ x: l.x0 + EDGE, y: l.y }, { x: last ? SUMMIT_END_X : l.x1 - EDGE, y: l.y });
});
export const ROUTE = POINTS;

const LENS = ROUTE.slice(1).map((p, i) => Math.hypot(p.x - ROUTE[i].x, p.y - ROUTE[i].y));
const CUM = LENS.reduce((a, n) => [...a, a[a.length - 1] + n], [0]);
export const ROUTE_LEN = CUM[CUM.length - 1];
// Ledge k runs from LEDGE_S[k].from to LEDGE_S[k].to (route units); wall k joins ledge k to ledge k + 1.
export const LEDGE_S = PEAK_LEDGES.map((_, k) => ({ from: CUM[2 * k], to: CUM[2 * k + 1] }));
export const SUMMIT = PEAK_LEDGES.length - 1;
// A position this close to a ledge's end still stands on the ledge (float rounding).
const EPS = 1e-3;

/** The ledge a route position stands on (its ends included), or -1 on a wall. */
export function ledgeAt(s) {
  return LEDGE_S.findIndex(l => s >= l.from - EPS && s <= l.to + EPS);
}

/** The highest ledge at or below a route position (on a wall: the ledge it started from). */
export function ledgeBelow(s) {
  let k = 0;
  for (let i = 0; i < LEDGE_S.length; i++) if (s >= LEDGE_S[i].from - EPS) k = i;
  return k;
}

/** The point (and heading, 1 right / -1 left) at route position `s`; `wall` when it is on the rock between ledges. */
export function climbAt(s) {
  let rest = clamp(s, 0, ROUTE_LEN);
  for (let i = 0; i < LENS.length; i++) {
    if (rest <= LENS[i] || i === LENS.length - 1) {
      const a = ROUTE[i];
      const b = ROUTE[i + 1];
      const k = LENS[i] ? Math.min(1, rest / LENS[i]) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, facing: b.x >= a.x ? 1 : -1, wall: ledgeAt(s) < 0 };
    }
    rest -= LENS[i];
  }
  return { ...ROUTE[ROUTE.length - 1], facing: 1, wall: false };
}

/**
 * Two climbers on one rope: s.L is Mikkel, s.R is Stefy (route units). The pointer's x in a half sets where that
 * climber heads; the rope keeps them within ROPE of each other. Walls drain stamina, ledges refill it. At zero
 * stamina on a wall the climber slides to the last ledge; Mikkel slips once on wall SLIP_WALL and drops to the
 * last ledge too (she holds the rope). Neither ever goes below the last ledge reached.
 */
export class Rope {
  constructor() {
    this.reset();
  }

  reset() {
    this.s = { ...START };
    this.stamina = { L: 1, R: 1 };
    this.drops = [];
    this.slipped = false;
    this.milestone = 0;
    this.best = { L: 0, R: 0 };
  }

  /** The lowest ledge the two of them have both reached (a climber on a wall counts the ledge below). */
  get ledge() {
    return Math.min(ledgeBelow(this.s.L), ledgeBelow(this.s.R));
  }

  get done() {
    return ledgeAt(this.s.L) === SUMMIT && ledgeAt(this.s.R) === SUMMIT;
  }

  /** The pointer x that sends a climber to route position `s`. */
  static xFor(half, s, layout) {
    const m = layout.ropeX[half];
    return m.x0 + clamp(s / ROUTE_LEN, 0, 1) * m.w;
  }

  /** Where the climber behind should rest next: the farthest ledge end the rope lets it reach. */
  nextRest(half) {
    const other = this.s[half === 'L' ? 'R' : 'L'];
    let best = null;
    for (const l of LEDGE_S) if (l.to > this.s[half] + EPS && l.to <= other + ROPE + EPS) best = l.to;
    return best === null ? other : best;
  }

  _drop(h, kind, now) {
    const from = this.s[h];
    const ledge = ledgeBelow(from);
    const to = Math.min(from, LEDGE_S[ledge].to);
    this.s[h] = to;
    this.drops.push({ h, kind, from, to, ledge, best: this.best[h], at: +now.toFixed(3) });
  }

  /**
   * Moves the climber of `half` toward the pointer `x`; both climbers' stamina runs. Returns { slip, slide: [halves],
   * milestone } for this frame.
   */
  update(dt, now, half, x, layout) {
    const out = { slip: false, slide: [], milestone: false };
    if (half) {
      const m = layout.ropeX[half];
      const other = this.s[half === 'L' ? 'R' : 'L'];
      let target = clamp((x - m.x0) / m.w, 0, 1) * ROUTE_LEN;
      // A pointer just past a ledge's end stops the climber at the edge (kind to a shaky hand).
      const edge = LEDGE_S.find(l => target > l.to - 3 && target < l.to + EDGE_SNAP);
      if (edge) target = edge.to;
      // Climbers only go up, and never further than the rope from the other one.
      const goal = clamp(target, this.s[half], Math.max(this.s[half], other + ROPE));
      const d = goal - this.s[half];
      const onWall = ledgeAt(this.s[half]) < 0;
      if (d !== 0 && (!onWall || this.stamina[half] > 0)) {
        const speed = onWall ? CLIMB_SPEED : WALK_SPEED;
        const before = this.s[half];
        this.s[half] = clamp(before + Math.sign(d) * Math.min(Math.abs(d), speed * dt), 0, ROUTE_LEN);
        const w = LEDGE_S[SLIP_WALL];
        const mid = (w.to + LEDGE_S[SLIP_WALL + 1].from) / 2;
        if (half === 'L' && !this.slipped && before < mid && this.s[half] >= mid) {
          this.slipped = true;
          this._drop('L', 'slip', now);
          out.slip = true;
        }
      }
    }
    for (const h of ['L', 'R']) {
      if (ledgeAt(this.s[h]) < 0) {
        this.stamina[h] = Math.max(0, this.stamina[h] - DRAIN * dt);
        if (this.stamina[h] <= 0) {
          this._drop(h, 'slide', now);
          this.stamina[h] = SLIDE_STAMINA;
          out.slide.push(h);
        }
      } else {
        this.stamina[h] = Math.min(1, this.stamina[h] + REST * dt);
      }
      this.best[h] = Math.max(this.best[h], ledgeBelow(this.s[h]));
    }
    if (this.ledge > this.milestone) {
      this.milestone = this.ledge;
      out.milestone = true;
    }
    return out;
  }
}
