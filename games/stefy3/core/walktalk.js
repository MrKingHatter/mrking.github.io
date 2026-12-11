/**
 * walktalk.js - walk-and-talk: while she walks with Mikkel beside her in view, a short line about where they are (the
 * pool in data/walktalk.js: by area, speaker, day and time of day). Game time only, its own seeded picks, saved so a
 * reload does not replay the day's lines.
 */
import { Rng } from './rng.js';
import { areaAt } from './model.js';
import { fitsDone } from './lines.js';
import { BUDGET } from '../data/pacing.js';

// walking together (s) before the first line of the day and between lines
export const WALK_GAP_S = 25;
// a line that could not be said (a bubble came first) is tried again after this much more walking
const RETRY_S = 4;
// lines per stay in one area, and per area per day
export const VISIT_MAX = 3;
export const AREA_DAY_MAX = 5;
// he is "with her" within this many px
const WITH_PX = 110;
// a beat fired this recently has the stage
const STAGE_S = 5;
// a speaker is not given two lines in a row more than this often (otherwise the other one speaks)
const SAME_SPEAKER_MAX = 1;

export class WalkTalk {
  /** @param {object[]} lines - every walktalk line ({ id, who, text, area, day, time }) */
  constructor(lines, seed = 1) {
    this.lines = lines;
    this.rng = new Rng((seed ^ 0x57a1c) >>> 0);
    this.used = new Set();
    this.byArea = {};
    this.walked = 0;
    this.need = WALK_GAP_S;
    this.area = null;
    this.visit = 0;
    this.last = null;
    this.run = 0;
  }

  /** What a save keeps: the lines said and the picker's state. */
  save() {
    return { used: [...this.used], byArea: { ...this.byArea }, rng: this.rng.state, last: this.last, run: this.run };
  }

  restore(d) {
    if (!d) return;
    this.used = new Set(d.used || []);
    this.byArea = { ...(d.byArea || {}) };
    if (d.rng !== undefined) this.rng.state = d.rng >>> 0;
    this.last = d.last || null;
    this.run = d.run || 0;
  }

  /** A quiet moment for a line: nothing up, no hint, modal, nap, dusk, order or work, and no beat just fired. */
  _quiet(g) {
    const m = g.m;
    const s = m.stefy;
    const k = m.mikkel;
    if (g.finished || g.modal || g.nap.phase !== null || g.dusk.phase || g.dusk.active) return false;
    if (g.bub.busy || g.keyHints.active.size > 0) return false;
    if (g.bub.records.filter(r => r.start > g.t - 60).length > BUDGET.newBubblesPer60s - 3) return false;
    if (s.sit || s.busy || s.pose || k.order || k.pending) return false;
    const fired = Object.values(g.beats.firedAt || {});
    return !fired.some(t => t > 0 && g.t - t < STAGE_S);
  }

  /** Mikkel is with her: here, in view, close. */
  _together(g) {
    const m = g.m;
    const k = m.mikkel;
    if (!k.present || k.visible === false || !g.onScreen(k)) return false;
    return Math.hypot(k.x - m.stefy.x, k.y - m.stefy.y) <= WITH_PX;
  }

  /**
   * One frame. `moved`: the pixels she walked this frame. The walking counts only together, quiet or not; a line comes
   * when the gap is walked and the moment is quiet.
   */
  update(g, dt, moved) {
    const m = g.m;
    const area = areaAt(m, m.stefy.x, m.stefy.y);
    if (area !== this.area) {
      this.area = area;
      this.visit = 0;
    }
    if (!area || moved <= 0 || !this._together(g)) return;
    this.walked += dt;
    if (this.walked < this.need || this.visit >= VISIT_MAX || (this.byArea[area] || 0) >= AREA_DAY_MAX) return;
    if (!this._quiet(g)) return;
    const l = this._pick(g, area);
    if (!l) {
      this.need = this.walked + RETRY_S;
      return;
    }
    if (!g.say(l.id, 'walktalk', l.who)) {
      this.need = this.walked + RETRY_S;
      return;
    }
    this.used.add(l.id);
    this.byArea[area] = (this.byArea[area] || 0) + 1;
    this.visit++;
    this.run = l.who === this.last ? this.run + 1 : 1;
    this.last = l.who;
    this.walked = 0;
    this.need = WALK_GAP_S;
  }

  /** An unused line that fits here and now: the day's own first, then any-day; the other speaker after a run. */
  _pick(g, area) {
    // day 6's dark night shift: only the day's own lines (dS/dM, "Dark lawn. Torch, Mikkel."), never a lit dusk's or a daytime's
    const dark = (g.time === 'dusk' || g.time === 'night') && !g.eveLit;
    const eve = g.eveLit;
    const day = g.day.day;
    // a line tied to a job (day 4's rain lines wait for the storm: data/lines-pools.js weather) fits only then
    const done = g._doneSteps?.() || g.m.done;
    let pool = this.lines.filter(l => l.area === area && !this.used.has(l.id) && (l.day === null || l.day === day) && fitsDone(l, done) &&
      (dark ? !l.time : !l.time || l.time === (eve ? 'eve' : 'day')));
    if (this.run >= SAME_SPEAKER_MAX && this.last) {
      const other = pool.filter(l => l.who !== this.last);
      if (other.length) pool = other;
    }
    // the day's own line about 2 in 5 times; the rest are the any-day lines
    const own = pool.filter(l => l.day === day);
    const rest = pool.filter(l => l.day !== day);
    const best = own.length && (!rest.length || this.rng.next() < 0.4) ? own : rest;
    return best.length ? best[this.rng.int(best.length)] : null;
  }
}
