/** split.js - the two live halves: the half under the pointer is active; the other runs on its own (mishaps) */
import { SHARED } from '../gfx/palette.js';
import { fillCircle, fillTextCentered, hexAlpha } from '../gfx/shapes.js';

export const SPLIT_X = 640;
export const HALVES = ['L', 'R'];

/** The half a design x lies in. */
export const halfOf = x => (x < SPLIT_X ? 'L' : 'R');

/**
 * Which half is active. Until "side" is taught there is no active half (lines show wherever they are said);
 * after it, the half under the pointer is active, and a needed line said in the other half waits there under a
 * "!" badge until the pointer comes over (one waiting line per half at most: lines are said one at a time).
 */
export class Split {
  constructor() {
    this.taught = false;
    this.active = null;
    this.waiting = { L: null, R: null };
    this.maxWaiting = 0;
  }

  /** Lines waiting under a badge (the scene keeps them when a step moves on). */
  get badges() {
    return HALVES.filter(h => this.waiting[h]);
  }

  reset() {
    this.taught = false;
    this.active = null;
    this.waiting = { L: null, R: null };
    this.maxWaiting = 0;
  }

  /** Updates the active half from the pointer; returns the lines that were waiting in a half that just became active. */
  update(pointer) {
    if (!this.taught) return [];
    if (pointer.x >= 0) this.active = halfOf(pointer.x);
    const out = [];
    if (this.active && this.waiting[this.active]) {
      out.push(this.waiting[this.active]);
      this.waiting[this.active] = null;
    }
    return out;
  }

  /** True when a line for `half` can be shown now; else it waits under the badge. */
  route(line, half) {
    if (!this.taught || !this.active || half === this.active) return true;
    // A second line for a half that already waits would be a second badge there (pacing band: at most one).
    this.maxWaiting = Math.max(this.maxWaiting, this.waiting[half] ? 2 : 1);
    this.waiting[half] = line;
    return false;
  }
}

/** The "!" badge over a half with a waiting line. */
export function drawBadge(ctx, at, t, label = '!') {
  const r = 22 + Math.sin(t * 6) * 2;
  fillCircle(ctx, at.x + 2, at.y + 3, r, hexAlpha(SHARED.ink, 0.35));
  fillCircle(ctx, at.x, at.y, r, SHARED.duckCrown);
  fillTextCentered(ctx, label, at.x, at.y + 1, 28, SHARED.ink, 800);
}

/**
 * Autonomous mishaps of a half left alone (data-driven). A mishap can start only after `startAfter` is allowed
 * (door 1: once "click" is taught), when its needs are met, after its half has been inactive for `delay` s and
 * `cooldown` s after the last one in that half. Each happens once; one click on its item fixes it.
 */
export class Mishaps {
  constructor(defs, { delay, cooldown }) {
    this.defs = defs;
    this.delay = delay;
    this.cooldown = cooldown;
    this.reset();
  }

  reset() {
    this.allowed = false;
    this.state = Object.fromEntries(this.defs.map(d => [d.id, 'waiting']));
    this.open = null;
    this.log = [];
    this._away = { L: 0, R: 0 };
    this._last = { L: -Infinity, R: -Infinity };
  }

  /**
   * Steps the scheduler; `has(need)` tells whether a need is met. Returns the mishap that just started, or null.
   */
  update(dt, now, active, has) {
    for (const h of HALVES) this._away[h] = active && active !== h ? this._away[h] + dt : 0;
    if (!this.allowed || this.open) return null;
    for (const d of this.defs) {
      if (this.state[d.id] !== 'waiting' || !has(d.needs)) continue;
      if (this._away[d.half] < this.delay || now - this._last[d.half] < this.cooldown) continue;
      this.state[d.id] = 'open';
      this.open = d;
      this._last[d.half] = now;
      this.log.push({ id: d.id, half: d.half, at: now, active });
      return d;
    }
    return null;
  }

  /** Fixes the open mishap when `item` is its item; returns the fixed mishap or null. */
  fix(item, now) {
    if (!this.open || this.open.item !== item) return null;
    const d = this.open;
    this.state[d.id] = 'done';
    this.open = null;
    this.log.find(e => e.id === d.id).fixedAt = now;
    return d;
  }

  isOpen(id) {
    return this.state[id] === 'open';
  }

  happened(id) {
    return this.state[id] !== 'waiting';
  }
}
