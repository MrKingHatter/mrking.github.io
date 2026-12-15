/** day5.js - day 5's own mechanics (outline-d5.md): the storm's branch to the woodpile, the beam carried together and the pier, three lanterns, game night */
import { carryFeature } from './carry.js';
import { checkinDayFeature } from './checkin.js';
import { rebuildMask, boxOf, distToBox } from './model.js';
import { dropAt } from './orders.js';
import { parkWeek } from './pitches.js';
import { keepStormTents } from './day4.js';
import { drawText, textWidth } from './font.js';

const T = 16;
// a carried thing goes down at the pier from this far (the sand at its root is the nearest ground)
const PIER_REACH = 34;
// where the storm left its branch on day 4 (day 4's stormBranch under the tall pine), when the day before did not say
const BRANCH_AT = [18.4, 15.0];
// what the cut day 5 left on the map from the days before (the chores, the letters, the cliff path, the loot)
const GONE = ['mess1', 'mess2', 'mess3', 'mess4', 'driftwood', 'fallenM', 'fallenP', 'fallenG', 'bramble', 'cliffRocks', 'cliffSteps',
  'lookoutBench', 'stash', 'lanternCrates', 'stormTentB', 'stormBranch', 'bridge'];
const LANTERNS = ['lantern1', 'lantern2', 'lantern3'];
const FUN = 'IT WAS SO MUCH FUNNNN';

/** A job that says whose step is next (day 6's torch, day 7): the next step on this place is the other one's; its line, or null. */
export function notYours(g, t, who) {
  if (!t || t.type !== 'obj') return null;
  for (const job of g.jobs.openJobs()) {
    if (!job.notYours || job.anyOrder) continue;
    const st = g.jobs.nextStep(job);
    if (st && st.place === t.id && st.who !== who) return job.notYours[who];
  }
  return null;
}

/** Day 7's sign R in the seagull's stash (the stash is cut with day 5's seagull: nothing to draw). */
export function drawStashR() {}

/** How many lanterns hang on the posts by the pier (0-3). */
export function lanternsHung(g) {
  const j = g.jobs.get('j28');
  if (!j) return g.m.built.has('lanternsLit') ? 3 : 0;
  return j.state === 'done' ? 3 : j.steps.filter(s => s.done && s.thing).length;
}

function day5Feature() {
  return {
    id: 'day5',
    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
      // Ju came for game night: her own guest (her own pitch), not the French guest's follower
      const ju = m.people.get('ju');
      if (ju) ju.follows = null;
      // the storm's branch still lies on the main path (day 4 dropped it there)
      const br = m.objects.get('fallenBranch');
      if (br && !m.done.has('jBranch') && !br.heldBy && !br.visible) {
        br.visible = true;
        br.x = Math.round(BRANCH_AT[0] * T);
        br.y = Math.round(BRANCH_AT[1] * T);
      }
      // the hammer where he left it on day 2: leaning on the cairn's right (as core/day2.js leaves it)
      const h = m.objects.get('sledgehammer');
      const cairn = m.objects.get('cairn');
      if (h && cairn && !m.done.has('j24')) {
        h.visible = true;
        h.carry = true;
        h.placed = 'cairn';
        h.x = Math.round(cairn.x + cairn.w + 1);
        h.y = Math.round(cairn.y + cairn.h - h.h);
      }
      for (const id of LANTERNS) {
        const o = m.objects.get(id);
        if (o && !m.done.has('j28')) o.visible = true;
      }
      const beam = m.objects.get('beam');
      if (beam) beam.visible = true;
      if (parkWeek(g)) rebuildMask(m);
      this._sync(g);
      this.ready = true;
    },

    save() {
      return {};
    },

    load(g) {
      this._sync(g);
    },

    _stepDone(g, jobId, i) {
      const j = g.jobs.get(jobId);
      return !!j && (j.state === 'done' || !!j.steps[i]?.done);
    },

    /** The day's places shown by its state (not saved: they follow the jobs and the rent). */
    _sync(g) {
      const m = g.m;
      const picked = m.built.has('cyclamenPicked') || ['held', 'paid'].includes(g.rent?.phase);
      const want = { pier: true, lanterns: true, woodpile: true, cairn: true, beam: !this._stepDone(g, 'j24', 1) && !m.done.has('j24'),
        cyclamen: m.done.has('jBranch') && !picked };
      for (const id of GONE) want[id] = false;
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v || o.heldBy) continue;
        o.visible = v;
        // a thing shown or hidden by the day's state says so in the event log (the persistence check reads its cause)
        g.ev(v ? 'show' : 'hide', id);
        // the cause, logged (class 2: nothing appears or vanishes without one)
        if (this.ready) g.ev('show', id);
        changed = true;
      }
      // the lanterns he lit glow from game night on
      const L = [];
      const lan = m.objects.get('lanterns');
      if (m.built.has('lanternsLit') && lan && (g.time === 'dusk' || g.time === 'night' || this.funOn(g))) {
        for (let i = 0; i < 3; i++) L.push([Math.round(lan.x + 6 + i * 14), Math.round(lan.y + 6), 34, [255, 210, 140], 0.5]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      // Liiv's tent from day 4 stays on her pitch all week (playtest 4, 5.3)
      if (keepStormTents(g)) changed = true;
      if (changed) rebuildMask(m);
    },

    /** Game night fills the screen while her "IT WAS SO MUCH FUNNNN" is up. */
    funOn(g) {
      return g.bub?.current?.line.id === 'b5_fun';
    },

    _pierNear(g) {
      const b = boxOf(g.m, { type: 'obj', id: 'pier' });
      return !!b && distToBox(g.m.stefy.x, g.m.stefy.y, b) <= PIER_REACH;
    },

    /** The carry's end at the pier: the beam laid at its root (the pier's first step). True when it was a step. */
    putDown(g, id, t) {
      const m = g.m;
      const job = g.jobs.get('j24');
      const st = job?.state === 'open' ? g.jobs.nextStep(job) : null;
      const atPier = (t?.type === 'obj' && t.id === 'pier') || this._pierNear(g);
      if (!st || st.kind !== 'carry' || st.thing !== id || !atPier) {
        g.say('w5_down', 'reply', 'S');
        return false;
      }
      const o = m.objects.get(id);
      const pier = m.objects.get('pier');
      o.heldBy = null;
      o.carry = false;
      o.x = Math.round(pier.x + pier.w / 2 - o.w / 2);
      o.y = Math.round(pier.y + 4);
      g.jobs.completeStep(job, st);
      g.say('w5_beam_down', 'reply', 'S');
      g.sfx('place');
      g.ev('step', job.id);
      rebuildMask(m);
      return true;
    },

    putText(g, id, t) {
      const atPier = (t?.type === 'obj' && t.id === 'pier') || this._pierNear(g);
      return atPier ? 'put it down at the pier' : 'put it down (it goes to the pier)';
    },

    onStepDone(g, job, step) {
      // nailed: the beam is part of the pier; the hammer is set down where he stood, on reachable ground, and goes home to
      // the shed when she points him (playtest 4, 5.6: he ran off to the shed on his own)
      if (job.id === 'j24' && step === job.steps[1]) {
        const k = g.m.mikkel;
        dropAt(g, 'sledgehammer', k.x + 16, k.y + 4);
        const h = g.m.objects.get('sledgehammer');
        if (h) {
          h.carry = true;
          h.placed = null;
        }
        g.say('w5_nailed', 'work', 'M');
      }
      this._sync(g);
    },

    onJobDone(g) {
      this._sync(g);
    },

    update(g) {
      this._sync(g);
      // the carry's key hint stands over the beam while it waits on the beach
      const c = g.keyHints.active.get('eCarry');
      if (c) c.on = g.m.objects.get('beam')?.visible && !this._stepDone(g, 'j24', 0) ? 'beam' : null;
    },

    renderOver(ctx, g, tx, ty) {
      if (!this.funOn(g)) return;
      const c = g.cam;
      const x0 = tx(c.x);
      const y0 = ty(c.y);
      ctx.fillStyle = 'rgba(20,16,40,0.55)';
      ctx.fillRect(x0, y0, c.w, c.h);
      const sc = 2;
      const w = textWidth(FUN) * sc;
      ctx.save();
      ctx.translate(Math.round(x0 + c.w / 2 - w / 2), Math.round(y0 + c.h / 2 - 12));
      ctx.scale(sc, sc);
      drawText(ctx, FUN, 0, 0, '#ffe7a8', '#3a2040');
      ctx.restore();
    },
  };
}

/** Day 5's features: the check-ins, the beam carried together, then the day's own mechanics. */
export function day5Features() {
  const day = day5Feature();
  return [
    checkinDayFeature(),
    carryFeature({ solo: 'w5_solo', far: 'w5_far', go: null, lifts: () => false,
      onPutDown: (g, id, t) => day.putDown(g, id, t), putText: (g, id, t) => day.putText(g, id, t) }),
    day,
  ];
}
