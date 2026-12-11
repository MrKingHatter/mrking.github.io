/** day7.js - day 7's own mechanics: the festa (everyone at their spot), the cliff path if day 5 left it, the stage, the dinner, the cake carried together, the seagull rematch and the R, Charmie and the fireworks */
import { carryFeature } from './carry.js';
import { fightFeature } from './fights.js';
import { notYours, drawStashR } from './day5.js';
import { pitchSpot } from './day2.js';
import { rebuildMask, boxOf, distToBox } from './model.js';
import { offLane } from './nav.js';
import { dropAt } from './orders.js';
import { benchByStage } from './day6.js';
import { keepStormTents, tentHome } from './day4.js';
import { tentKey } from './pitches.js';

const T = 16;
// who walks beside whom at their pitch (px from the guest)
const WITH = { joel: 'ollie', dutchWoman: 'dutchMan', liiv: 'brambuska', frenchGuest: 'ju' };
const SIDE = [-18, 4];
// the French guest's company stands on her right, the side pitch 10 leaves free (zones.js); Liiv's on her left (on her right
// the row closed the lane to pitch 7: Mikkel walked through them, p2b gate d7 overlaps)
const SIDE_OF = { frenchGuest: [18, 2] };
// Charmie's spot (px from her tent's top left): in front of it, below its solid, by the door's left side
const CHARMIE_DX = 6;
const CHARMIE_DY = 22;
// a festa spot keeps a body's width (px) off any lane (core/nav.js offLane)
const FESTA_LANE_PX = 10;
// Ricky's festa spot (tiles): at the bar's front, right of the stools. His days 3-6 spot at the yard's foot stood a body
// from Emma's cove spot, so the walk from one to the other crossed him (D7 d7wrong overlap)
const RICKY_AT = [43.8, 20.6];
// a carried cake goes down on the festa table from this far
const TABLE_REACH = 34;
// the key bar's words for each of the day's use steps, by place
const VERB = {
  cliffRocks: 'lift the rocks', bramble: 'cut the bramble', stove: 'cook the festa dinner', fireworks: 'light the fireworks',
};
// the day's places the days before left about that day 7 does not show
const HIDE = ['torchStand', 'stagePlanks', 'keyStash', 'letterE', 'towel', 'fluff1', 'fluff2', 'fluff3', 'beam', 'lanternCrates', 'moonflower'];
// what stays up all day 7 whatever the save said
const SHOW = ['stage', 'stove', 'gullNest', 'stash', 'festaTable', 'pier', 'lanterns', 'tomBasket', 'firstaid', 'mannequin', 'bin', 'roseVase'];

/** The key bar's words for a step on the stage: his planks, her flowers. */
const stageVerb = (job, st) => (st === job.steps[0] ? 'lay the last planks' : 'put flowers on the stage');

function day7Feature() {
  return {
    id: 'day7',
    recalled: new Set(),
    fireAt: null,

    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}) };
      // the cliff path: done on day 5 (the lookout is open), else it is the morning's first job (36a)
      if (m.done.has('q5cliff')) {
        const j = g.jobs.get('j36a');
        j.state = 'done';
        for (const s of j.steps) s.done = true;
        m.done.add('j36a');
      }
      this._placeGuests(g);
      benchByStage(m);
      rebuildMask(m);
      for (const id of ['forgetmenot', 'pillow']) {
        const o = m.objects.get(id);
        if (!o) continue;
        o.visible = true;
        o.carry = true;
        o.placed = null;
        o.heldBy = null;
        o.overOwner = false;
      }
      const pillow = m.objects.get('pillow');
      if (pillow) {
        pillow.x = Math.round(41.4 * T);
        pillow.y = Math.round(9.7 * T);
      }
      this._sync(g);
    },

    /** Every guest at one of their own spots (plan M5): their pitch, the bar for Ricky, the cove for Emma (the day's cast). */
    _placeGuests(g) {
      const m = g.m;
      const put = (p, x, y) => {
        p.visible = true;
        p.x = Math.round(x);
        p.y = Math.round(y);
        p.goal = null;
        p.next = null;
        p.pose = null;
      };
      // the tents up first, so no one is set down in a lane between a tent and the hedge (blind P2-full-27: a festa
      // guest in the only gap down to the beach; the walks past them went through them)
      keepStormTents(g);
      m.tents = new Set(tentKey(g).split(',').filter(Boolean));
      rebuildMask(m);
      const taken = [];
      const spot = (x, y) => {
        const at = offLane(m.mask, { x, y }, FESTA_LANE_PX, taken);
        taken.push(at);
        return at;
      };
      for (const [guest, pitch] of Object.entries(g.checkins)) {
        const p = m.people.get(guest);
        const at0 = p && pitchSpot(g, pitch);
        if (!at0) continue;
        const at = spot(at0.x, at0.y);
        put(p, at.x, at.y);
        const f = WITH[guest] && m.people.get(WITH[guest]);
        const [sx, sy] = SIDE_OF[guest] || SIDE;
        if (f) {
          const fa = spot(at.x + sx, at.y + sy);
          put(f, fa.x, fa.y);
        }
      }
      // Charmie sits in front of her own tent, tent B (blind P2-full-27: "Charmie's tent" stood where she was not)
      const dog = m.people.get('charmie');
      const home = dog && g.checkins.liiv && tentHome(g, 'stormTentB');
      const da = home && spot(home.x + CHARMIE_DX, home.y + CHARMIE_DY);
      if (da) put(dog, da.x, da.y);
      const ricky = m.people.get('ricky');
      if (ricky) put(ricky, RICKY_AT[0] * T, RICKY_AT[1] * T);
      // Tom sleeps in his basket (its art); no second Tom beside it
      const tom = m.people.get('tom');
      if (tom) tom.visible = false;
      rebuildMask(m);
    },

    save() {
      return { recalled: [...this.recalled], fireAt: this.fireAt !== null };
    },

    load(g, d) {
      if (!d) return;
      this.recalled = new Set(d.recalled || []);
      if (d.fireAt) this.fireAt = g.t;
      this._sync(g);
    },

    _shown(g, id) {
      const j = g.jobs.get(id);
      return !!j && j.state !== 'hidden';
    },

    _stepDone(g, jobId, i) {
      const j = g.jobs.get(jobId);
      return !!j && (j.state === 'done' || !!j.steps[i]?.done);
    },

    /** The day's places shown by its state (not saved: they follow the jobs). */
    _sync(g) {
      const m = g.m;
      g.festa = g.beats.fired.has('festa');
      const lookout = m.done.has('q5cliff') || m.done.has('j36a');
      if (m.done.has('j36a') && !m.done.has('q5cliff')) m.done.add('q5cliff');
      const want = {
        bramble: !this._stepDone(g, 'j36a', 1), cliffRocks: !this._stepDone(g, 'j36a', 0), cliffSteps: lookout, lookoutBench: lookout,
        // the stage's full frame has its own bunting; the loose one goes once his planks are down
        bunting: !this._stepDone(g, 'j36', 0),
        festaLights: this._shown(g, 'j36') && !m.done.has('j36'),
        festaPot: this._stepDone(g, 'j37', 0) && !m.done.has('j37'),
        cake: !m.done.has('j38'),
        fireworks: this._shown(g, 'j40'),
      };
      for (const id of HIDE) want[id] = false;
      for (const id of SHOW) want[id] = true;
      let changed = keepStormTents(g);
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v || o.heldBy) continue;
        o.visible = v;
        changed = true;
      }
      // Charmie under her pillow once it is hers (blind D8 19a: "under her pillow" with no pillow drawn): it lies over her
      // legs (game._followOwners), her head out above it
      const pillow = m.objects.get('pillow');
      if (m.done.has('j40') && pillow && !pillow.heldBy) {
        pillow.visible = true;
        pillow.carry = false;
        pillow.placed = 'charmie';
        pillow.overOwner = true;
      }
      // the festa's lights: the lit sign, the stage's bulbs, the lanterns on the beach, the table's candle
      const L = [];
      if (g.time === 'dusk' || g.time === 'night') {
        const sign = m.objects.get('sign');
        if (m.built.has('signLit') && sign) L.push([Math.round(sign.x + sign.w / 2), Math.round(sign.y + 4), 46, [255, 214, 140], 0.6]);
        const st = m.objects.get('stage');
        if (m.built.has('stageFull') && st) L.push([Math.round(st.x + st.w / 2), Math.round(st.y + 4), 44, [255, 200, 130], 0.55]);
        const lan = m.objects.get('lanterns');
        if (lan?.visible) L.push([Math.round(lan.x + 2), Math.round(lan.y + 10), 40, [255, 210, 140], 0.55]);
        const tb = m.objects.get('festaTable');
        if (tb?.visible) L.push([Math.round(tb.x + tb.w / 2), Math.round(tb.y + 6), 28, [255, 190, 110], 0.45]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      if (changed) rebuildMask(m);
    },

    /** The time since his fireworks went up (camp.js draws them), or null before. */
    fireworksT(g) {
      return this.fireAt === null ? null : g.t - this.fireAt;
    },

    _tableNear(g) {
      const b = boxOf(g.m, { type: 'obj', id: 'festaTable' });
      return !!b && distToBox(g.m.stefy.x, g.m.stefy.y, b) <= TABLE_REACH;
    },

    /** The cake's carry ends at the festa table: it goes up on it (job 38). True when it was the step. */
    putDown(g, id, t) {
      const m = g.m;
      const job = g.jobs.get('j38');
      const atTable = (t?.type === 'obj' && t.id === 'festaTable') || this._tableNear(g);
      if (id !== 'cake' || job?.state !== 'open' || !atTable) {
        // before its job opens the cake waits for the stage and dinner, wherever she stands (blind D8 17: "Not here" at the table)
        g.say(id === 'cake' && job?.state === 'hidden' ? 'w7_cake_wait' : 'w7_down', 'reply', 'S');
        return false;
      }
      const o = m.objects.get(id);
      o.heldBy = null;
      o.carry = false;
      o.visible = false;
      g.jobs.completeStep(job, job.steps[0]);
      if (job.state === 'done' && job.done) g.say(job.done, 'reply', g.lineWho(job.done));
      else g.say('w7_cake_down', 'reply', 'M');
      g.sfx('place');
      g.ev('step', job.id);
      rebuildMask(m);
      return true;
    },

    putText(g, id, t) {
      const first = [['j36', 'the stage'], ['j37', 'dinner']].filter(([j]) => g.jobs.get(j)?.state !== 'done').map(([, w]) => w);
      if (g.jobs.get('j38')?.state === 'hidden' && first.length) return `put it down (first: ${first.join(', ')})`;
      const atTable = (t?.type === 'obj' && t.id === 'festaTable') || this._tableNear(g);
      return atTable ? 'put the cake on the festa table' : 'put it down (it goes on the festa table)';
    },

    /** Her first Space on a guest at the festa is their recall of the week (one each), unless it is a job step. */
    _recall(g, t) {
      if (t?.type !== 'person' || this.recalled.has(t.id)) return false;
      const id = 'fr7_' + t.id;
      if (!g.lines.get(id) || g.jobs.evaluate('S', g.m.stefy.carrying, t).type !== 'none') return false;
      this.recalled.add(t.id);
      // a needed line still being read (the gull's exchange after the nap) is not cut by a recall: it waits its turn
      const b = g.bub;
      const reading = (b.current?.needed && b.t - b.current.start < b.current.min) || b.queue.some(q => q.needed);
      if (reading) b.sayAfter(id, 'reply', t.id);
      else g.say(id, 'reply', t.id);
      g.ev('recall', t.id);
      return true;
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      const not = notYours(g, t, 'S');
      if (not) {
        g.say(not, 'reply', 'S');
        return true;
      }
      return this._recall(g, t);
    },

    onE(g, t) {
      const not = notYours(g, t, 'M');
      if (not) {
        g.say(not, 'reply', 'M');
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      if (job.id === 'j36' && step === job.steps[0]) g.say('j36_p', 'reply', 'M');
      if (job.id === 'j37' && step === job.steps[0]) g.say('j37_pot', 'needed', 'M');
      if (job.id === 'j40' && step === job.steps[0]) {
        this.fireAt = g.t;
        g.m.built.add('fireworksUp');
        g.sfx('stamp');
        g.say('j40_bang', 'needed', 'S');
      }
      this._sync(g);
    },

    onJobDone(g, job) {
      if (job.id === 'j36a') {
        g.m.done.add('q5cliff');
        rebuildMask(g.m);
      }
      if (job.id === 'j39') g.say('j39_r', 'needed', 'S');
      this._sync(g);
    },

    onDisaster(g, d) {
      // the pillow he carried into his mess is set down by him on the undo (day 4's rule)
      const o = d.id === 'pillowAgain' && g.m.objects.get('pillow');
      if (o?.heldBy === 'M') d.carried = 'pillow';
    },

    onUndo(g, d) {
      const k = g.m.mikkel;
      if (d.carried && g.m.objects.get(d.carried)?.heldBy === 'M') dropAt(g, d.carried, k.x + 10, k.y + 4);
      // the rematch he ended badly can be fought again once the feathers are undone
      if (d.id !== 'gullBoss7') return;
      const f = g.features.find(x => x.id === 'fight');
      if (!f) return;
      Object.assign(f, { state: 'idle', t: 0, stamps: 0, blocked: false, knocks: 0, offered: false, declined: false, spot: null, diveBlocked: false });
    },

    update(g) {
      this._sync(g);
      const c = g.keyHints.active.get('eCarry');
      if (c) c.on = 'cake';
    },

    /** The coil of festa lights twinkles where it lies (blind d7-1a: a dark coil on the sand read as dirt). */
    renderWorld(ctx, g, tx, ty) {
      // the R glints in the stash until the rematch gives it back (seeded on day 5)
      drawStashR(ctx, g, tx, ty);
      const o = g.m.objects.get('festaLights');
      if (!o?.visible || o.heldBy) return;
      const cx = tx(o.x + o.w / 2);
      const cy = ty(o.y + o.h / 2);
      const a = 0.35 + 0.25 * Math.sin(g.t * 4);
      ctx.fillStyle = `rgba(255,226,150,${a.toFixed(2)})`;
      ctx.fillRect(Math.round(cx - 8), Math.round(cy - 1), 16, 2);
      ctx.fillRect(Math.round(cx - 1), Math.round(cy - 6), 2, 12);
      for (let i = 0; i < 4; i++) {
        const k = (g.t * 0.9 + i / 4) % 1;
        ctx.fillStyle = `rgba(${['255,214,90', '236,118,166', '90,170,230', '255,240,200'][i]},${(1 - k).toFixed(2)})`;
        ctx.fillRect(Math.round(cx - 6 + i * 4), Math.round(cy - 4 - k * 10), 2, 2);
      }
    },

    keybar(g, t) {
      // his held "this?" goes first: the bar says what E does with it (audit d7: "lay the last planks" while he held the lights)
      if (g.m.stefy.carrying || g.m.mikkel.held || t?.type !== 'obj') return null;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        if (!st || st.place !== t.id || st.kind !== 'use') continue;
        const verb = t.id === 'stage' ? stageVerb(job, st) : VERB[t.id];
        if (!verb) continue;
        return st.who === 'S' ? [{ key: 'Space', text: verb }] : [{ key: 'E', text: 'Mikkel, ' + verb }];
      }
      return null;
    },
  };
}

/** Day 7's features: the cake carried together, the seagull rematch, then the day's own mechanics. */
export function day7Features() {
  const day = day7Feature();
  return [
    carryFeature({ solo: 'w7_solo', far: 'w7_far', go: null, lifts: () => false,
      onPutDown: (g, id, t) => day.putDown(g, id, t), putText: (g, id, t) => day.putText(g, id, t) }),
    fightFeature({
      perch: 'gullNest', name: 'Seagull, rematch', startLine: 'w7_gull_start', wonLine: 'w7_gull_won', badId: 'gullBoss7',
      block: 'w7_gull_block', stamp: 'w7_gull_stamp', hit: 'w7_gull_hit', letme: 'w7_gull_letme', mine: 'w7_gull_mine',
      // her rematch: he never offers to take it mid-fight (blind d7-1b: his "E: yes" read as the block and ended it);
      // E on the nest before the fight is still his way in (gullBoss7)
      offer: false,
      ready: (g) => g.jobs.get('j39')?.state === 'open',
      rests: (g) => g.jobs.get('j39')?.state === 'open',
      onWin: (g) => {
        const job = g.jobs.get('j39');
        if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
      },
    }),
    day,
  ];
}
