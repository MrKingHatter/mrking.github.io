/** day5.js - day 5's own mechanics: the storm's mess, the carry together (the beam, the crates), the pier, two tents at once, the letters, the seagull boss, the cliff path */
import { carryFeature } from './carry.js';
import { fightFeature } from './fights.js';
import { openCheckin, isWaiting, checkinKeys, walkWithGuests } from './day2.js';
import { tentHome } from './day4.js';
import { standPoint, rebuildMask, boxOf, distToBox } from './model.js';
import { dropAt, clearHeld } from './orders.js';
import { walkMikkel } from './walk.js';

const TENTS = ['stormTentA', 'stormTentB'];
const LETTERS = { fallenM: 'letter M', fallenP: 'letter P', fallenG: 'letter G' };
const MESS = ['mess1', 'mess2', 'mess3', 'mess4'];
// what the days before left out that day 5 does not show
const HIDE = ['guanciale', 'rope', 'letterI', 'fallenPine', 'jam'];
// the places the camp keeps from day 4 (the plants' table, the lamp's rock, the rose)
const KEEP_D4 = ['lighthouseRock', 'shelf'];
// a carried thing goes down at the pier from this far (the sand at its root is the nearest ground)
const PIER_REACH = 34;
// where the storm's letters lie on day 5: the M up in the washing-line pine, the P on the reception roof, the G by the bench
const LETTER_AT = { fallenM: [19.3, 11.7], fallenP: [35.2, 4.9], fallenG: [26.4, 18.6] };
// the pine and its washing line stand where the M hangs: while the M is to fetch, a key on them is a key on the M
const M_HOLDERS = ['pine', 'washingLine'];
// the key bar's words for each of the day's any-order steps, by place
const VERB = {
  mess1: 'haul the branch', mess2: 'sweep the leaves', mess3: 'haul the branch', mess4: 'sweep the leaves',
  fallenM: 'fetch the M', fallenP: 'fetch the P', fallenG: 'pick up the G', sign: 'hang the letters',
  bramble: 'cut the bramble', cliffRocks: 'lift the rocks',
};

const R_GLYPH = ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'];

/**
 * The sign's lost R in the half of the stash the seagull kept (day 5 on, until day 7's rematch gives it all back): a red
 * R with a glint, so "every letter" on day 7 is earned.
 */
export function drawStashR(ctx, g, tx, ty) {
  const o = g.m.objects.get('stash');
  if (!o?.visible || g.m.built.has('stashBack')) return;
  const x = tx(o.x + 22);
  const y = ty(o.y + 2);
  // a cream tile behind the red letter, so it reads on the brown stash
  ctx.fillStyle = '#f6ecd8';
  ctx.fillRect(x - 1, y - 1, 5, 7);
  ctx.fillStyle = '#d0302a';
  R_GLYPH.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] === 'X') ctx.fillRect(x + i, y + j, 1, 1);
  });
  if (Math.floor(g.t * 3) % 3) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 3, y - 2, 1, 3);
  ctx.fillRect(x + 2, y - 1, 3, 1);
}

/** A job that says whose step is next (the tents, day 6's torch and stage): the next step on this place is the other one's; its line, or null. */
export function notYours(g, t, who) {
  if (!t || t.type !== 'obj') return null;
  for (const job of g.jobs.openJobs()) {
    if (!job.notYours || job.anyOrder) continue;
    const st = g.jobs.nextStep(job);
    if (st && st.place === t.id && st.who !== who) return job.notYours[who];
  }
  return null;
}

function day5Feature() {
  return {
    id: 'day5',
    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}) };
      Object.keys(g.day.checkins).forEach((id, i) => {
        for (const p of [m.people.get(id), m.people.get(g.day.checkins[id].with)]) {
          if (!p) continue;
          p.yields = true;
          p.yieldRank = i;
        }
      });
      for (const [id, [x, y]] of Object.entries(LETTER_AT)) {
        const o = m.objects.get(id);
        if (!o) continue;
        o.x = Math.round(x * 16);
        o.y = Math.round(y * 16);
      }
      const cy = m.objects.get('cyclamen');
      if (cy) cy.visible = true;
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, bag: { ...(g.bag || {}) }, best: !!g.jobs.socialBest };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      g.jobs.socialBest = !!d.best;
      this._sync(g);
    },

    _stepDone(g, jobId, place) {
      const j = g.jobs.get(jobId);
      return !!j && (j.state === 'done' || j.steps.some(s => s.place === place && s.done));
    },

    /** The day's places shown by its state (not saved: they follow the jobs). */
    _sync(g) {
      const m = g.m;
      const want = {
        pier: true, pierEnd: m.built.has('pier'), lanterns: m.built.has('lanterns'), hammock: m.built.has('hammock'),
        stash: m.built.has('stash'), gullNest: true, bridge: true, roseVase: m.built.has('roseVase'),
        beam: !m.done.has('j24'), lanternCrates: !m.done.has('j28'), driftwood: !m.built.has('pier'),
        bramble: !this._stepDone(g, 'q5cliff', 'bramble'), cliffRocks: !this._stepDone(g, 'q5cliff', 'cliffRocks'),
        cliffSteps: m.done.has('q5cliff'), lookoutBench: m.done.has('q5cliff'),
      };
      for (const id of HIDE) want[id] = false;
      for (const id of KEEP_D4) want[id] = true;
      for (const id of MESS) want[id] = !this._stepDone(g, 'j23', id);
      for (const id of Object.keys(LETTERS)) want[id] = !this._stepDone(g, 'j27', id);
      for (const id of TENTS) want[id] = !!g.checkins.liiv;
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      for (const id of TENTS) {
        const o = m.objects.get(id);
        const home = tentHome(g, id);
        if (!o || !home || (o.x === home.x && o.y === home.y)) continue;
        o.x = home.x;
        o.y = home.y;
        changed = true;
      }
      // the lanterns light the beach from dusk
      const L = [];
      const lit = g.time === 'dusk' || g.time === 'night';
      const lan = m.objects.get('lanterns');
      if (lit && lan?.visible) L.push([Math.round(lan.x + 2), Math.round(lan.y + 10), 40, [255, 210, 140], 0.55]);
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      if (changed) rebuildMask(m);
    },

    /** A storm tent still saggy from the storm (his pitching not done yet): the art flaps it (gfx/art/places.js). */
    flapping(g, id) {
      if (!TENTS.includes(id)) return false;
      const def = g.day.jobs.find(j => j.steps[0]?.place === id);
      const job = def && g.jobs.get(def.id);
      return !!job && job.state !== 'done' && !job.steps[0].done;
    },

    /** An open any-order job's undone step on this place (the mess, the letters, the cliff path), or null. */
    _anyStep(g, t) {
      if (!t || t.type !== 'obj') return null;
      for (const job of g.jobs.openJobs()) {
        if (!job.anyOrder) continue;
        const step = job.steps.find(s => !s.done && s.kind === 'use' && s.place === t.id);
        if (step) return { job, step, early: step.last && job.steps.some(s => s !== step && !s.done) };
      }
      return null;
    },

    /** The pine (or its line) while the M still hangs in it is the M (blind d5-1c: E on the pine only chatted). */
    _mFor(g, t) {
      if (!t || t.type !== 'obj' || !M_HOLDERS.includes(t.id)) return t;
      const ref = { type: 'obj', id: 'fallenM' };
      return g.m.objects.get('fallenM')?.visible && this._anyStep(g, ref) ? ref : t;
    },

    /** A job that says whose step is next (the tents): the next step on this place is the other one's. */
    _notYours(g, t, who) {
      return notYours(g, t, who);
    },

    _pierNear(g) {
      const b = boxOf(g.m, { type: 'obj', id: 'pier' });
      return !!b && distToBox(g.m.stefy.x, g.m.stefy.y, b) <= PIER_REACH;
    },

    /** The carry's end at the pier: the beam laid at its root (j24), the crates' posts up (j28). True when it was a step. */
    putDown(g, id, t) {
      const m = g.m;
      const job = g.jobs.openJobs().find(j => g.jobs.nextStep(j)?.kind === 'carry' && g.jobs.nextStep(j).thing === id);
      const atPier = (t?.type === 'obj' && t.id === 'pier') || this._pierNear(g);
      if (!job || !atPier) {
        g.say('w5_down', 'reply', 'S');
        return false;
      }
      if (g.jobs.isBlocked(job)) return false;
      const o = m.objects.get(id);
      const pier = m.objects.get('pier');
      o.heldBy = null;
      o.carry = false;
      if (id === 'beam') {
        o.x = Math.round(pier.x + pier.w / 2 - o.w / 2);
        o.y = Math.round(pier.y + 4);
      } else o.visible = false;
      g.jobs.completeStep(job, g.jobs.nextStep(job));
      if (job.state === 'done' && job.done) g.say(job.done, 'reply', g.lineWho(job.done));
      else g.say(id === 'beam' ? 'w5_beam_down' : 'w5_crates_down', 'reply', id === 'beam' ? 'S' : 'M');
      g.sfx('place');
      g.ev('step', job.id);
      rebuildMask(m);
      return true;
    },

    putText(g, id, t) {
      const atPier = (t?.type === 'obj' && t.id === 'pier') || this._pierNear(g);
      const job = g.jobs.openJobs().find(j => g.jobs.nextStep(j)?.thing === id);
      return atPier && job ? 'put it down at the pier' : 'put it down (it goes to the pier)';
    },

    onSpace(g, t) {
      const m = g.m;
      const s = m.stefy;
      // Ju's social panel asked for while a needed line is up or waiting opens right after it
      const so = g.day.social;
      if (t?.type === 'person' && t.id === so.guest && m.done.has(so.after) && !g.jobs.socialDone && g.bub.talking) {
        this.socialWait = t;
        g.ev('social-wait');
        return true;
      }
      // a waiting guest: the picture map (the check-in is hers)
      if (t?.type === 'person' && g.day.checkins[t.id] && isWaiting(g, t.id)) {
        const ci = g.day.checkins[t.id];
        const job = g.jobs.get(ci.job);
        if (g.jobs.isBlocked(job) || s.busy || s.pose) return false;
        openCheckin(g, t.id, ci, job, () => this._sync(g), true);
        return true;
      }
      if (s.busy || s.pose) return false;
      const any = this._anyStep(g, this._mFor(g, t));
      if (any) {
        const { job, step } = any;
        if (g.jobs.isBlocked(job)) {
          g.say('w_blocked', 'reply', 'M');
          return true;
        }
        if (step.who !== 'S' || any.early) {
          g.say(any.early ? 'w5_sign_wait' : step.place === 'sign' ? 'w5_sign_high' : job.notYours.S, 'reply', 'S');
          return true;
        }
        if (s.carrying) dropAt(g, s.carrying, s.x, s.y + 6);
        s.busy = { kind: 'use', job: job.id, until: g.t + (step.dur || 1), key: 'step:' + job.id + ':' + g.t.toFixed(2), step, still: true };
        g.ev('step', job.id);
        return true;
      }
      const not = this._notYours(g, t, 'S');
      if (not) {
        g.say(not, 'reply', 'S');
        return true;
      }
      // the pier before the beam is there: the beam comes first, together
      const j24 = g.jobs.get('j24');
      if (t?.type === 'obj' && t.id === 'pier' && j24?.state === 'open' && !j24.steps[0].done && !s.carrying) {
        g.say('w5_beam_first', 'reply', 'S');
        return true;
      }
      return false;
    },

    onE(g, target) {
      const m = g.m;
      const k = m.mikkel;
      const t = this._mFor(g, target);
      const any = this._anyStep(g, t);
      if (any) {
        const { job, step } = any;
        if (g.jobs.isBlocked(job)) {
          g.say('w_blocked', 'reply', 'M');
          return true;
        }
        if (any.early) {
          g.say('w5_sign_wait', 'reply', 'S');
          return true;
        }
        if (step.who !== 'M') {
          g.say(job.notYours.M, 'reply', 'M');
          return true;
        }
        if (k.order?.kind === 'd5use' && k.order.step === step) return true;
        clearHeld(g);
        if (k.carrying) dropAt(g, k.carrying, k.x, k.y);
        g.there();
        k.orderSeq++;
        k.order = { kind: 'd5use', job: job.id, step, phase: 'go', t: 0, seq: k.orderSeq, place: t };
        k.path = null;
        g.ev('youDo', t.id);
        return true;
      }
      const not = this._notYours(g, t, 'M');
      if (not) {
        g.say(not, 'reply', 'M');
        return true;
      }
      return false;
    },

    drivesMikkel(g, dt) {
      const k = g.m.mikkel;
      const o = k.order;
      if (!o || o.kind !== 'd5use') return false;
      if (o.phase === 'go') {
        const goal = standPoint(g.m, o.place);
        if (!goal || walkMikkel(g, goal, dt) !== 'moving') {
          o.phase = 'work';
          o.t = o.step.dur || 1;
          const b = boxOf(g.m, o.place);
          if (b) {
            const dx = b.x + b.w / 2 - k.x;
            const dy = b.y + b.h / 2 - k.y;
            const l = Math.hypot(dx, dy) || 1;
            k.fx = dx / l;
            k.fy = dy / l;
          }
        }
      } else if ((o.t -= dt) <= 0) {
        const job = g.jobs.get(o.job);
        k.order = null;
        if (job?.state !== 'open' || o.step.done) return true;
        g.jobs.completeStep(job, o.step);
        // his step ends on its own clock: the job's done line waits behind a talk that is up (matrix d: the gull's exchange)
        if (job.state === 'done' && job.done) g.say(job.done, 'needed', g.lineWho(job.done));
        g.sfx(o.step.place === 'sign' ? 'hammer' : 'place');
        g.ev('step', job.id);
      }
      return true;
    },

    onStepDone(g, job, step) {
      g.bag ||= {};
      if (job.id === 'j27' && LETTERS[step.place]) g.bag[LETTERS[step.place]] = 1;
      if (job.id === 'j27' && step.place === 'sign') for (const b of Object.values(LETTERS)) delete g.bag[b];
      this._sync(g);
    },

    onJobDone(g) {
      this._sync(g);
    },

    renderWorld(ctx, g, tx, ty) {
      drawStashR(ctx, g, tx, ty);
    },

    onUndo(g, d) {
      // the boss fight he ended badly can be fought again once the feathers are undone
      if (d.id !== 'gullBoss') return;
      const f = g.features.find(x => x.id === 'fight');
      if (!f) return;
      Object.assign(f, { state: 'idle', t: 0, stamps: 0, blocked: false, knocks: 0, offered: false, declined: false, spot: null, diveBlocked: false });
    },

    update(g) {
      walkWithGuests(g);
      if (this.socialWait && !g.bub.talking && !g.modal && !g.dusk.phase) {
        const t = this.socialWait;
        this.socialWait = null;
        g.special(t);
      }
      this._sync(g);
      // the check-in key hint stands over the French guest while she waits at the desk; the carry's over the thing to carry
      const h = g.keyHints.active.get('checkin');
      if (h) h.on = isWaiting(g, 'frenchGuest') ? 'frenchGuest' : null;
      const c = g.keyHints.active.get('eCarry');
      if (c) c.on = g.m.objects.get('beam')?.visible && !g.m.done.has('j24') ? 'beam' : 'lanternCrates';
    },

    keybar(g, t) {
      const ci = checkinKeys(g, t);
      if (ci) return ci;
      const m = g.m;
      if (m.stefy.carrying) return null;
      const any = this._anyStep(g, this._mFor(g, t));
      if (any) {
        const v = VERB[any.step.place] || 'do it';
        if (any.early) {
          const n = any.job.steps.filter(s => !s.done && !s.last).length;
          return [{ key: 'Sign', text: `needs ${n} more letter${n === 1 ? '' : 's'}` }];
        }
        return any.step.who === 'S' ? [{ key: 'Space', text: v }] : [{ key: 'E', text: 'Mikkel, ' + v }];
      }
      if (t?.type === 'obj' && TENTS.includes(t.id)) {
        const job = g.jobs.openJobs().find(j => g.jobs.nextStep(j)?.place === t.id);
        const st = job && g.jobs.nextStep(job);
        if (st) return st.who === 'M' ? [{ key: 'E', text: 'Mikkel, pitch it again' }] : [{ key: 'Space', text: 'peg it, add a flower', short: 'peg it' }];
      }
      const j24 = g.jobs.get('j24');
      if (t?.type === 'obj' && t.id === 'pier' && j24?.state === 'open') {
        const st = g.jobs.nextStep(j24);
        if (st === j24.steps[0]) return [{ key: 'Pier', text: 'the beam first (E on the beam)' }];
        if (st === j24.steps[1]) return [{ key: 'Space', text: 'lay the planks', short: 'lay planks' }];
        return [{ key: 'E', text: 'Mikkel, nail the planks' }];
      }
      return null;
    },
  };
}

/** Day 5's features: the carry together (the beam, the crates), the seagull boss's fight, then the day's own mechanics. */
export function day5Features() {
  const day = day5Feature();
  return [
    carryFeature({ solo: 'w5_solo', far: 'w5_far', go: null, lifts: () => false,
      onPutDown: (g, id, t) => day.putDown(g, id, t), putText: (g, id, t) => day.putText(g, id, t) }),
    fightFeature({
      perch: 'gullNest', name: 'Seagull boss', startLine: 'w5_gull_start', wonLine: 'w5_gull_won', badId: 'gullBoss',
      block: 'w5_gull_block', stamp: 'w5_gull_stamp', hit: 'w5_gull_hit', letme: 'w5_gull_letme', mine: 'w5_gull_mine',
      // her fight: he never offers to take it mid-fight (blind L1-13: his "E: yes" read as the block and ended it; day 7's
      // fix); E on the nest before the fight is still his way in (gullBoss)
      offer: false,
      ready: (g) => g.jobs.get('j29')?.state === 'open',
      rests: (g) => g.jobs.get('j29')?.state === 'open',
      onWin: (g) => {
        const job = g.jobs.get('j29');
        if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
        // the R glints in the half of the stash it kept (the seed of day 7's payoff)
        g.say('w5_gull_r', 'needed', 'S');
      },
    }),
    day,
  ];
}
