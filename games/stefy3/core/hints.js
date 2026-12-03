/**
 * hints.js - after 45 s without progress or a Space/E press, Mikkel names the nearest open problem and takes three steps;
 * Space on Mikkel gets the same hint in a line of his own (talk), and R says what the open job was (recall)
 */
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
    this.talks = {};
    this.recallIx = -1;
  }

  /** The day has talk lines for Mikkel (the controls yard has none: Space on him stays a look). */
  canTalk(g) {
    return (g.day.jobs || []).some(j => j.talk);
  }

  /** Space on Mikkel: a hint for the job nearest to her, in one of his lines for it (they take turns). */
  talk(g) {
    if (!this.canTalk(g) || !g.m.mikkel.present) return false;
    g.keyHints.use('talk');
    const n = this.nearest(g);
    if (!n) {
      this.idle = 0;
      g.say(g.dusk?.hintLine() || 'h_none', 'reply', 'M');
      return true;
    }
    const id = n.job.id;
    // a job without talk lines falls back to its plain hint
    if (!n.job.talk) {
      this.fire(g, 'talk');
      return true;
    }
    this.talks[id] = (this.talks[id] ?? -1) + 1;
    this.fire(g, 'talk', n.job.talk[this.talks[id] % n.job.talk.length]);
    return true;
  }

  /** R: what the open job is, in her words (two open: they take turns; the last of the day says so), else the last line. */
  recall(g) {
    const open = g.jobs.openJobs().filter(j => j.recall);
    if (!open.length) {
      if (g.dusk?.phase === 'toPorch' && g.lines.get('r_porch')) {
        g.keyHints.use('r');
        return g.say('r_porch', 'reply', 'S');
      }
      return g.bub.repeat();
    }
    g.keyHints.use('r');
    this.recallIx = (this.recallIx + 1) % open.length;
    const j = open[this.recallIx];
    const last = j.recallLast && g.jobs.list.every(x => x === j || x.state === 'done');
    g.ev('recall', j.id);
    return g.say(last ? j.recallLast : j.recall, 'reply', 'S');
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

  /** Gives the hint now (H, the idle timer, or talk with its own line); the first idle hint teaches talking to him. */
  fire(g, why, lineId = null) {
    this.idle = 0;
    const k = g.m.mikkel;
    const n = this.nearest(g);
    if (!n) {
      g.say(g.dusk?.hintLine() || (k.present || !g.lines.get('h_none_s') ? 'h_none' : 'h_none_s'), 'hint', k.present ? 'M' : 'S');
      return null;
    }
    const id = n.job.id;
    this.count[id] = (this.count[id] || 0) + 1;
    g.say(lineId || n.job.hint, why === 'idle' ? 'hint' : 'reply', k.present ? 'M' : 'S');
    if (why === 'idle' && k.present && this.canTalk(g)) g.keyHints.show('talk');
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
