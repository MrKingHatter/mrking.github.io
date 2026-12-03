/** daytime.js - the day's beats (gate 2 §3), the noon nap and the dusk: lights on, the pan, the guest book, the porch */
import { readTime } from '../data/pacing.js';
import { boxOf, areaAt } from './model.js';
import { isGradeTime } from '../gfx/grade.js';

const T = 16;
// the noon nap: 30 s from dozing off to waking (plan 2.2), the first DOZE_S on the map before the dream fades in
const NAP_S = 30;
const DOZE_S = 1.5;
export const NAP_KEYS = [{ key: 'Space/Esc', text: 'wake up' }];

/**
 * Steps the time of day (a beat's `time`: 'morning' | 'noon' | 'dusk' | 'night' | 'storm', or any registered grade set);
 * an unknown time throws, so a typo in a day's data fails at once instead of grading as noon.
 */
export function stepTime(g, time) {
  if (!isGradeTime(time)) throw new Error(`unknown time of day ${time}`);
  if (g.time !== time) g.setTime(time);
}

export class Beats {
  constructor(day) {
    this.list = day.beats;
    this.fired = new Set();
    this.firedAt = {};
    this.areaT = 0;
    this.movedAt = null;
  }

  /** A beat she brought on (a job, a held thing, a place, the nap) fired after t (bubble clock): a line from t is stale. */
  passedSince(t) {
    return this.movedAt !== null && this.movedAt > t;
  }

  _ready(g, b) {
    const on = b.on;
    if (on.unless && this.fired.has(on.unless)) return false;
    if (on.napped && !g.nap?.done) return false;
    if (on.start) return true;
    if (on.job) return g.m.done.has(on.job);
    if (on.jobs) return on.jobs.every(j => g.m.done.has(j));
    if (on.after) {
      if (!this.fired.has(on.after)) return false;
      const since = g.t - this.firedAt[on.after];
      if (on.orAfter && since >= on.orAfter) return true;
      if (on.held && g.m.mikkel.held !== on.held) return false;
      if (on.free && g.m.mikkel.held === on.free) return false;
      if (on.area) {
        if (areaAt(g.m, g.m.stefy.x, g.m.stefy.y) !== on.area) return false;
        this.areaT = (this.areaT || 0);
        return since >= (on.wait || 0) && (g.touched.size > 0 || this._inAreaFor(g, on));
      }
      return since >= (on.wait || 0);
    }
    return false;
  }

  _inAreaFor(g, on) {
    this.areaT += g.dt;
    return this.areaT >= (on.wait || 0);
  }

  update(g) {
    for (const b of this.list) {
      if (this.fired.has(b.id)) continue;
      if (!this._ready(g, b)) continue;
      this.fire(g, b);
    }
  }

  fire(g, b) {
    this.fired.add(b.id);
    this.firedAt[b.id] = g.t;
    const on = b.on;
    // the dusk is no new job: what was said just before it still shows
    if (!b.dusk && (on.job || on.jobs || on.held || on.free || on.area || on.napped)) this.movedAt = g.bub.t;
    if (b.time) stepTime(g, b.time);
    if (b.sfx) g.sfx(b.sfx);
    for (const who of b.spawn || []) g.spawn(who);
    for (const id of b.show || []) {
      const o = g.m.objects.get(id);
      if (o) o.visible = true;
    }
    for (const id of b.say || []) g.say(id, 'needed', g.lineWho(id));
    for (const j of b.open || []) g.jobs.openJob(j);
    if (b.keyHint && (!b.hintIfHeld || g.m.mikkel.held === b.hintIfHeld)) g.keyHints.show(b.keyHint);
    if (b.glow) g.glow = { id: b.glow, until: g.t + 6 };
    if (b.dusk) g.dusk.start(g);
    if (b.nap) g.nap.start(g, b.nap);
    g.ev('beat', b.id);
  }
}

/**
 * The noon nap (plan 2.2 day flow, step 4): once the camp is quiet she and Mikkel doze off where they stand, the dream
 * plays (scenes/nap.js shows it) and both wake after NAP_S seconds, or at once on Space / Esc.
 * phase: null | 'settle' (waiting for a quiet camp) | 'doze' | 'dream'; `done` once they woke.
 */
export class Nap {
  constructor() {
    this.phase = null;
    this.dream = null;
    this.t = 0;
    this.done = false;
  }

  start(g, dream) {
    this.phase = 'settle';
    this.dream = dream;
    this.t = 0;
  }

  _quiet(g) {
    const s = g.m.stefy;
    const k = g.m.mikkel;
    return !g.bub.current && !g.modal && !g.dusk.phase && !g.jobs.disasters.length && !s.pose && !s.busy
      && !k.order && !k.pending && !k.script && !k.pose;
  }

  _doze(g) {
    this.phase = 'doze';
    this.t = 0;
    const s = g.m.stefy;
    const k = g.m.mikkel;
    s.pose = 'nap';
    if (k.present) {
      k.pose = 'nap';
      k.path = null;
    }
    const nap = this;
    g.modal = {
      kind: 'nap',
      input(inp) {
        if (inp.space || inp.esc) nap.wake(g, true);
      },
      keybar() {
        return NAP_KEYS;
      },
    };
    g.ev('nap', this.dream);
  }

  wake(g, skipped = false) {
    if (this.phase !== 'doze' && this.phase !== 'dream') return;
    this.phase = null;
    this.done = true;
    const s = g.m.stefy;
    const k = g.m.mikkel;
    if (s.pose === 'nap') s.pose = null;
    if (k.pose === 'nap') k.pose = null;
    if (g.modal?.kind === 'nap') g.modal = null;
    g.hints.reset();
    g.ev('nap-done', skipped ? 'skipped' : 'slept');
  }

  update(g, dt) {
    if (!this.phase) return;
    this.t += dt;
    if (this.phase === 'settle') {
      if (this._quiet(g)) this._doze(g);
      return;
    }
    if (this.phase === 'doze' && this.t >= DOZE_S) {
      this.phase = 'dream';
      g.ev('dream', this.dream);
      return;
    }
    if (this.phase === 'dream' && this.t >= NAP_S) this.wake(g);
  }
}

export class Dusk {
  constructor(day) {
    this.day = day;
    this.phase = null;
    this.t = 0;
    this.stop = 0;
    this.cam = null;
  }

  start(g) {
    this.phase = 'lightsOn';
    this.t = 0;
    g.setTime('dusk');
    g.say('b_dusk', 'needed', 'S');
    g.save('dusk');
  }

  hintLine() {
    return this.phase === 'toPorch' ? 'h_porch' : null;
  }

  get active() {
    return !!this.phase && this.phase !== 'toPorch';
  }

  /** Space / Esc while the dusk runs; returns true when it used the key. */
  key(g, key) {
    if (this.phase === 'pan') {
      if (key === 'esc') {
        this._endPan(g);
        return true;
      }
      if (key === 'space') {
        this._nextStop(g);
        return true;
      }
    }
    if (this.phase === 'book' && key === 'space') {
      this.phase = 'toPorch';
      g.setTime('night');
      g.say(this.day.duskLine, 'needed', 'M');
      g.ev('book-closed');
      return true;
    }
    if ((this.phase === 'porch' || this.phase === 'card') && key === 'space') {
      this._nextPorch(g);
      return true;
    }
    if (this.phase === 'end' && key === 'space') {
      g.finishDay();
      return true;
    }
    return this.phase === 'pan' || this.phase === 'book' || this.phase === 'porch' || this.phase === 'card' || this.phase === 'end';
  }

  _stopTarget(g, s) {
    const ref = s.obj ? { type: 'obj', id: s.obj } : { type: 'zone', id: s.zone };
    const b = boxOf(g.m, ref);
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  }

  _nextStop(g) {
    this.stop++;
    this.t = 0;
    if (this.stop >= this.day.pan.length) {
      this._endPan(g);
      return;
    }
    const s = this.day.pan[this.stop];
    this.cam = this._stopTarget(g, s);
    // the caption is about the stop's thing: its bubble keeps off it
    g.say(s.say, 'needed', 'S', { ...this.cam, about: s.obj ? { type: 'obj', id: s.obj } : { type: 'zone', id: s.zone } });
  }

  _endPan(g) {
    this.phase = 'book';
    this.cam = null;
    this.t = 0;
    g.sfx?.('stamp');
    g.ev('pan-done');
  }

  /** She sat on the porch bench at dusk. */
  sit(g) {
    if (this.phase !== 'toPorch') return false;
    this.phase = 'porch';
    this.porchIx = 0;
    g.box(this.day.porch[0]);
    g.save('porch');
    return true;
  }

  _nextPorch(g) {
    this.porchIx++;
    if (this.phase === 'porch' && this.porchIx < this.day.porch.length) {
      g.box(this.day.porch[this.porchIx]);
      return;
    }
    if (this.phase === 'porch') {
      this.phase = 'card';
      g.box(null, { card: this.day.nickname });
      return;
    }
    this.phase = 'end';
    g.box(null);
    g.save('porch');
    g.ev('day-end');
  }

  update(g, dt) {
    if (!this.phase) return;
    this.t += dt;
    if (this.phase === 'lightsOn' && this.t >= 2.5 && !g.bub.current) {
      this.phase = 'pan';
      this.stop = -1;
      this._nextStop(g);
      return;
    }
    if (this.phase === 'pan') {
      const s = this.day.pan[this.stop];
      const line = g.lines.get(s.say);
      if (this.t >= readTime(line.text) + 0.6) this._nextStop(g);
    }
  }

  porchSpot(g) {
    const o = g.m.objects.get('porch');
    return { x: o.x + o.w / 2, y: o.y + o.h + 4 * T / 16 };
  }
}
