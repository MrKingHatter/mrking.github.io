/** hints.js - H: a spoken hint about the nearest open problem, general first, then with its place; R recalls the job */
// The first H on a job says the job's `gist` (what kind of problem, no place), the next H the job's own hint with its
// place and the way there from her ("Go left, to the beach."); no banner, no arrow (Mikkel, 10 Dec: the GUI hinting what is
// next was handholding). After NUDGE_AFTER_S without
// progress or a Space/E press the key bar only draws her eye to H, once per job; Space on Mikkel gets a hint in a line of
// his own (talk), and R says what the open job was (recall).
import { boxOf, areaAt, areaName, dirWord, firstLeg } from './model.js';
import { refOfPlace } from './jobs.js';
import { gistOf } from '../data/gists.js';
import { line } from '../data/line.js';

// time to figure it out first (Mikkel, 3 Dec: 45 s was too short), then the key bar's H pulses
export const NUDGE_AFTER_S = 90;
// the very first nudge of the day comes sooner: an idle player at the start should not wait 90 s for any help
export const FIRST_NUDGE_AFTER_S = 40;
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
    // H presses per job: the first gets the general line
    this.asked = {};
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
      const w = this.waiting(g);
      g.say(w ? w.gist : this.porchWay(g, g.dusk?.hintLine() || g.day.noneHint || 'h_none'), 'reply', 'M');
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
    // a job with its ask in the notebook is recalled at once: R says that ask itself, with its step
    const ready = g.jobs.openJobs().filter(j => !g.openerPending?.(j.id) || inHands(j) || !!j.ask);
    const later = !ready.length;
    let open = later ? g.jobs.openJobs() : ready;
    if (!open.length) {
      // the rent due or in her hand: its step, as the notebook names it
      if (g.rent && (g.rent.phase === 'due' || g.rent.phase === 'held')) {
        g.keyHints.use('r');
        return g.say(line('r_rent', 'S', g.rent.note(), { kind: 'work' }), 'reply', 'S');
      }
      if (g.dusk?.phase === 'toPorch' && g.lines.get('r_porch')) {
        g.keyHints.use('r');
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
    // the ask in her words and the step as the notebook names it (core/notebook.js)
    const said = g.notebook ? g.notebook.recallLine(j, st, id) : id;
    return later ? g.bub.sayAfter(said, 'reply', 'S') : g.say(said, 'reply', 'S');
  }

  /** Space or E pressed, or job progress: the timer starts again. */
  reset() {
    this.idle = 0;
    this.nudge = null;
  }

  /** A porch line at night (H or R only) with the way to the porch bench from her added (blind d3-3: nothing pointed to it). */
  porchWay(g, id) {
    if (id !== 'h_porch' && id !== 'r_porch') return id;
    return this.wayLine(g, id, { type: 'obj', id: g.porchId });
  }

  /**
   * A line with the way to `ref` from her added: "Go <first leg>, to <area>." or "Right here." (the porch line at night, and
   * every H answer after a job's gist: blind P2-full-23/25/26, the second H named a place she could not place).
   */
  wayLine(g, id, ref) {
    const l = g.lines.get(id);
    const b = boxOf(g.m, ref);
    if (!l || !b) return id;
    const s = g.m.stefy;
    const cx = b.x + b.w / 2;
    const near = Math.hypot(cx - s.x, b.y + b.h - s.y) < 48;
    const v = firstLeg(g, ref);
    const where = areaAt(g.m, cx, b.y + b.h - 1);
    const to = where ? `, to ${areaName(g.m, where).replace(/^the /, '')}` : '';
    return { ...l, text: `${l.text} ${near ? 'Right here.' : `Go ${dirWord(v.dx, v.dy)}${to}.`}` };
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
      // a step with no place of its own (the festa invites: anyone not yet asked) is still open: H names its problem, with no
      // way to add (P3-full-16/17: skipping it made H say "Nothing open" with three invites left)
      const b = boxOf(g.m, firstRef);
      const d = b ? Math.hypot(b.x + b.w / 2 - s.x, b.y + b.h - s.y) : Infinity;
      // what she carries outranks distance: its own job is the one H is about
      const mine = !!s.carrying && st.thing === s.carrying;
      const n = fresh ? this.count[j.id] || 0 : 0;
      if (!best || (mine && !best.mine) || (mine === best.mine && (n !== best.n ? n < best.n : d < best.d))) {
        best = { job: j, step: st, ref: b ? firstRef : null, d, n, mine, x: b ? b.x + b.w / 2 : s.x, y: b ? b.y + b.h : s.y };
      }
    }
    return best;
  }

  /**
   * A problem the day has before its job opens (a day feature's `waitHint`: day 2, Pingu is taken only once she visits Joel
   * at his pitch): { key, gist, hint, ref }. Its first H says the gist, the next the hint with the way (P3-full-03/04: H
   * said "Something will break soon" while the day waited for her).
   */
  waiting(g) {
    if (g.dusk?.phase) return null;
    for (const f of g.features || []) {
      const w = f.waitHint?.(g);
      if (w && g.lines.get(w.gist) && g.lines.get(w.hint)) return w;
    }
    return null;
  }

  fireWaiting(g, w) {
    const k = g.m.mikkel;
    this.asked[w.key] = (this.asked[w.key] || 0) + 1;
    const general = this.asked[w.key] === 1;
    const id = general ? w.gist : w.hint;
    g.say(general ? id : this.wayLine(g, id, w.ref), 'reply', k.present ? 'M' : 'S');
    g.bub.markHint(id);
    const b = boxOf(g.m, w.ref);
    this.fired.push({ t: g.t, job: w.key, why: 'key', line: id, general, way: null, area: b ? areaAt(g.m, b.x + b.w / 2, b.y + b.h - 1) : null,
      thing: null, place: w.ref?.id || null, from: k.present ? { x: k.x, y: k.y } : null, to: b ? { x: b.x + b.w / 2, y: b.y + b.h } : null });
    g.ev('hint', w.key);
    return null;
  }

  update(g, dt, paused) {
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
      // the rent due or in her hand: H says its step, as R and the notebook do
      if (g.rent && (g.rent.phase === 'due' || g.rent.phase === 'held')) {
        g.say(line('h_rent', 'S', g.rent.note(), { kind: 'work' }), 'hint', 'S');
        return null;
      }
      const w = why === 'key' && this.waiting(g);
      if (w) return this.fireWaiting(g, w);
      const noneId = g.dusk?.hintLine() || g.day.noneHint || (k.present || !g.lines.get('h_none_s') ? 'h_none' : 'h_none_s');
      g.say(this.porchWay(g, noneId), 'hint', k.present ? 'M' : 'S');
      if (why === 'key') g.bub.markHint(noneId);
      return null;
    }
    const id = n.job.id;
    this.count[id] = (this.count[id] || 0) + 1;
    // H's first answer on a job is general, what kind of problem it is (Mikkel, 10 Dec: "A guest is here, let's go see if
    // they need our help"); H again on it names the place
    if (why === 'key') this.asked[id] = (this.asked[id] || 0) + 1;
    const gist = gistOf(id);
    const general = why === 'key' && !lineId && !!gist && !!g.lines.get(gist) && this.asked[id] === 1;
    // the thing already in someone's hands: the hint names where it goes, not where it lies
    const inHand = n.step.thing && [k.held, k.carrying, g.m.stefy.carrying].includes(n.step.thing);
    const hintId = lineId || (general && gist) || (inHand && heldLine(n.job, n.step, 'hintHeld')) || n.step.hint || n.job.hint;
    // H after the gist adds the way there from her (the first H stays the gist; talk and R stay as they are)
    const said = why === 'key' && !lineId && !general ? this.wayLine(g, hintId, n.ref) : hintId;
    if (ready) g.say(said, 'reply', k.present ? 'M' : 'S');
    else g.bub.sayAfter(said, 'reply', k.present ? 'M' : 'S');
    // H's answer is drawn as a hint, not as one of his lines (Space on him, `talk`, stays his own words)
    if (why === 'key') g.bub.markHint(hintId);
    if (why === 'key' && k.present && this.canTalk(g)) g.keyHints.show('talk');
    const st = n.step;
    const rec = { t: g.t, job: id, why, line: hintId, general, way: typeof said === 'object' ? said.text : null, area: areaAt(g.m, n.x, n.y), thing: st.thing || null, place: st.place,
      from: k.present ? { x: k.x, y: k.y } : null, to: { x: n.x, y: n.y } };
    this.fired.push(rec);
    g.ev('hint', id);
    return rec;
  }
}
