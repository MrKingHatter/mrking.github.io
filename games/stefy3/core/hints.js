/**
 * hints.js - H: Mikkel names the nearest open problem and takes three steps; after NUDGE_AFTER_S without progress or a
 * Space/E press the key bar only draws her eye to H (no spoken hint), once per job; Space on Mikkel gets the same hint in
 * a line of his own (talk), and R says what the open job was (recall)
 */
import { boxOf, areaAt, areaName, dirWord, firstLeg } from './model.js';
import { refOfPlace } from './jobs.js';

// time to figure it out first (Mikkel, 3 Dec: 45 s was too short), then the key bar's H pulses
export const NUDGE_AFTER_S = 90;
// the very first nudge of the day comes sooner: an idle player at the start should not wait 90 s for any help
export const FIRST_NUDGE_AFTER_S = 40;
const STEPS_PX = 48;
const ICONS_S = 5;
// R pressed again within this long names the next open job; later, it starts again at the one H names
const RECALL_AGAIN_S = 8;

/**
 * A job's held line (`hintHeld`, `recallHeld`) names the thing of its first carried step: it fits only that step (blind
 * d3-3: "that guanciale, to the stove?" came with the plates in hand).
 */
export function heldLine(job, step, key) {
  if (!job[key] || !step?.thing) return null;
  return job.steps.find(s => s.thing)?.thing === step.thing ? job[key] : null;
}

export class Hints {
  constructor() {
    this.idle = 0;
    this.count = {};
    this.icons = null;
    this.fired = [];
    this.talks = {};
    this.recallIx = -1;
    this.recallAt = -Infinity;
    // the key bar's nudge: { job, teach } while it pulses; `teach` (the words "stuck?") only the first time ever
    this.nudge = null;
    this.nudged = new Set();
    this.taught = false;
  }

  /** The day has talk lines for Mikkel (the controls yard has none: Space on him stays a look). */
  canTalk(g) {
    return (g.day.jobs || []).some(j => j.talk);
  }

  /** Space on Mikkel: a hint for the job nearest to her, in one of his lines for it (they take turns). */
  talk(g) {
    if (!this.canTalk(g) || !g.m.mikkel.present) return false;
    g.keyHints.use('talk');
    const n = this.nearest(g) || this.nearest(g, true);
    if (!n) {
      this.idle = 0;
      g.say(this.porchWay(g, g.dusk?.hintLine() || g.day.noneHint || 'h_none'), 'reply', 'M');
      if (g.dusk?.phase === 'toPorch') this.showPorch(g);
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
    // a job whose opener is still being said is recalled only after it (Round 16: R cut Emma's request with "her tent by
    // the sea"): the line waits behind what is up and waiting
    // (a job whose thing is already in hand is answered at once: its held line is about what she is doing now)
    const inHands = (j) => {
      const th = g.jobs.nextStep(j)?.thing;
      return !!th && [g.m.mikkel.held, g.m.mikkel.carrying, g.m.stefy.carrying].includes(th);
    };
    const ready = g.jobs.openJobs().filter(j => j.recall && (!g.openerPending?.(j.id) || inHands(j)));
    const later = !ready.length;
    let open = later ? g.jobs.openJobs().filter(j => j.recall) : ready;
    if (!open.length) {
      if (g.dusk?.phase === 'toPorch' && g.lines.get('r_porch')) {
        g.keyHints.use('r');
        this.showPorch(g);
        return g.say(this.porchWay(g, 'r_porch'), 'reply', 'S');
      }
      if (g.day.noneRecall && !g.dusk?.phase) return g.say(g.day.noneRecall, 'reply', 'S');
      return g.bub.repeat();
    }
    g.keyHints.use('r');
    // R names first the job (and step) H names, the nearest one (blind L1-16: R said the lights while H said the pot);
    // R again soon after names the next open job
    const n = this.nearest(g, later);
    if (n && open.includes(n.job)) open = [n.job, ...open.filter(x => x !== n.job)];
    if (g.t - this.recallAt > RECALL_AGAIN_S) this.recallIx = -1;
    this.recallAt = g.t;
    this.recallIx = (this.recallIx + 1) % open.length;
    const j = open[this.recallIx];
    const last = j.recallLast && g.jobs.list.every(x => x === j || x.state === 'done');
    // its thing already in someone's hands: not "where did it go?", but where it goes (the held line)
    const st = this.stepOf(g, j);
    const k = g.m.mikkel;
    const inHand = st?.thing && [k.held, k.carrying, g.m.stefy.carrying].includes(st.thing);
    g.ev('recall', j.id);
    const held = inHand && (heldLine(j, st, 'recallHeld') || heldLine(j, st, 'hintHeld'));
    const id = held || (last ? j.recallLast : st?.recall || j.recall);
    return later ? g.bub.sayAfter(id, 'reply', 'S') : g.say(id, 'reply', 'S');
  }

  /** Space or E pressed, or job progress: the timer starts again. */
  reset() {
    this.idle = 0;
    this.nudge = null;
  }

  /** The banner names a step that is no longer the job's next one, or a thing other than the one he now holds (blind d3-2). */
  _iconsStale(g) {
    const ic = this.icons;
    // the porch at night: up until she sits down
    if (ic.porch) return g.dusk?.phase !== 'toPorch';
    const job = g.jobs.get(ic.job);
    if (!job || job.state !== 'open' || (job.anyOrder ? ic.step.done : g.jobs.nextStep(job) !== ic.step)) return true;
    const held = g.m.mikkel.held;
    return !!(ic.thing && held && held !== ic.thing);
  }

  /** A porch line at night with the way to the porch bench from her added (blind d3-3: nothing pointed to it). */
  porchWay(g, id) {
    const l = g.lines.get(id);
    const o = g.m.objects.get(g.porchId);
    if (!l || !o || (id !== 'h_porch' && id !== 'r_porch')) return id;
    const s = g.m.stefy;
    const dx = o.x + o.w / 2 - s.x;
    const dy = o.y + o.h - s.y;
    const near = Math.hypot(dx, dy) < 48;
    const v = firstLeg(g, { type: 'obj', id: g.porchId });
    const where = areaAt(g.m, o.x + o.w / 2, o.y + o.h - 1);
    const to = where ? `, to ${areaName(g.m, where).replace(/^the /, '')}` : '';
    return { ...l, text: `${l.text} ${near ? 'Right here.' : `Go ${dirWord(v.dx, v.dy)}${to}.`}` };
  }

  /** Night: the day's last step is the porch bench; its banner (with the way to it) stays up until she sits (blind d3-3). */
  showPorch(g) {
    if (!g.m.objects.get(g.porchId)) return;
    this.icons = { thing: null, place: g.porchId, who: 'S', job: null, step: null, porch: true, until: Infinity };
  }

  /** The step of an open job H and R are about: of a job of either order, the one for the thing she holds, else the next. */
  stepOf(g, j) {
    const c = g.m.stefy.carrying;
    return (j.anyOrder && c && j.steps.find(x => !x.done && x.thing === c)) || g.jobs.nextStep(j);
  }

  /**
   * The open job nearest to her and where its next step is (not one whose opener is still being said, unless `pending`).
   * `fresh` (H): of two open jobs the one named fewer times wins, so presses take turns (blind D9-full-02: H named only
   * his wrench while her own guest was open and lost).
   */
  nearest(g, pending = false, fresh = false) {
    const s = g.m.stefy;
    let best = null;
    for (const j of g.jobs.openJobs()) {
      if (!pending && g.openerPending?.(j.id)) continue;
      // a job of either order: the plant she holds is its step now (blind d4-1b: "pillow" while she held the rose)
      const st = this.stepOf(g, j);
      if (!st) continue;
      const firstRef = st.thing && !(g.m.objects.get(st.thing)?.heldBy) ? { type: 'obj', id: st.thing } : refOfPlace(st.place, g.m);
      const b = boxOf(g.m, firstRef);
      if (!b) continue;
      const d = Math.hypot(b.x + b.w / 2 - s.x, b.y + b.h - s.y);
      // what she carries outranks distance: its own job is the one H is about
      const mine = !!s.carrying && st.thing === s.carrying;
      const n = fresh ? this.count[j.id] || 0 : 0;
      if (!best || (mine && !best.mine) || (mine === best.mine && (n !== best.n ? n < best.n : d < best.d))) {
        best = { job: j, step: st, ref: firstRef, d, n, mine, x: b.x + b.w / 2, y: b.y + b.h };
      }
    }
    return best;
  }

  update(g, dt, paused) {
    if (this.icons && (g.t > this.icons.until || this._iconsStale(g))) this.icons = null;
    if (paused) return;
    const nj = this.nudge && g.jobs.get(this.nudge.job);
    if (this.nudge && (nj ? nj.state !== 'open' : g.jobs.openJobs().length > 0)) this.nudge = null;
    this.idle += dt;
    // the nudge waits while a story or needed line is up or waiting (Round 16), and comes once the bubbles are quiet
    if (this.idle < (this.taught ? NUDGE_AFTER_S : FIRST_NUDGE_AFTER_S) || this.nudge || g.bub?.talking) return;
    const n = this.nearest(g);
    // with no job open (she has not found reception yet) H still helps: its line says where to go
    const key = n ? n.job.id : 'none:' + g.beats.fired.size;
    if (this.nudged.has(key) || (!n && g.dusk?.active)) return;
    this.nudged.add(key);
    this.nudge = { job: key, teach: !this.taught, t: g.t };
    this.taught = true;
    g.ev('nudge', key);
  }

  /** Gives the hint now (H, or talk with its own line); the first H with him there teaches talking to him. */
  fire(g, why, lineId = null) {
    this.idle = 0;
    this.nudge = null;
    const k = g.m.mikkel;
    // a job still being asked for: its hint waits behind the request (Round 16)
    const ready = this.nearest(g, false, why === 'key');
    const n = ready || this.nearest(g, true, why === 'key');
    if (!n) {
      // waiting for the nap: its lead-in, not "nothing yet" (blind D9-full-03/04: H after the boulder said nothing new)
      const napId = g.nap?.phase === 'settle' ? g.beats?.list.find(b => b.nap)?.say?.[0] : null;
      const noneId = (napId && g.lines.get(napId) ? napId : null) || g.dusk?.hintLine() || g.day.noneHint || (k.present || !g.lines.get('h_none_s') ? 'h_none' : 'h_none_s');
      g.say(this.porchWay(g, noneId), 'hint', k.present ? 'M' : 'S');
      if (why === 'key') g.bub.markHint(noneId);
      if (g.dusk?.phase === 'toPorch') this.showPorch(g);
      return null;
    }
    const id = n.job.id;
    this.count[id] = (this.count[id] || 0) + 1;
    // the thing already in someone's hands: the hint names where it goes, not where it lies
    const inHand = n.step.thing && [k.held, k.carrying, g.m.stefy.carrying].includes(n.step.thing);
    const hintId = lineId || (inHand && heldLine(n.job, n.step, 'hintHeld')) || n.step.hint || n.job.hint;
    if (ready) g.say(hintId, 'reply', k.present ? 'M' : 'S');
    else g.bub.sayAfter(hintId, 'reply', k.present ? 'M' : 'S');
    // H's answer is drawn as a hint, not as one of his lines (Space on him, `talk`, stays his own words)
    if (why === 'key') g.bub.markHint(hintId);
    if (why === 'key' && k.present && this.canTalk(g)) g.keyHints.show('talk');
    const st = n.step;
    // every H shows the banner (blind d3-2: the first presses showed only a line that might still be waiting its turn)
    this.icons = { thing: st.thing || null, place: st.place, who: st.who, job: id, step: st, until: g.t + ICONS_S };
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
