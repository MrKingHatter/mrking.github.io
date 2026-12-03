/** hints.js - after 45 s without progress or a Space/E press, Mikkel names the nearest open problem and takes three steps */
import { boxOf, areaAt } from './model.js';
import { refOfPlace } from './jobs.js';

export const HINT_AFTER_S = 45;
const STEPS_PX = 48;
const ICONS_S = 5;

export class Hints {
  constructor() {
    this.idle = 0;
    this.count = {};
    this.icons = null;
    this.fired = [];
  }

  /** Space or E pressed, or job progress: the timer starts again. */
  reset() {
    this.idle = 0;
  }

  /** The open job nearest to her and where its next step is. */
  nearest(g) {
    const s = g.m.stefy;
    let best = null;
    for (const j of g.jobs.openJobs()) {
      const st = g.jobs.nextStep(j);
      if (!st) continue;
      const firstRef = st.thing && !(g.m.objects.get(st.thing)?.heldBy) ? { type: 'obj', id: st.thing } : refOfPlace(st.place, g.m);
      const b = boxOf(g.m, firstRef);
      if (!b) continue;
      const d = Math.hypot(b.x + b.w / 2 - s.x, b.y + b.h - s.y);
      if (!best || d < best.d) best = { job: j, step: st, ref: firstRef, d, x: b.x + b.w / 2, y: b.y + b.h };
    }
    return best;
  }

  update(g, dt, paused) {
    if (this.icons && g.t > this.icons.until) this.icons = null;
    if (paused) return;
    this.idle += dt;
    if (this.idle >= HINT_AFTER_S) this.fire(g, 'idle');
  }

  /** Gives the hint now (H, or the idle timer). */
  fire(g, why) {
    this.idle = 0;
    const k = g.m.mikkel;
    const n = this.nearest(g);
    if (!n) {
      g.say(g.dusk?.hintLine() || 'h_none', 'hint', k.present ? 'M' : 'S');
      return null;
    }
    const id = n.job.id;
    this.count[id] = (this.count[id] || 0) + 1;
    g.say(n.job.hint, why === 'key' ? 'reply' : 'hint', k.present ? 'M' : 'S');
    const st = n.step;
    if (this.count[id] >= 2) {
      this.icons = { thing: st.thing || null, place: st.place, who: st.who, job: id, until: g.t + ICONS_S };
    }
    const rec = { t: g.t, job: id, why, area: areaAt(g.m, n.x, n.y), thing: st.thing || null, place: st.place,
      from: k.present ? { x: k.x, y: k.y } : null, to: { x: n.x, y: n.y } };
    if (k.present && !k.order) {
      const d = Math.hypot(n.x - k.x, n.y - k.y) || 1;
      const step = Math.min(STEPS_PX, d);
      k.script = { x: k.x + ((n.x - k.x) / d) * step, y: k.y + ((n.y - k.y) / d) * step };
      rec.stepTo = { ...k.script };
    }
    this.fired.push(rec);
    g.ev('hint', id);
    return rec;
  }
}
