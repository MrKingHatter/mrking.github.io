/** jobs.js - jobs as data: open steps, right and wrong outcomes, disasters with scoped undo, the album, the stars and combo */
import { DISASTERS } from '../data/disasters.js';
import { rebuildMask, boxOf, sameRef } from './model.js';

// not shown to the player any more (the album is a blooper reel, Mikkel 8 Dec); kept for the dev overlap monitor
export const ALBUM_TOTAL = 45;
const FULL_DISASTER_S = 2.5;
const SHORT_DISASTER_S = 1;
const COMBO_S = 2;
// a mess's reaction stays up at least this long before the undo's reply takes its place
const MIN_READ_S = 1.5;

const refOfPlace = (id, m) => (m.zones.has(id) ? { type: 'zone', id } : m.people.has(id) ? { type: 'person', id } :
  id === 'mikkel' ? { type: 'mikkel', id: 'M' } : { type: 'obj', id });

export class Jobs {
  constructor(g, day) {
    this.g = g;
    this.day = day;
    this.list = day.jobs.map(j => ({ ...j, state: 'hidden', stepIx: 0, steps: j.steps.map(s => ({ ...s, done: false })) }));
    this.open = [];
    this.album = [];
    this.tries = {};
    this.clueBack = new Set();
    this.disasters = [];
    this.pendingUndo = [];
    this.pendingSure = null;
    this.stars = { happy: false, flower: false, combo: 0 };
    this.socialDone = false;
    this.progressT = 0;
    this.maxOpen = 0;
    this._overlap = 0;
    this._comboKeys = new Set();
    this._overlapKey = null;
    this.log = [];
  }

  get(id) {
    return this.list.find(j => j.id === id);
  }

  openJob(id) {
    const j = this.get(id);
    if (!j || j.state !== 'hidden') return;
    j.state = 'open';
    this.maxOpen = Math.max(this.maxOpen, this.list.filter(x => x.state === 'open').length);
    this.log.push({ t: this.g.t, ev: 'open', job: id });
  }

  openJobs() {
    return this.list.filter(j => j.state === 'open');
  }

  isBlocked(job) {
    return this.disasters.some(d => d.job === job.id && !d.short);
  }

  /** The next undone step of an open job. */
  nextStep(job) {
    return job.steps.find(s => !s.done) || null;
  }

  /**
   * What a pair (or a use when thing is null) by `who` on `place` would do now.
   * @returns {{ type: 'step'|'disaster'|'blocked'|'none', job?, step?, disaster? }}
   */
  evaluate(who, thing, placeRef) {
    const out = this._evaluate(who, thing, placeRef);
    // him on who came with a guest (Ollie, the Dutch husband) is him on that guest (playtest 2: Joel yes, Ollie no)
    const lead = who === 'M' && out.type === 'none' && placeRef?.type === 'person' && this.g.m.people.get(placeRef.id)?.follows;
    return lead ? this._evaluate(who, thing, { type: 'person', id: lead }) : out;
  }

  _evaluate(who, thing, placeRef) {
    const m = this.g.m;
    for (const job of this.openJobs()) {
      // a job of either order: the step that wants this thing (blind L1-10: his rose for the small table found the flytrap's step)
      const step = (job.anyOrder && thing && job.steps.find(s => !s.done && s.thing === thing)) || this.nextStep(job);
      if (!step) continue;
      const stepRef = refOfPlace(step.place, m);
      const placeMatch = sameRef(stepRef, placeRef);
      const thingMatch = (step.thing || null) === (thing || null);
      if (placeMatch && thingMatch) {
        if (this.isBlocked(job)) return { type: 'blocked', job };
        if (step.who === who || (who === 'M' && !job.wrong.M && step.kind === 'pair')) return { type: 'step', job, step };
        const wrongId = job.wrong[who];
        if (wrongId) return { type: 'disaster', job, disaster: wrongId };
        // one rule for who does what: a thing carried to its place is a put either of them may do (her guanciale to the
        // stove); a step done at a place (his nailing, her talk) is its owner's alone (playtest 2, day 5 audit: Space
        // built his pier while he stood still)
        if (step.kind === 'pair') return { type: 'step', job, step };
        continue;
      }
      // Her on his job (a place he must use, or his pair's place), even without the thing; a mess with his tool in her
      // hands (`holds`) only where the tool lies (playtest 2: she swung a sledgehammer she never had)
      if (who === 'S' && placeMatch && job.wrong.S && step.who === 'M' && !DISASTERS[job.wrong.S]?.holds) {
        if (this.isBlocked(job)) return { type: 'blocked', job };
        return { type: 'disaster', job, disaster: job.wrong.S };
      }
      for (const p of job.wrong.pairs || []) {
        if (p.thing === thing && sameRef(refOfPlace(p.place, m), placeRef) && who === 'M') {
          if (this.isBlocked(job)) return { type: 'blocked', job };
          return { type: 'disaster', job, disaster: p.disaster };
        }
      }
    }
    return { type: 'none' };
  }

  /** His heavy tool held by an open mess of `who` (her sledgehammer spin): its id until Q puts it down, else null. */
  heldTool(who) {
    const d = this.disasters.find(x => !x.short && DISASTERS[x.id]?.holds && (DISASTERS[x.id].who || 'S') === who);
    return d ? DISASTERS[d.id].holds : null;
  }

  /** Her try at his heavy tool where it lies: the open job's mess that needs it in her hands (`holds`), else null. */
  toolMess(id) {
    for (const job of this.openJobs()) {
      const step = this.nextStep(job);
      const d = job.wrong.S;
      if (step && step.who === 'M' && step.thing === id && d && DISASTERS[d]?.holds === id) return this.isBlocked(job) ? 'blocked' : d;
    }
    return null;
  }

  /** The line `who` says when an open job's thing is put on another place than its own (the job's `elsewhere`), else null. */
  elsewhere(who, thing) {
    if (!thing) return null;
    const job = this.openJobs().find(j => this.nextStep(j)?.thing === thing && j.elsewhere?.[who]);
    return job ? job.elsewhere[who] : null;
  }

  /** The line `who` says on bringing a job's thing to its place before its turn (the job's `early`), else null. */
  early(who, thing, placeRef) {
    if (!thing || !placeRef) return null;
    const job = this.openJobs().find(j => j.early?.[who] && j.steps.some(s => !s.done && s.thing === thing && s.place === placeRef.id) &&
      this.nextStep(j)?.thing !== thing);
    return job ? job.early[who] : null;
  }

  /** Marks a step done; finishes the job when it was the last one. */
  completeStep(job, step) {
    step.done = true;
    this.progressT = this.g.t;
    this.log.push({ t: this.g.t, ev: 'step', job: job.id });
    this.g.onStepDone?.(job, step);
    if (job.steps.every(s => s.done)) this.finish(job);
  }

  finish(job) {
    const g = this.g;
    job.state = 'done';
    g.m.done.add(job.id);
    for (const b of job.builds || []) g.m.built.add(b);
    this.log.push({ t: g.t, ev: 'done', job: job.id });
    g.onJobDone?.(job);
    rebuildMask(g.m);
    g.save?.('job');
  }

  // --- disasters and scoped undo ---

  /** Opens a disaster: records the inverse of each change it makes (its job's things, the actor poses, guests moved). */
  trigger(disasterId) {
    const g = this.g;
    const m = g.m;
    const def = DISASTERS[disasterId];
    if (!def) return null;
    const key = disasterId;
    this.tries[key] = (this.tries[key] || 0) + 1;
    const repeat = this.album.some(a => a.id === disasterId && a.day === this.day.day);
    // a repeat is the same mess again, there until Q like the first (playtest 2: it tidied itself, unasked); only the
    // album keeps one photo of it
    const d = { id: disasterId, job: def.job, t: g.t, short: false, repeat, until: g.t + (repeat ? SHORT_DISASTER_S : FULL_DISASTER_S),
      inverse: [], orderSeq: m.mikkel.orderSeq, conv: 'mess:' + disasterId + ':' + this.tries[key] };
    for (const [who, pose] of Object.entries(def.pose || {})) {
      const a = who === 'S' ? m.stefy : m.mikkel;
      d.inverse.push({ kind: 'pose', who, pose: a.pose, x: a.x, y: a.y, orderSeq: m.mikkel.orderSeq });
      a.pose = pose;
    }
    for (const [id, where] of Object.entries(def.moves || {})) {
      if (m.objects.has(id)) {
        const o = m.objects.get(id);
        d.inverse.push({ kind: 'thing', id, x: o.x, y: o.y, heldBy: o.heldBy, visible: o.visible });
        const z = m.zones.get(where);
        if (o.heldBy === 'M') m.mikkel.carrying = null;
        o.heldBy = null;
        if (z) {
          o.x = z.x + z.w / 2 - o.w / 2;
          o.y = z.y + 8;
        }
      } else if (m.people.has(id)) {
        const p = m.people.get(id);
        d.inverse.push({ kind: 'guest', id, x: p.x, y: p.y, moveSeq: p.moveSeq + 1, goal: p.goal ? { ...p.goal } : null });
        p.moveSeq++;
        g.walkPersonTo?.(p, where);
      }
    }
    this.disasters.push(d);
    this.progressT = g.t;
    if (def.sfx) g.sfx?.(def.sfx);
    if (!repeat) {
      const firstEver = !this.album.length;
      const firstToday = !this.album.some(a => a.day === this.day.day);
      this.album.push({ id: disasterId, caption: def.caption, day: this.day.day });
      g.flash?.(def.caption, this.album.length);
      // its reaction and why it went wrong are one exchange, in order, and only while the mess is open
      g.say(def.react, 'work', def.who, null, d.conv);
      for (const id of def.why || []) g.say(id, 'needed', g.lineWho(id), null, d.conv);
      if (def.joke === 'chair') g.say('d_chair', 'work', 'M', null, d.conv);
      // the running jokes, said for sure: the game's first mix-up names the album (a blooper reel), each day's first fires
      // him; said right after the mess's own exchange, at the mess (audit d7: waiting for a quiet moment it came 25 s late,
      // as he set the pot down, and held up the dinner's done line)
      const fired = firstEver ? 'd_album_first' : firstToday ? 'd_fired_' + this.day.day : null;
      if (fired && this.day.day >= 1 && g.lines?.get(fired)) g.say(fired, 'needed', 'S');
    } else {
      g.say('d_short', 'chatter', 'S', null, d.conv);
    }
    if (this.tries[key] === 2) {
      g.say(def.who === 'S' ? 'w_right_M' : 'w_right_S', 'hint', 'M');
      this.clueBack.add(def.job);
    }
    g.onDisaster?.(d);
    return d;
  }

  /** Q: undo the open disaster nearest to her that is on screen. */
  undoNearest() {
    const g = this.g;
    const open = this.disasters.filter(d => !d.short);
    if (!open.length) return false;
    const s = g.m.stefy;
    const placeOf = (d) => {
      const job = this.get(d.job);
      const step = job ? this.nextStep(job) : null;
      const b = step ? boxOf(g.m, refOfPlace(step.place, g.m)) : null;
      return b ? { x: b.x + b.w / 2, y: b.y + b.h } : { x: s.x, y: s.y };
    };
    open.sort((a, b) => {
      const pa = placeOf(a);
      const pb = placeOf(b);
      return Math.hypot(pa.x - s.x, pa.y - s.y) - Math.hypot(pb.x - s.x, pb.y - s.y);
    });
    const d = open.find(x => g.onScreen?.(placeOf(x)) ?? true) || open[0];
    this.undo(d);
    return true;
  }

  undo(d) {
    const g = this.g;
    const m = g.m;
    for (const inv of [...d.inverse].reverse()) {
      if (inv.kind === 'pose') {
        const a = inv.who === 'S' ? m.stefy : m.mikkel;
        if (inv.who === 'M' && m.mikkel.orderSeq !== inv.orderSeq) continue;
        a.pose = inv.pose;
      } else if (inv.kind === 'thing') {
        const o = m.objects.get(inv.id);
        o.x = inv.x;
        o.y = inv.y;
        o.visible = inv.visible;
        o.heldBy = null;
      } else if (inv.kind === 'guest') {
        const p = m.people.get(inv.id);
        if (p.moveSeq !== inv.moveSeq) continue;
        p.path = null;
        p.goal = inv.goal || null;
        p.faceAfter = null;
        p.x = inv.x;
        p.y = inv.y;
      }
    }
    this.disasters = this.disasters.filter(x => x !== d);
    rebuildMask(m);
    const def = DISASTERS[d.id];
    // was its reaction (the undo quip's setup) up at all?
    const cur0 = g.bub?.current;
    const setupShown = !def.react || !g.bub || cur0?.conv === d.conv || g.bub.records.some(r => r.conv === d.conv && r.id === def.react);
    // its reaction and why, up or still waiting, are past: the undo answers now (Ciao bølle's correction never comes
    // after the cyclist is back and checked in)
    g.bub?.cancel(d.conv, true);
    if (d.repeat && def.undo) {
      // a repeat said only its short line: the undo quip answers it at once
      g.bub?.cancel(d.conv);
      g.say(def.undo, 'reply', g.lineWho(def.undo));
    } else if (!d.short && def.undo && !setupShown) {
      // a Q before the reaction showed: the reaction comes first as her answer's setup, the quip once it was read
      g.say(def.react, 'reply', def.who);
      this.pendingUndo.push({ at: g.t + MIN_READ_S, id: def.undo, job: d.job });
    } else if (!d.short && def.undo) {
      // a reaction that has been up under 1.5 s stays readable: the undo answers once it has had that long
      const cur = g.bub?.current;
      const wait = cur && cur.conv === d.conv ? Math.max(0, MIN_READ_S - (g.bub.t - cur.start)) : 0;
      if (wait > 0) this.pendingUndo.push({ at: g.t + wait, id: def.undo, job: d.job });
      else {
        g.bub?.cancel(d.conv);
        g.say(def.undo, 'reply', g.lineWho(def.undo));
      }
    } else g.bub?.cancel(d.conv);
    this.log.push({ t: g.t, ev: 'undo', disaster: d.id });
    g.onUndo?.(d);
  }

  /**
   * Her step on a job starts while that job's undo reply still waits out a reaction's reading time: the reply is said
   * now, before the step's own lines ("Wait! Come back!" before the check-in). Returns true when one was said.
   */
  flushUndo(jobId) {
    const p = this.pendingUndo.find(x => x.job === jobId);
    if (!p) return false;
    this.pendingUndo = this.pendingUndo.filter(x => x !== p);
    this.g.say(p.id, 'reply', this.g.lineWho(p.id));
    return true;
  }

  /** Short repeats undo themselves after 1 s. */
  update(dt) {
    const g = this.g;
    for (const d of [...this.disasters]) if (d.short && g.t >= d.until) this.undo(d);
    for (const p of this.pendingUndo.filter(x => g.t >= x.at)) {
      this.pendingUndo = this.pendingUndo.filter(x => x !== p);
      g.say(p.id, 'reply', g.lineWho(p.id));
    }
    if (this.pendingSure && !g.bub?.busy && !g.modal && !g.dusk?.phase && !g.nap?.phase) {
      const { id, mess, caption } = this.pendingSure;
      const l = g.lines?.get(id);
      // the mess tidied before the line's quiet moment: it names what it was (blind D9-full-01: "Photo. For the album"
      // with nothing on screen)
      const gone = !this.disasters.some(x => x.id === mess && !x.short);
      g.say(gone && l && caption ? { ...l, text: `${caption}. ${l.text}` } : id, 'needed', 'S');
      this.pendingSure = null;
    }
    this._combo(dt);
  }

  // --- stars ---

  _combo(dt) {
    const m = this.g.m;
    const her = m.stefy.busy && !m.stefy.busy.together ? m.stefy.busy.key : this._herCarryKey();
    const his = m.mikkel.order && !m.mikkel.order.together ? 'o' + m.mikkel.orderSeq : null;
    if (her && his) {
      const key = her + '|' + his;
      if (key !== this._overlapKey) {
        this._overlapKey = key;
        this._overlap = 0;
      }
      this._overlap += dt;
      if (this._overlap >= COMBO_S && !this._comboKeys.has(key)) {
        this._comboKeys.add(key);
        this.stars.combo++;
        this.g.onCombo?.(this.stars.combo);
      }
    } else {
      this._overlapKey = null;
      this._overlap = 0;
    }
  }

  _herCarryKey() {
    const c = this.g.m.stefy.carrying;
    if (!c) return null;
    for (const j of this.openJobs()) {
      const st = this.nextStep(j);
      if (st && st.who === 'S' && st.thing === c) return 'carry:' + j.id;
    }
    return null;
  }

  guestsHappy() {
    const guests = this.day.guests || [];
    const jobsDone = this.list.filter(j => j.guest && guests.includes(j.guest)).every(j => j.state === 'done');
    return jobsDone && (!this.day.social || this.socialDone);
  }

  starCount() {
    return (this.guestsHappy() ? 1 : 0) + (this.stars.flower ? 1 : 0) + (this.stars.combo >= this.day.combo ? 1 : 0);
  }
}

export { refOfPlace };
