/** game.js - one camp (day 1 or the controls yard): the state, the order of updates and the hooks every module calls */
import { createModel, rebuildMask, areaAt, standPoint, sameRef, boxOf, distToBox, REACH, parkFree, parkSpot } from './model.js';
import { Bubbles } from './bubbles.js';
import { Jobs } from './jobs.js';
import { Lines } from './lines.js';
import { Rng } from './rng.js';
import { WalkTalk } from './walktalk.js';
import { FLAVOURED, flavourFor, LEAD_LINES } from '../data/flavour.js';
import { leadFeature } from './lead.js';
import { siestaFeature } from './siesta.js';
import { Targeting } from './targeting.js';
import { pressE, pressQ, updateMikkel, clearHeld } from './orders.js';
import { pressSpace, updateStefy, sitOn, standUp } from './actions.js';
import { walkStefy, walkPerson, stepOutOfSolid, makeRoom, stillFor } from './walk.js';
import { busyRead } from './keybar.js';
import { nearestWalkable } from './nav.js';
import { tentKey } from './pitches.js';
import { Hints } from './hints.js';
import { KeyHints } from './keyhints.js';
import { Beats, Dusk, timeFade } from './daytime.js';
import { Rent } from './rent.js';
import { Notebook } from './notebook.js';
import { Guests, pitchSpot } from './checkin.js';
import { ledgerStart, FIXTURES } from '../data/ledger.js';
import { snapshot, writeSave } from './save.js';
import { WORK_LINES, REFUSALS } from '../data/refusals.js';
import { GIST_LINES } from '../data/gists.js';
import { BUDGET } from '../data/pacing.js';
import { CAM_BIAS, CAM_SOUTH, KEYBAR_Y, speakerName } from './linebox.js';

const T = 16;
const VIEW_W = 320;
const VIEW_H = 180;
// an ambient line is said at the first quiet bubble this long after the moment it fits, else it waits for the next
const AMBIENT_WINDOW_S = 12;
// a job's lines (her step, its reply, the done line) come up to a step's length before the beat the job brings on, and
// belong to that beat's moment
const MOMENT_GRACE_S = 4;
// a job's done line belongs to the moment it got done: not shown (or no longer up) this long after, nor once a later job
// got done
const DONE_FRESH_S = 6;
// a job done a moment after another still gets its line (they queue); one done much later makes the earlier line stale
const DONE_GAP_S = 3;
// where a guest sent off (Ciao bølle) waits: just inside the gate, below the arch, in view from reception (tiles)
const GATE_WAIT = [32, 5.5];
// pushing into the edge of the walkable ground this long shows "no way through" over her, for EDGE_SHOW_S (day 2 on)
const EDGE_PUSH_S = 0.4;
export const EDGE_SHOW_S = 1.5;
// night, the walk to the porch bench: it takes the outline this far past her reach
const PORCH_GIVE_PX = 12;


export class CampGame {
  /**
   * @param {{ data: object, storage: Storage, seed?: number, sfx?: Function, features?: object[], save?: object }} o
   * data: { map, objects, people, zones, day, lines: object[][] }
   */
  constructor(o) {
    this.data = o.data;
    this.day = o.data.day;
    this.storage = o.storage;
    this.seed = o.seed ?? 1;
    this.rng = new Rng(this.seed);
    this._sfx = o.sfx || (() => {});
    this.t = 0;
    this.dt = 0;
    this.m = createModel(o.data);
    // a footprint made solid under a body (a tent, the stage) steps it out to open ground
    this.m.afterMask = (before) => stepOutOfSolid(this.m, before);
    // the voice pass's flavour (data/flavour.js) replaces the older pools of each thing and guest it names (playtest 4)
    const fresh = (l) => !(l.kind === 'object' || l.kind === 'guest') || !FLAVOURED.has((l.obj || '') + ':' + l.who);
    this.lines = new Lines(...o.data.lines.map(set => set.filter(fresh)), this.day.lines, flavourFor(this.day.day), LEAD_LINES, WORK_LINES, GIST_LINES, REFUSALS);
    this.bub = new Bubbles(this.lines.byId);
    // a waiting line that is no longer true goes unshown: its `until` job got done meanwhile, or his word on the way
    // with a thing (w_carry_<thing>) after he set it down
    this.bub.obsolete = (l, item, up = false) => (!!l.until && this.m.done.has(l.until)) ||
      (l.id.startsWith('w_carry_') && this.m.mikkel.carrying !== l.id.slice(8)) ||
      // its moment passed: she brought on a later beat since it was said (a job's done line belongs to the next one),
      // or, still waiting, its beat's jobs are already under way (a rushed opening)
      (!!item && !item.keep && !l.tags?.includes('sure') && this.beats.passedSince(item.bornAt + (l.kind === 'job' ? MOMENT_GRACE_S : 0))) ||
      (!!item && !up && this._beatJobsUnderWay(l.id));
    // a line heard near its speaker (overheard, chatter: core/linebox.js heardNear) is said only while they are in view;
    // her own and one at a point always. `start`: it starts only once its speaker is well inside the view (not at the edge
    // they walk in from)
    this.bub.inView = (item, start = false) => {
      if (item.at || item.speaker === 'S') return true;
      const a = item.speaker === 'M' ? (this.m.mikkel.present ? this.m.mikkel : null) : this.m.people.get(item.speaker);
      if (!a) return item.speaker !== 'M';
      return a.visible !== false && this._inView(a, start ? 24 : 4, start ? 34 : 0);
    };
    // a story or needed line waits for its speaker to be seen (core/bubbles.js VIEW_WAIT_S); no one to wait for when they
    // are not in the camp (not shown yet, or Mikkel not hired)
    this.bub.seen = (item) => {
      const a = item.speaker === 'M' ? this.m.mikkel : this.m.people.get(item.speaker);
      if (!this.cam || this.dusk?.phase || !a || a.visible === false || (item.speaker === 'M' && !a.present)) return true;
      return this._inView(a, 4, 0);
    };
    // a job's hint, talk and recall lines are over once that job is done
    const jobOfLine = new Map();
    const doneLine = new Map();
    const stepsOfLine = new Map();
    for (const j of this.day.jobs || []) {
      for (const id of [j.hint, j.hintHeld, j.recall, j.recallLast, ...(j.talk || []), ...j.steps.flatMap(s => [s.hint, s.recall])]) if (id) jobOfLine.set(id, j.id);
      if (j.done) doneLine.set(j.done, j.id);
      // a hint or recall line is about the steps that use it: once those steps are done it is not said (or repeated) any
      // more, though the job is still open (blind d3-3: "that guanciale, to the stove?" after the cooking)
      const firstThing = j.steps.find(s => s.thing)?.thing;
      const use = (id, i) => {
        if (!id) return;
        if (!stepsOfLine.has(id)) stepsOfLine.set(id, []);
        stepsOfLine.get(id).push([j.id, i]);
      };
      j.steps.forEach((st, i) => {
        use(st.hint || j.hint, i);
        use(st.recall || j.recall, i);
        if (st.thing && st.thing === firstThing) {
          use(j.hintHeld, i);
          use(j.recallHeld, i);
        }
      });
    }
    this._doneAt = {};
    // a done line is not stale by the clock: it waits its turn, through a modal
    this.bub.keeps = (l) => doneLine.has(l.id);
    this.bub.frozen = () => !!this.modal;
    // the line box is hidden under a modal, the guest book and the end card; the line up waits for it
    this.bub.hold = () => this.bub.frozen() || this.dusk.phase === 'book' || this.dusk.phase === 'end';
    this.bub.nameOf = (who) => speakerName(who, this.m.people);
    // a guest's request dropped unshown (its job already under way) is replaced by the day's short line for it
    // (`instead`), unless that one's own moment is over too or the request was shown after all
    this.bub.instead = (l) => {
      const r = this.day.instead?.[l.id];
      if (!r || this.bub.records.some(x => x.id === l.id) || this.momentOver(this.day.moments?.[r])) return null;
      return r;
    };
    // a job's hint, talk and recall line is spent once its job is done, or the steps it is about are
    this.bub.spent = (l) => (jobOfLine.has(l.id) && this.m.done.has(jobOfLine.get(l.id))) ||
      (stepsOfLine.has(l.id) && stepsOfLine.get(l.id).every(([id, i]) => !!this.jobs.get(id)?.steps[i]?.done));
    this.bub.over = (l, item) => {
      if (this.bub.spent(l)) return true;
      if (this.momentOver(this.day.moments?.[l.id])) return true;
      if (doneLine.has(l.id)) {
        const at = this._doneAt[doneLine.get(l.id)];
        if (at === undefined) return false;
        const later = !item?.keep && Object.values(this._doneAt).some(t => t > at + DONE_GAP_S);
        return later || (!item?.keep && this.t - at > DONE_FRESH_S);
      }
      return false;
    };
    this.jobs = new Jobs(this, this.day);
    this.targeting = new Targeting();
    this.hints = new Hints();
    this.keyHints = new KeyHints();
    this.beats = new Beats(this.day);
    this.dusk = new Dusk(this.day);
    // every day: she may lead a placed guest to another pitch (core/lead.js)
    this.features = [leadFeature(), siestaFeature(), ...(o.features || [])];
    this.touched = new Set();
    this.time = this.day.startTime || 'noon';
    this.timeFrom = null;
    this.timeAt = null;
    this.modal = null;
    this.glow = null;
    this.thereAt = null;
    this.refusedAt = null;
    this.events = [];
    this.cam = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
    this.finished = false;
    this.replay = false;
    this.saves = 0;
    this.sitMoments = 0;
    this.boxRecs = [];
    this.timeChanges = 0;
    this._carried = new Set();
    this._ambientUsed = new Set();
    this.walktalk = new WalkTalk([...this.lines.byId.values()].filter(l => l.kind === 'walktalk'), this.seed + this.day.day);
    const s = this.m.stefy;
    const start = this.data.map.SPOTS.start;
    s.x = start[0] * T;
    s.y = start[1] * T;
    // the days before this one: what they built stays (a day 2 save carries them too)
    this.prev = o.prev || o.save?.prev || null;
    // the week's changing things as this day starts (data/ledger.js), and the fixtures seen from opening day on; what
    // stands from the morning (`startBuilt`: day 1's lights and shower, no jobs of theirs any more)
    this.ledger = ledgerStart(this.day.day);
    for (const b of this.day.startBuilt || []) this.m.built.add(b);
    for (const id of FIXTURES) {
      const f = this.m.objects.get(id);
      if (f && f.tag === 'place' && (!f.from || this.day.day > 1)) f.visible = true;
    }
    if (this.prev) this._applyPrev(this.prev);
    // from day 3 the bar vase holds her blue tulip (the bench's "blue tulip from the bar", Mikkel 8 Dec)
    const tulip = this.m.objects.get('tulipVase');
    if (tulip && this.day.day >= 3) {
      tulip.visible = true;
      rebuildMask(this.m);
    }
    for (const f of this.features) f.init?.(this);
    // the day's rent (core/rent.js): the gate before the dusk
    this.rent = this.day.rent ? new Rent(this, this.day.rent) : null;
    this.notebook = new Notebook(this);
    // the week's guests: who arrived, where she placed them, their hearts, the bench (core/checkin.js)
    this.guests = new Guests(this);
    if (o.save) this._restore(o.save);
    else this.beats.update(this);
    // a flower of the old hidden-flower hunt only looks (the hunt is cut)
    for (const x of this.m.objects.values()) if (x.hidden) x.carry = false;
    this._syncTents();
    // a new day from the week before (not a reload of this one): whoever was left on a thing or in a lane steps off
    if (this.prev && !o.save) this._settleKept(new Set((this.prev.people || []).map(w => w.id)), this.prev.guests || {});
    this._camTo(s.x, s.y, true);
  }

  /** N works: from the day's `notebookAfter` beat on (day 1: Mikkel's "Write it down, boss"), and every day after the first. */
  notebookTaught() {
    const after = this.day.notebookAfter;
    return !after || this.beats.fired.has(after) || !!this.prev;
  }

  /** Today's rent went into the jar (a day without rent data has none to pay). */
  get rentPaid() {
    return this.rent ? this.rent.paid : true;
  }

  // --- hooks used by the modules ---
  /**
   * A line's moment (the day's `moments`, a mess's `moment`) is over: `held` that thing is in someone's hands, `underWay`
   * that job is under way or done, `done` those jobs are done, `area` she is no longer in that area.
   */
  momentOver(mo) {
    if (!mo) return false;
    const k = this.m.mikkel;
    const s = this.m.stefy;
    if (mo.held && [k.held, k.carrying, s.carrying].includes(mo.held)) return true;
    if (mo.underWay && this.jobUnderWay(mo.underWay, true)) return true;
    if (mo.done && [].concat(mo.done).every(id => this.m.done.has(id))) return true;
    if (mo.area && areaAt(this.m, s.x, s.y) !== mo.area) return true;
    return false;
  }

  /** Every job the beat that says this line opens is under way (a thing of it held or carried, his order on it) or done. */
  _beatJobsUnderWay(lineId) {
    const b = (this.day.beats || []).find(x => x.open && x.say?.includes(lineId));
    if (!b) return false;
    return b.open.every(id => this.jobUnderWay(id, true));
  }

  /** A job is under way: a thing of its held or carried, his order on it, her own step on it; `orDone` counts done too. */
  jobUnderWay(id, orDone = false) {
    const k = this.m.mikkel;
    const s = this.m.stefy;
    const j = this.jobs.get(id);
    if (!j) return false;
    if (j.state === 'done') return orDone;
    return j.steps.some(st => (st.thing && [k.held, k.carrying, s.carrying].includes(st.thing)) ||
      (k.order && ((st.thing && k.order.thing === st.thing) || k.order.place?.id === st.place)) ||
      (s.busy?.job === id));
  }

  /** A fired beat that opens this job still has a line up or waiting: its opener is not read yet (Round 16). */
  openerPending(jobId) {
    const ids = (this.day.beats || []).filter(b => b.open?.includes(jobId) && this.beats.fired.has(b.id)).flatMap(b => b.say || []);
    if (!ids.length) return false;
    const cur = this.bub.current;
    return (!!cur && cur.kind !== 'reply' && ids.includes(cur.line.id)) || this.bub.queue.some(q => ids.includes(q.line.id));
  }

  ev(kind, a) {
    this.events.push({ t: +this.t.toFixed(2), kind, a: a ?? null });
  }

  say(id, kind, speaker, at = null, conv = null) {
    // guest chatter and other ambient lines wait for no one: dropped while either of them works on a job
    const k = this.m.mikkel;
    const ambient = kind === 'chatter' || kind === 'overheard' || kind === 'walktalk';
    if (ambient && (k.order || this.m.stefy.busy)) return false;
    return this.bub.say(id, kind, speaker, at, conv);
  }

  /** His "There!": joins his take when it is still up, else it shows on the order icon over his head. */
  there() {
    this.sfx('there');
    if (this.bub.merge('w_there', 'M')) return;
    this.thereAt = this.t;
    const l = this.lines.get('w_there');
    if (!l) return;
    this.bub.log.push({ id: l.id, who: l.who, text: l.text });
    if (this.bub.log.length > 30) this.bub.log.shift();
  }

  lineWho(id) {
    return this.lines.get(id)?.who || 'S';
  }

  /** The bench the day ends on: the reception porch, or the day's own (day 7: the lookout bench). */
  get porchId() {
    return this.day.porchObj || 'porch';
  }

  /** Dusk or night with the camp lit: day 6's night shift is dark until the dusk pan lights it, so its evening lines say nothing there. */
  get eveLit() {
    return (this.time === 'dusk' || this.time === 'night') && !(this.day.nightShift && !this.dusk?.phase);
  }

  pool(obj, who) {
    // things of one kind share their lines (the hedge's flowers)
    obj = this.m.objects.get(obj)?.pool || obj;
    // day 6 starts at dusk with the camp dark: its own lines, not the evening's "lights on" ones, until the dusk pan
    return this.lines.next(obj, who, this.eveLit ? 'eve' : 'day', this._doneSteps(), this.day.day);
  }

  /**
   * Space on `ref` with nothing else to do there looks at it (actions.js, game.special), E asks him about it (orders.js
   * takeLine; who 'M'): whether that says or sounds anything, so the key bar never offers a silent look or ask (P3-full L3:
   * "look at the camper van", no reply).
   */
  hasLook(ref, who = 'S') {
    const o = ref.type === 'obj' ? this.m.objects.get(ref.id) : null;
    if (who === 'S' && o && (o.hidden || o.gull || o.sfx)) return true;
    const id = ref.type === 'mikkel' ? 'mikkel' : ref.id;
    return this.lines.has(o?.pool || id, who, this._doneSteps());
  }

  /** The jobs done, and each done step of an open job as '<job>.<step index>' (a line's `until: 'j15.0'`: before the chopping). */
  _doneSteps() {
    const done = new Set(this.m.done);
    if (this.rent?.paid) done.add('rent');
    // where she placed each guest, as 'at:<guest>:<pitch>' (a guest's line about their own pitch)
    for (const [who, z] of Object.entries({ ...(this.prev?.checkins || {}), ...(this.checkins || {}) })) done.add(`at:${who}:${z}`);
    for (const j of this.jobs.list) j.steps.forEach((s, i) => s.done && done.add(j.id + '.' + i));
    return done;
  }

  /** The line she says on lifting `obj`, when it exists in this day's lines (the day-1 C's line is not there later). */
  pickLine(obj) {
    const id = obj === 'letterC' ? 'j1_pick' : this.day.pickLines?.[obj] || null;
    return id && this.lines.get(id) ? id : null;
  }

  /** His word on the way with a thing for a job (`w_carry_<thing>` in the day's lines), once per thing. */
  carryLine(thing) {
    const id = 'w_carry_' + thing;
    if (this._carried.has(thing) || !this.lines.get(id)) return;
    this._carried.add(thing);
    this.say(id, 'work', 'M');
  }

  /**
   * The camp's small moments (the day's `ambient`: his humming, the sea, a guest overheard) are tied to what happens, not
   * to a quiet timer: one is armed the moment it starts to fit (its beat fires, its job gets done, she walks into its
   * area) and said at the first quiet bubble within AMBIENT_WINDOW_S, else it waits for the next time it fits. Each once.
   */
  _ambient(dt, paused) {
    const list = this.day.ambient;
    if (!list) return;
    const m = this.m;
    const area = areaAt(m, m.stefy.x, m.stefy.y);
    this._ambientArmed ||= {};
    this._ambientFit ||= {};
    for (const x of list) {
      if (this._ambientUsed.has(x.id)) continue;
      const fits = (!x.area || x.area === area) && (!x.since || m.done.has(x.since)) && (!x.until || !m.done.has(x.until)) &&
        (!x.after || this.beats.fired.has(x.after)) && (!x.when || !!x.when(this));
      if (fits && !this._ambientFit[x.id]) this._ambientArmed[x.id] = this.t;
      if (!fits) delete this._ambientArmed[x.id];
      this._ambientFit[x.id] = fits;
    }
    if (paused || this.bub.busy || this.dusk.phase) return;
    const a = list.find(x => !this._ambientUsed.has(x.id) && this._ambientArmed[x.id] !== undefined &&
      this.t - this._ambientArmed[x.id] <= AMBIENT_WINDOW_S && this._canSpeak(this.lineWho(x.id)) &&
      // the reply is said too, or the question is not asked (playtest 4, 2.4: "your favourite flower?" with him at the hibiscus)
      (!x.reply || this._canSpeak(this.lineWho(x.reply))));
    if (!a) return;
    // ambient talk needs room under the new-bubbles budget (an exchange also for its reply)
    if (this.bub.records.filter(r => r.start > this.t - 60).length > BUDGET.newBubblesPer60s - (a.reply ? 4 : 3)) return;
    delete this._ambientArmed[a.id];
    const conv = 'amb:' + a.id;
    if (!this.say(a.id, 'overheard', this.lineWho(a.id), null, conv)) return;
    this._ambientUsed.add(a.id);
    if (a.reply) this.say(a.reply, 'needed', this.lineWho(a.reply), null, conv);
  }

  _canSpeak(who) {
    if (who === 'S') return true;
    if (who === 'M') return this.m.mikkel.present && this.onScreen(this.m.mikkel);
    const p = this.m.people.get(who);
    return !!p?.visible && !p.goal && this.onScreen(p);
  }

  refusal() {
    return REFUSALS[this.rng.int(REFUSALS.length)];
  }

  sfx(name) {
    this._sfx(name);
  }

  onScreen(p) {
    const c = this.cam;
    return p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h;
  }

  /** An actor's head and feet in the view, `mx` px in from the sides and `above` px of room over the head. */
  _inView(a, mx = 4, above = 0) {
    const c = this.cam;
    return a.x >= c.x + mx && a.x <= c.x + c.w - mx && a.y - (a.h || 20) - above >= c.y && a.y <= c.y + c.h;
  }

  walkPersonTo(p, where) {
    // sent off to the gate (Ciao bølle): he stops just inside it, in view, and waits there facing the camp until Q (Round 16)
    const spot = where === 'gate' ? GATE_WAIT : this.data.map.SPOTS[where];
    if (!spot) return;
    const near = where === 'gate' ? nearestWalkable(this.m.mask, spot[0] * T, spot[1] * T, 24) : null;
    // a pitch: the guest's spot there, the one placing them stands on (Emma's walk after the tent job)
    const stand = this.m.zones.has(where) ? pitchSpot(this, where) : null;
    p.goal = near || stand ? { x: (near || stand).x, y: (near || stand).y } : { x: spot[0] * T, y: spot[1] * T };
    p.faceAfter = where === 'gate' ? { fx: 0, fy: 1 } : null;
  }

  /** Steps the time of day; the renderer and the music fade from the old one (daytime.js timeFade), unless `cut`. */
  setTime(time, cut = false) {
    this.timeFrom = cut ? null : this.time;
    this.timeAt = cut ? null : this.t;
    this.time = time;
    this.timeChanges++;
  }

  /** The old time's weight in the running time-of-day fade (0 when none runs). */
  fadeLevel() {
    return timeFade(this);
  }

  save(point) {
    if (!this.storage) return;
    this.saves++;
    writeSave(this.storage, snapshot(this, point));
    this.ev('save', point);
  }

  onJobDone(job) {
    this._doneAt[job.id] = this.t;
    this.hints.reset();
    if (this._rJobs?.every(id => this.m.done.has(id))) this.keyHints.drop('r');
    // a key hint or the hint's icons on this job's things and places are over once it is done ("E: send Mikkel" on the
    // lights after they are hung)
    const spots = new Set(job.steps.flatMap(s => [s.thing, s.place]).filter(Boolean));
    for (const h of this.keyHints.list(true)) if (spots.has(h.on)) this.keyHints.drop(h.id);
    if (job.id === 'j4') this.walkPersonTo(this.m.people.get('emma'), 'covePitch');
    // a job that puts a guest on a spot (`places`: Emma's tent at the cove) places them: their heart if it is their spot
    if (job.places) this.guests.place(job.places, job.steps[job.steps.length - 1].place);
    if (job.id === 'j3') {
      this.keyHints.use('eThis');
      this.keyHints.use('eThere');
    }
    for (const f of this.features) f.onJobDone?.(this, job);
  }

  onStepDone(job, step) {
    for (const f of this.features) f.onStepDone?.(this, job, step);
  }

  /**
   * The days before this one (save.js weekOf): what they did and built, where their things stand; the day's
   * `cast` back where they stay, Mikkel already at work beside her, and the keys they taught stay taught.
   */
  _applyPrev(p) {
    const m = this.m;
    for (const id of p.done || []) m.done.add(id);
    for (const id of p.built || []) m.built.add(id);
    for (const t of p.things || []) {
      const o = m.objects.get(t.id);
      if (!o || o.from === 'day' + this.day.day) continue;
      o.x = t.x;
      o.y = t.y;
      o.visible = t.visible;
      o.placed = t.placed;
      if (!t.carry) o.carry = false;
    }
    // a place shown from a job done on a day before stands from the morning (the shade pine at pitch 9, from j8)
    for (const o of m.objects.values()) if (o.tag === 'place' && o.from && m.done.has(o.from)) o.visible = true;
    const SP = this.data.map.SPOTS;
    // every person stays where the day before left them (the ledger); the day's `cast` only puts who the week has not seen
    const kept = new Set();
    for (const w of p.people || []) {
      const q = m.people.get(w.id);
      if (!q) continue;
      q.visible = true;
      q.x = w.x;
      q.y = w.y;
      kept.add(w.id);
    }
    for (const [who, spot] of Object.entries(this.day.cast || {})) {
      const q = m.people.get(who);
      if (!q || !SP[spot] || kept.has(who)) continue;
      q.visible = true;
      q.x = SP[spot][0] * T;
      q.y = SP[spot][1] * T;
    }
    const k = m.mikkel;
    k.present = true;
    // at her left, a body clear of the way in from the gate (the gap above the string lights)
    k.x = m.stefy.x - 22;
    k.y = m.stefy.y + 4;
    for (const id of this.day.taught || []) this.keyHints.shown.add(id);
    this.hints.taught = true;
    rebuildMask(m);
  }

  /**
   * The morning: whoever the day before left on a thing, before one or in a lane (a step aside for her, kept all week)
   * stands where they stay (P3-full M11, H5): a guest placed on a pitch at its spot, the rest at the nearest spot that is
   * not, clear of the others. A guest on the bench or placed on a thing (Tom's basket, the rocks) stays.
   */
  _settleKept(kept, gs) {
    const m = this.m;
    const bench = new Set(gs.bench || []);
    const placed = gs.placed || {};
    const done = [m.stefy, m.mikkel];
    const clear = (q) => (x, y) => done.every(o => o === q || ((x - o.x) / 16) ** 2 + ((y - o.y) / 20) ** 2 >= 1.1);
    for (const id of kept) {
      const q = m.people.get(id);
      const spot = placed[id];
      // a guest with a thing set by them (Emma's chair) keeps their place: the thing would move with them overnight
      const owns = [...m.objects.values()].some(o => o.visible && o.placed === id);
      if (!q || owns || bench.has(id) || (spot && !m.zones.has(spot))) {
        if (q) done.push(q);
        continue;
      }
      const lead = spot && !done.some(o => o.id !== id && placed[o.id] === spot);
      const at = lead ? pitchSpot(this, spot) : null;
      const to = at && clear(q)(at.x, at.y) ? at : parkFree(m, q.x, q.y) && clear(q)(q.x, q.y) ? null : parkSpot(m, q, clear(q));
      if (to) {
        q.x = to.x;
        q.y = to.y;
      }
      done.push(q);
    }
  }

  spawn(who) {
    const m = this.m;
    const SP = this.data.map.SPOTS;
    if (who === 'mikkel') {
      const k = m.mikkel;
      k.present = true;
      k.x = SP.mikkelGate[0] * T;
      k.y = SP.mikkelGate[1] * T;
      k.script = { x: m.stefy.x - 20, y: m.stefy.y + 8 };
      return;
    }
    const p = m.people.get(who);
    if (!p) return;
    p.visible = true;
    if (who === 'emma') {
      // she walks in from the gate to the pine, her tent bag and chair with her (core/day1.js sets them down there)
      const from = SP.emmaFrom || SP.emmaPine;
      p.x = from[0] * T;
      p.y = from[1] * T;
      p.goal = { x: SP.emmaPine[0] * T, y: SP.emmaPine[1] * T };
      this.keyHints.show('eThis');
    } else if (who === 'cyclist') {
      p.x = 30 * T;
      p.y = 2.5 * T;
      p.goal = { x: SP.cyclistDesk[0] * T, y: SP.cyclistDesk[1] * T };
    } else {
      const spot = SP[who];
      // a guest with an arrival spot walks in from it (the gate) to where they wait
      const from = SP[who + 'From'];
      if (spot && from) {
        p.x = from[0] * T;
        p.y = from[1] * T;
        p.goal = { x: spot[0] * T, y: spot[1] * T };
      } else if (spot) {
        p.x = spot[0] * T;
        p.y = spot[1] * T;
      }
    }
    for (const o of m.objects.values()) if (o.from && m.done.has(o.from)) o.visible = true;
    rebuildMask(m);
  }

  /** Opens a key-closed box (porch line or nickname card); null closes it. */
  box(lineId, opts = {}) {
    const now = this.boxRecs[this.boxRecs.length - 1];
    if (now && now.end === null) now.end = this.t;
    if (!lineId && !opts.card) {
      this.modal = null;
      return;
    }
    const line = lineId ? this.lines.get(lineId) : null;
    this.modal = { kind: opts.card ? 'card' : 'box', line, card: opts.card || null };
    const text = line ? line.text : opts.card;
    this.boxRecs.push({ id: lineId || 'card', chars: [...text].length, start: this.t, end: null });
    this.bub.log.push({ id: lineId || 'card', who: line?.who || 'S', text });
  }

  /** The day is over: on to the next (or, `replay`, the same day again from its morning). */
  finishDay(replay = false) {
    this.finished = true;
    this.replay = replay;
    this.ev('finished');
  }

  /** Non-job Space on a place: the toys, the sit spot, the porch, the guests' chatter. */
  special(target) {
    const m = this.m;
    if (areaAt(m, m.stefy.x, m.stefy.y) === 'reception' && target.type === 'obj') this.touched.add(target.id);
    if (target.type === 'obj') {
      const o = m.objects.get(target.id);
      if (o.id === this.porchId && this.dusk.phase === 'toPorch') {
        this._sitAt(o, this.dusk.seat(this, 'S').x - (o.x + o.w / 2));
        this.dusk.sit(this);
        return true;
      }
      if (o.toy) {
        this.sfx(o.sfx || 'bell');
        // ringing while a needed line is up (the phone call) only rings: her ding would cut the line and bring it back
        const cur = this.bub.current;
        if (!(cur?.needed && cur.kind !== 'reply')) {
          const key = this.lines.pools.has('toy:' + o.id + ':S') ? 'toy:' + o.id : o.id;
          this.say(this.pool(key, 'S'), 'reply', 'S');
          const take = m.mikkel.present && key !== o.id ? this.pool(key, 'M') : null;
          if (take) this.say(take, 'needed', 'M');
        } else this.toyAt = { id: o.id, t: this.t };
        this.ev('toy', o.id);
        return true;
      }
      if (o.gull) {
        // the seagull and its stash: her line of the day, then his take
        this.sfx(o.sfx || 'quack');
        this.say(this.pool(o.id, 'S'), 'reply', 'S');
        const take = m.mikkel.present ? this.pool(o.id, 'M') : null;
        if (take) this.say(take, 'needed', 'M');
        this.ev('gull', o.id);
        return true;
      }
      if (o.sit) {
        this._sitAt(o);
        // the oleander bench's first sit keeps day 1's two lines; every other spot (and later sits) draws its own moments
        const key = o.sitKey || o.id;
        const mine = this.lines.pools.has('sit:' + key + ':S');
        if (this.sitMoments === 0 && o.id === 'bench' && this.lines.get('sit_1')) {
          this.say('sit_1', 'reply', 'S', null, 'sit');
          if (m.mikkel.present) this.say('sit_2', 'needed', 'M', null, 'sit');
        } else if (mine) {
          this.say(this.pool('sit:' + key, 'S'), 'reply', 'S', null, 'sit');
          const take = m.mikkel.present ? this.pool('sit:' + key, 'M') : null;
          if (take) this.say(take, 'needed', 'M', null, 'sit');
        } else if (this.sitMoments === 0 && this.lines.get('sit_1')) {
          this.say('sit_1', 'reply', 'S', null, 'sit');
          if (m.mikkel.present) this.say('sit_2', 'needed', 'M', null, 'sit');
        }
        this.sitMoments++;
        this.ev('sit', o.id);
        return true;
      }
    }
    if (target.type === 'mikkel' && !m.stefy.carrying && this.hints.talk(this)) return true;
    if (target.type === 'person') {
      const chat = this.pool(target.id, target.id);
      if (chat) {
        this.say(chat, 'reply', target.id);
        return true;
      }
    }
    return false;
  }

  _sitAt(o, dx = 0) {
    const s = this.m.stefy;
    if (s.carrying) return;
    sitOn(this.m, o, dx);
    this.hints.reset();
  }

  // --- input ---

  /** One frame of input (pressed flags) and movement axes. */
  input(inp) {
    if (this.finished) return;
    // the siesta waits for no key at all (core/siesta.js)
    if (Object.values(inp).some(Boolean)) this.lastKeyAt = this.t;
    const acted = inp.space || inp.e || inp.q;
    if (acted) this.bub.acted();
    if (inp.m) this.onMute?.();
    if (this.modal) {
      this._modalInput(inp);
      return;
    }
    if (this.dusk.active) {
      if (inp.esc) {
        this.openPause();
        return;
      }
      if (inp.space && this.bub.typing) {
        this.bub.reveal();
        return;
      }
      if (inp.space && this.dusk.key(this, 'space')) return;
      if (inp.r && this.dusk.phase === 'end') this.dusk.key(this, 'r');
      else if (inp.r) this.bub.repeat();
      return;
    }
    if (inp.esc) {
      this.openPause();
      return;
    }
    if (inp.n && this.notebookTaught()) {
      this.keyHints.use('n');
      this.notebook.open();
      return;
    }
    if (inp.r) this.hints.recall(this);
    if (inp.h) {
      this.keyHints.use('h');
      this.hints.fire(this, 'key');
      return;
    }
    const target = this.targeting.target;
    if (inp.space && this.bub.typing) {
      // Space while the box types: the whole line now; Space again goes on (playtest 3: Pokemon-like text)
      this.bub.reveal();
    } else if (inp.space && this.bub.current && !this.bub.hidden && !this.m.stefy.pose) {
      // a line up: Space/Enter go on with it and never act on the target too (P3-full H3: picks, drops and looks under a line);
      // her step's line goes once read, as before
      this.hints.reset();
      if (!this.m.stefy.busy || busyRead(this)) this.bub.next();
    } else if (inp.space) {
      this.hints.reset();
      if (pressSpace(this, target)) this.keyHints.use('space');
    } else if (inp.e) {
      this.hints.reset();
      pressE(this, target);
    } else if (inp.q) {
      if (pressQ(this)) this.keyHints.use('q');
    }
  }

  /** The pause menu stops everything (update returns first); a modal under it (a porch box, the nickname card) comes back on Resume. */
  openPause() {
    this.modal = { kind: 'pause', ix: 0, prev: this.modal };
  }

  _modalInput(inp) {
    const md = this.modal;
    if (md.kind === 'box' || md.kind === 'card') {
      if (inp.esc) this.openPause();
      else if (inp.space) this.dusk.key(this, 'space');
      return;
    }
    if (md.kind === 'pause') {
      this.pauseInput?.(inp);
      return;
    }
    md.input?.(inp, this);
  }

  // --- the frame ---

  update(dt, axes) {
    if (axes && (axes.dx || axes.dy)) this.lastKeyAt = this.t;
    // the pause menu stops the day: no clock, no dialogue timers, no walking behind the panel
    if (this.modal?.kind === 'pause') {
      this.dt = 0;
      return;
    }
    // the siesta stops the day as the pause does; only its own clock runs (core/siesta.js: the dream ends by itself)
    if (this.modal?.kind === 'nap') {
      this.dt = 0;
      this.nap?.update(this, dt);
      return;
    }
    this.dt = dt;
    this.t += dt;
    if (this.finished) return;
    const s = this.m.stefy;
    let moved = 0;
    if (!this.modal && !this.dusk.active) {
      if ((axes.dx || axes.dy) && s.sit) {
        standUp(this.m);
      }
      // the last moment a walk key was held
      if (axes.dx || axes.dy) this.walkKeyAt = this.t;
      moved = walkStefy(this.m, axes.dx, axes.dy, dt);
      if (moved > 0 && !this._wasMoving) this.keyHints.use('move');
      this._wasMoving = moved > 0;
      // pressing into a barrier that is still up: a short hint, once
      if (!moved && (axes.dx || axes.dy) && !this._bushHint) {
        const hit = (this.data.map.BARRIERS || []).find(b => !this.m.done.has(b.until) && !this.m.built.has(b.open)
          && s.x > b.rect[0] * T - 8 && s.x < (b.rect[0] + b.rect[2]) * T + 8
          && s.y > b.rect[1] * T - 8 && s.y < (b.rect[1] + b.rect[3]) * T + 22);
        if (hit && this.lines.get('b_bushes') && this.say('b_bushes', 'hint', 'S')) this._bushHint = true;
      }
      // pushing into an edge of the walkable ground that looks open (the map's OPEN_EDGES) says so over her head
      // (blind d2-1: she held left at the shower yard's fence for 25 s; d2-2: not on hedges, sea and rocks; D9-full-01:
      // day 1 too, 20 s pushed into the lawn below reception read as a frozen game)
      const openEdge = (this.data.map.OPEN_EDGES || []).find(r => s.x >= r[0] * T && s.x <= (r[0] + r[2]) * T
        && s.y >= r[1] * T && s.y <= (r[1] + r[3]) * T);
      // pushing: walk keys held and her net displacement small, not a per-frame "did not move" (P3-full H2: sliding along
      // the edge moved her a pixel now and then and started the wait again)
      const still = stillFor(s, '_pushStill', dt, !!(axes.dx || axes.dy));
      const pushing = (!moved || still > 0) && (axes.dx || axes.dy) && !s.pose && !s.sit && !s.busy?.still && !!openEdge;
      this._pushT = pushing ? (this._pushT || 0) + dt : 0;
      if (this._pushT >= EDGE_PUSH_S) {
        this.edgeAt = this.t;
        this.edgeText = openEdge[4] || 'no way through';
      }
    }
    updateStefy(this);
    for (const f of this.features) f.update?.(this, dt);
    updateMikkel(this, dt);
    const held = this.m.mikkel.held;
    if (held === 'ladder' && !this.m.done.has('j3')) this.keyHints.show('eThere');
    for (const p of this.m.people.values()) if (p.visible) walkPerson(p, this.m, dt);
    if (!this.modal && !this.dusk.active) makeRoom(this, dt, axes.dx, axes.dy, moved);
    this._followOwners();
    this._syncTents();
    this.beats.update(this);
    this.guests.update();
    this.notebook.update();
    // R teaches once while it matters: gone once the jobs open when it showed are done (or none is open), or after its time
    if (this.keyHints.active.has('r')) {
      this._rJobs ||= this.jobs.openJobs().filter(j => j.recall).map(j => j.id);
      if (this._rJobs.every(id => this.m.done.has(id))) this.keyHints.drop('r');
    }
    this._keyHintsUnderWay();
    // a hint waits while a story or needed line is up or waiting (Round 16), and shows once the bubbles are quiet
    this.keyHints.tick(dt, !this.bub.talking);
    this.dusk.update(this, dt);
    const lf = this.features.find(f => f.limit);
    this.targeting.update(this.m, dt, lf ? (ref, b) => lf.limit(this, ref, b) : null, this._wantedPlaces());
    this._porchWins();
    if (this.targeting.target?.id === 'letterC') this.keyHints.show('space');
    const paused = s.sit || !!this.modal || this.dusk.active || !!s.busy;
    this.hints.update(this, dt, paused);
    this._ambient(dt, paused || !!this.m.mikkel.order);
    if (this.jobs.progressT === this.t) this.hints.reset();
    this.walktalk.update(this, dt, moved);
    this.bub.update(dt, moved);
    this._camera(dt);
  }

  /**
   * Night, the walk to the porch bench: beside the bench Space sits, never talks (blind d7-1d: Mikkel stood nearer and
   * took the outline); within PORCH_GIVE_PX past her reach the bench takes it from him or from nothing.
   */
  _porchWins() {
    if (this.dusk.phase !== 'toPorch') return;
    const t = this.targeting.target;
    if (t && t.type !== 'mikkel') return;
    const ref = { type: 'obj', id: this.porchId };
    const b = boxOf(this.m, ref);
    if (b && distToBox(this.m.stefy.x, this.m.stefy.y, b) <= REACH + PORCH_GIVE_PX) this.targeting._set(ref);
  }

  /**
   * The targets an open step wants, id > any facing: the places for the thing in Mikkel's hand or hers win the outline
   * over what lies beside them (the tent under the pine), whatever way she faces; each open job's next thing (or its
   * place once the thing is in hand) wins over guests, signs and spent things in front of her (blind D8: E on the tent
   * bag hit Emma, the chopped log over the planks).
   */
  _wantedPlaces() {
    // night: the porch bench is the one place left (blind d3-3: the finished jam table kept the outline)
    if (this.dusk.phase === 'toPorch') return new Map([[this.porchId, true]]);
    // the rent in her hand: the jar is its place, over whatever stands by it (day 2's flower box under the counter)
    if (this.rent?.phase === 'held') return new Map([['jar', true]]);
    const hand = [this.m.mikkel.held, this.m.mikkel.carrying, this.m.stefy.carrying].filter(Boolean);
    const ids = new Map();
    // the rent due and him at his spot: he is the one to press Space on (P3-full H4: his pot, the bins won it)
    if (this.rent?.phase === 'due' && this.rent.atSpot()) ids.set('M', true);
    // a day's own step that wants someone (day 3: the full plate's diner)
    for (const f of this.features) for (const id of f.wanted?.(this) || []) ids.set(id, true);
    for (const j of this.jobs.openJobs()) {
      for (const st of j.steps) if (!st.done && st.place && hand.includes(st.thing)) ids.set(st.place, true);
      const next = this.jobs.nextStep(j);
      const id = next && (next.thing && !hand.includes(next.thing) ? next.thing : next.place);
      if (id && !ids.has(id)) ids.set(id, false);
    }
    return ids.size ? ids : null;
  }

  /** A key hint on a thing or place goes once its step is under way: the thing in hand, his order on it. */
  _keyHintsUnderWay() {
    const k = this.m.mikkel;
    const s = this.m.stefy;
    for (const h of this.keyHints.list(true)) {
      if (h.on === 'S' || h.on === 'M') continue;
      const hand = [k.held, k.carrying, s.carrying].includes(h.on);
      const order = k.order && (k.order.thing === h.on || k.order.place?.id === h.on);
      if (hand || order) this.keyHints.drop(h.id);
    }
  }

  /** The pitches with a tent up (a check-in, the cyclist's pitch) are solid in the walk mask from the frame it is drawn. */
  _syncTents() {
    const key = tentKey(this);
    if (key === this._tentKey) return;
    this._tentKey = key;
    this.m.tents = new Set(key ? key.split(',') : []);
    rebuildMask(this.m);
  }

  /** A thing given to a guest (Emma's chair) stays beside them: it goes along when they move (to the cove). */
  _followOwners() {
    const m = this.m;
    let moved = false;
    for (const o of m.objects.values()) {
      if (!o.visible || o.heldBy || !o.placed || !m.people.has(o.placed)) continue;
      const b = boxOf(m, { type: 'person', id: o.placed });
      if (!b) continue;
      // a thing that lies over its owner (Charmie's pillow, day 7) is centred on them and drawn after them in the feet order
      const x = Math.round(b.x + b.w / 2 - o.w / 2 + (o.overOwner ? 0 : 10));
      const y = Math.round(b.y + b.h - o.h + (o.overOwner ? 1 : 2));
      if (x === o.x && y === o.y) continue;
      o.x = x;
      o.y = y;
      if (o.foot) moved = true;
    }
    if (moved) rebuildMask(m);
  }

  _camTo(x, y, snap) {
    const c = this.cam;
    const tx = Math.max(0, Math.min(this.m.w - c.w, x - c.w / 2));
    let ty = Math.max(0, Math.min(this.m.h - c.h + CAM_SOUTH, y - c.h / 2 + CAM_BIAS));
    // a framed place (the dusk pan) never puts her under the key bar or the box's slot: the frame looks further south,
    // as far as the place itself stays in view
    if (!snap) {
      const s = this.m.stefy;
      const low = s.y - (KEYBAR_Y - 6);
      if (s.x >= tx && s.x <= tx + c.w && s.y - ty > KEYBAR_Y - 6 && y - low >= 12) ty = Math.min(this.m.h - c.h + CAM_SOUTH, low);
    }
    if (snap) {
      c.x = tx;
      c.y = ty;
    }
    return { tx, ty };
  }

  _camera(dt) {
    const c = this.cam;
    const s = this.m.stefy;
    if (this.dusk.cam) {
      const { tx, ty } = this._camTo(this.dusk.cam.x, this.dusk.cam.y, false);
      c.x += (tx - c.x) * Math.min(1, dt * 3);
      c.y += (ty - c.y) * Math.min(1, dt * 3);
      return;
    }
    // dead zone: she stays in the middle third; its edges are whole pixels, so a camera pushed by her keeps a whole-pixel
    // offset from her and its drawn pixel steps with hers (see CampScene._camPx)
    const sx = s.x - c.x;
    const sy = s.y - c.y;
    const x0 = Math.round(c.w / 3);
    const x1 = Math.round((c.w * 2) / 3);
    // the line box's fixed upward bias: she keeps a little higher, clear of the key bar and the box's slot (never moved by a line)
    const y0 = Math.round(c.h / 3) - CAM_BIAS;
    const y1 = Math.round((c.h * 2) / 3) - CAM_BIAS;
    let nx = c.x;
    let ny = c.y;
    if (sx < x0) nx = s.x - x0;
    if (sx > x1) nx = s.x - x1;
    if (sy < y0) ny = s.y - y0;
    if (sy > y1) ny = s.y - y1;
    const ease = s.sit ? Math.min(1, dt * 2) : 1;
    c.x += (Math.max(0, Math.min(this.m.w - c.w, nx)) - c.x) * ease;
    // at the map's south edge it looks past it by the slot, so she never walks under the box
    c.y += (Math.max(0, Math.min(this.m.h - c.h + CAM_SOUTH, ny)) - c.y) * ease;
  }

  // --- save and load ---

  _restore(d) {
    const m = this.m;
    this.rng.state = d.rng >>> 0;
    this.walktalk.restore(d.walktalk);
    for (const b of d.beat) {
      const beat = this.day.beats.find(x => x.id === b);
      // a beat since removed (emmaSea, 4 Dec) still counts as fired: a beat that waits `unless` it stays shut
      if (!beat) {
        this.beats.fired.add(b);
        this.beats.firedAt[b] = 0;
        continue;
      }
      this.beats.fired.add(b);
      this.beats.firedAt[b] = 0;
      for (const w of beat.spawn || []) this.spawn(w);
      for (const id of beat.show || []) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
    }
    for (const js of d.jobs) {
      const j = this.jobs.get(js.id);
      if (!j) continue;
      j.state = js.state;
      j.steps.forEach((s, i) => { s.done = !!js.steps[i]; });
    }
    // a job the save does not know (added since, as Emma's chair), or one it holds hidden that a fired beat now opens (the
    // tent, opened with the chair since 4 Dec): open when a fired beat opens it; done when a fired beat waits on it, or
    // when no beat can open it any more; so an old save never strands the day
    for (const j of this.jobs.list) {
      const known = d.jobs.some(x => x.id === j.id);
      if (known && j.state !== 'hidden') continue;
      const fired = (b) => this.beats.fired.has(b.id);
      const openers = this.day.beats.filter(b => b.open?.includes(j.id));
      const shut = openers.length > 0 && openers.every(b => !fired(b) && b.on.unless && this.beats.fired.has(b.on.unless));
      if (this.day.beats.some(b => fired(b) && (b.on.job === j.id || b.on.jobs?.includes(j.id))) || shut) {
        j.state = 'done';
        j.steps.forEach(s => { s.done = true; });
        m.done.add(j.id);
      } else if (openers.some(fired)) j.state = 'open';
    }
    for (const id of d.done) m.done.add(id);
    for (const id of d.built) m.built.add(id);
    for (const t of d.things) {
      const o = m.objects.get(t.id);
      if (!o) continue;
      o.x = t.x;
      o.y = t.y;
      o.visible = t.visible;
      o.heldBy = null;
      if (!t.carry) o.carry = false;
      o.placed = t.placed;
    }
    for (const p of m.people.values()) {
      if (!p.visible) continue;
      // the days after day 1 put their cast where the day says (a reload put Emma back by the pine on day 2 on)
      const spot = this.day.cast?.[p.id] || (p.id === 'cyclist' ? (m.done.has('j5') ? null : 'cyclistDesk') : p.id === 'emma' ? (m.done.has('j4') ? 'covePitch' : 'emmaPine') : null);
      if (spot) {
        p.x = this.data.map.SPOTS[spot][0] * T;
        p.y = this.data.map.SPOTS[spot][1] * T;
        p.goal = null;
      }
    }
    if (d.point === 'dusk' || d.point === 'porch') {
      this.setTime('night', true);
      this.dusk.phase = 'toPorch';
    }
    const k = m.mikkel;
    if (k.present) {
      k.script = null;
      k.x = m.stefy.x - 20;
      k.y = m.stefy.y;
    }
    rebuildMask(m);
    for (const f of this.features) f.load?.(this, d.feat?.[f.id]);
    this.guests.load(d.guests);
    this.rent?.load(d.rent);
    this.ev('loaded', d.point);
  }

  /** The state hash of the determinism assert (day, beats, jobs, placed things, positions to a pixel, collections, rng). */
  stateHash() {
    const m = this.m;
    const parts = [this.day.day, [...this.beats.fired].join(','), this.jobs.list.map(j => j.state + j.steps.map(s => +s.done).join('')).join('|'),
      [...m.objects.values()].filter(o => o.tag === 'thing').map(o => `${o.id}@${Math.round(o.x)},${Math.round(o.y)},${+o.visible}`).join(';'),
      `S${Math.round(m.stefy.x)},${Math.round(m.stefy.y)}`, `M${Math.round(m.mikkel.x)},${Math.round(m.mikkel.y)}`,
      this.rng.state];
    let h = 2166136261;
    for (const ch of parts.join('#')) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16);
  }
}

export { standPoint, sameRef, clearHeld };
