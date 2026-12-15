/** day5.js - day 5's own mechanics (outline-d5.md): the storm's branch to the woodpile, the beam carried together and the pier, three lanterns, the quiet evening on the pier with the jellies */
import { carryFeature } from './carry.js';
import { checkinDayFeature } from './checkin.js';
import { rebuildMask, boxOf, distToBox } from './model.js';
import { dropAt } from './orders.js';
import { parkWeek } from './pitches.js';
import { keepStormTents } from './day4.js';
import { nearestWalkable } from './nav.js';
import { GUESTS } from '../data/guests.js';

const T = 16;
// a carried thing goes down at the pier from this far (the sand at its root is the nearest ground)
const PIER_REACH = 34;
// where the storm left its branch on day 4 (day 4's stormBranch under the tall pine), when the day before did not say
const BRANCH_AT = [18.4, 15.0];
// what the cut day 5 left on the map from the days before (the chores, the letters, the cliff path, the loot)
const GONE = ['mess1', 'mess2', 'mess3', 'mess4', 'driftwood', 'fallenM', 'fallenP', 'fallenG', 'bramble', 'cliffRocks', 'cliffSteps',
  'lookoutBench', 'stash', 'lanternCrates', 'stormTentB', 'stormBranch', 'bridge'];
const LANTERNS = ['lantern1', 'lantern2', 'lantern3'];
// the pier evening (playtest 5, 5.7): where the camp stands to watch, on the pier and along the shore by it (px), and the
// glowing jellies drifting in the sea below it ([x, y] px, each its own drift)
// (everyone gets a spot of their own, who came with someone too: side by side they stood in each other; the pier's root is
// left for her and him)
const PIER_SPOTS = [[368, 606]];
// (none behind the cairn, at about (330-344, 485-505): who stood there was hard to reach, playtest 6 round 2)
const SHORE_SPOTS = [[338, 548], [404, 548], [294, 546], [448, 548], [250, 544], [316, 522], [360, 522], [404, 522], [272, 520],
  [448, 522], [294, 498], [470, 522], [382, 498], [426, 498]];
// they set off one after another, so the gap in the hedge down to the beach never jams
const EVENING_GAP_S = 1.2;
// the dusk waits for them this long at most
const EVENING_MAX_S = 40;
const JELLIES = [[300, 596], [330, 612], [404, 600], [430, 616], [262, 610], [452, 598], [318, 630], [418, 634], [282, 624]];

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
      // the lanterns he lit glow from the evening on
      const L = [];
      const lan = m.objects.get('lanterns');
      if (m.built.has('lanternsLit') && lan && (g.time === 'dusk' || g.time === 'night')) {
        for (let i = 0; i < 3; i++) L.push([Math.round(lan.x + 6 + i * 14), Math.round(lan.y + 6), 34, [255, 210, 140], 0.5]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      // Liiv's tent from day 4 stays on her pitch all week (playtest 4, 5.3)
      if (keepStormTents(g)) changed = true;
      if (changed) rebuildMask(m);
    },

    /** The dusk waits while the camp is still walking out to the pier (at most EVENING_MAX_S after the evening began). */
    holdsDusk(g) {
      if (!this.gathered || g.t - (this.eveAt ?? g.t) > EVENING_MAX_S) return false;
      return !!this.walkers?.length || !!this.walking?.some(id => g.m.people.get(id)?.goal);
    },

    /** The pier evening has begun (its beat fired). */
    evening(g) {
      return !!g.beats?.fired.has('evening');
    },

    /** The evening: everyone the camp has walks out to watch, on the pier and along the shore by it (who came with someone, with them). */
    _gather(g) {
      const m = g.m;
      const pier = m.objects.get('pier');
      // (a guest of today still waiting for a pitch stays at reception: the dusk waits for them there)
      const placed = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
      const lead = (p) => (p.follows ? m.people.get(p.follows) : p);
      const who = [...m.people.values()].filter(p => p.visible && (GUESTS[p.id] || p.id === 'emma' || p.id === 'cyclist') &&
        !(g.day.checkins?.[lead(p)?.id] && !placed[lead(p)?.id]));
      if (pier) who.sort((a, b) => Math.hypot(a.x - pier.x, a.y - pier.y) - Math.hypot(b.x - pier.x, b.y - pier.y));
      const taken = [];
      this.walkers = [];
      this.walking = [];
      this.eveAt = g.t;
      for (const p of who) {
        const list = [...PIER_SPOTS, ...SHORE_SPOTS];
        const spot = list.map(([x, y]) => nearestWalkable(m.mask, x, y, 10)).find(at => at && !taken.some(q => Math.hypot(q.x - at.x, q.y - at.y) < 20));
        if (!spot) break;
        taken.push(spot);
        this.walkers.push({ id: p.id, spot, at: g.t + this.walkers.length * EVENING_GAP_S });
      }
      g.ev('evening', 'gather');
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
        // the pier is walkable as soon as it is nailed (playtest 5, 5.6: only once the hammer was home)
        g.m.built.add('pierNailed');
        rebuildMask(g.m);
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
      if (!this.gathered && this.evening(g)) {
        this.gathered = true;
        this._gather(g);
      }
      // the walkers set off in turn
      while (this.walkers?.length && g.t >= this.walkers[0].at) {
        const w = this.walkers.shift();
        const p = g.m.people.get(w.id);
        if (!p?.visible) continue;
        // who came with someone takes their own spot tonight (they stood in each other at their side)
        p.follows = null;
        // a watcher keeps their spot: nobody steps aside for her walking past (playtest 6 round 2; core/walk.js makeRoom)
        p.stay = true;
        // where they stay: the next day finds them back at their camp, not on the shore (playtest 6, F1; core/save.js)
        p.home ??= { x: Math.round(p.goal?.x ?? p.x), y: Math.round(p.goal?.y ?? p.y) };
        this.walking.push(p.id);
        p.goal = { x: w.spot.x, y: w.spot.y };
        p.next = null;
        p.faceAfter = { fx: 0, fy: 1 };
      }
      // the carry's key hint stands over the beam while it waits on the beach
      const c = g.keyHints.active.get('eCarry');
      if (c) c.on = g.m.objects.get('beam')?.visible && !this._stepDone(g, 'j24', 0) ? 'beam' : null;
    },

    /** The jellies in the sea below the pier, glowing from the evening on: slow, each on its own drift (playtest 5, 5.7). */
    renderWorld(ctx, g, tx, ty) {
      if (!this.evening(g) || (g.time !== 'dusk' && g.time !== 'night')) return;
      JELLIES.forEach(([bx, by], i) => {
        const x = Math.round(tx(bx + Math.sin(g.t * 0.3 + i * 1.7) * 9));
        const y = Math.round(ty(by + Math.sin(g.t * 0.5 + i * 2.3) * 3));
        const pulse = Math.floor(g.t * 1.5 + i) % 2;
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = i % 3 ? '#80d0ff' : '#f0a8e8';
        ctx.fillRect(x - 4, y - 3, 9, 6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = i % 3 ? '#c8f0ff' : '#f8d8f4';
        ctx.fillRect(x - 2 - pulse, y - 1, 5 + pulse * 2, 2);
        ctx.fillRect(x - 1, y - 2, 3, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y - 2, 1, 1);
        ctx.fillStyle = i % 3 ? '#80c8f0' : '#e0a0e0';
        for (const dx of [-1, 1]) ctx.fillRect(x + dx, y + 1, 1, 2 + ((i + pulse) % 2));
      });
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
