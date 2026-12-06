/** day6.js - day 6's own mechanics: the dark and his torch, the first-aid shed's key and the letter E, the boar at the bins, Tom's basket and the fluff trail, the half stage */
import { torchFeature } from './torch.js';
import { fightFeature } from './fights.js';
import { notYours } from './day5.js';
import { rebuildMask } from './model.js';

const FLUFF = ['fluff1', 'fluff2', 'fluff3'];
// where Tom sleeps: the basket's middle, feet on its rim (tile coords)
const TOM_AT = [41.1, 8.0];
// the key bar's words for each of the day's steps, by place
const VERB = {
  torchStand: 'take the torch', keyStash: 'take the key', firstaid: 'open the shed', letterE: 'take the E',
  fluff1: 'follow the fluff', fluff2: 'follow the fluff', fluff3: 'follow the fluff', tomBasket: 'look in, quietly',
  stagePlanks: 'lay the planks', bunting: 'hang the bunting',
};

/** The dark is on from the torch to the dusk pan (the pan, the book and the porch are lit). */
const darkNow = (g) => g.m.done.has('j30') && !g.dusk.phase;

function day6Feature() {
  return {
    id: 'day6',
    init(g) {
      g.checkins = { ...(g.prev?.checkins || {}) };
      const tom = g.m.people.get('tom');
      if (tom) {
        tom.x = Math.round(TOM_AT[0] * 16);
        tom.y = Math.round(TOM_AT[1] * 16);
        tom.pose = 'nap';
      }
      const bud = g.m.objects.get('moonflower');
      if (bud) bud.visible = true;
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, bag: { ...(g.bag || {}) } };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      this._sync(g);
    },

    _shown(g, id) {
      const j = g.jobs.get(id);
      return !!j && j.state !== 'hidden';
    },

    _stepDone(g, jobId, place) {
      const j = g.jobs.get(jobId);
      return !!j && (j.state === 'done' || j.steps.some(s => s.place === place && s.done));
    },

    /** The day's places shown by its state (not saved: they follow the jobs). */
    _sync(g) {
      const m = g.m;
      if (darkNow(g) && g.time !== 'night') g.setTime('night');
      const want = {
        torchStand: !m.done.has('j30'),
        keyStash: !this._stepDone(g, 'j31', 'keyStash'),
        firstaid: m.done.has('j30'),
        letterE: this._stepDone(g, 'j31', 'firstaid') && !this._stepDone(g, 'j31', 'letterE'),
        towel: g.jobs.get('j32')?.state === 'open',
        mannequin: this._shown(g, 'j32'),
        bin: this._shown(g, 'j33'),
        tomBasket: this._shown(g, 'j34'),
        stagePlanks: this._shown(g, 'j35') && !this._stepDone(g, 'j35', 'stagePlanks'),
        stage: this._stepDone(g, 'j35', 'stagePlanks'),
        bunting: this._stepDone(g, 'j35', 'stagePlanks'),
        duckie: false,
        cyclamen: false,
      };
      for (const id of FLUFF) want[id] = this._shown(g, 'j34') && !this._stepDone(g, 'j34', id);
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      const tom = m.people.get('tom');
      const here = this._shown(g, 'j34') && !m.done.has('j34');
      if (tom && tom.visible !== here) {
        tom.visible = here;
        changed = true;
      }
      if (changed) rebuildMask(m);
    },

    /** Whose step is next on this place: but at Tom's basket his try is the hiss, not a line. */
    _notYours(g, t, who) {
      if (who === 'M' && t?.id === 'tomBasket') return null;
      return notYours(g, t, who);
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      const not = this._notYours(g, t, 'S');
      if (not) {
        g.say(not, 'reply', 'S');
        return true;
      }
      return false;
    },

    onE(g, t) {
      g.keyHints.use('torch');
      const not = this._notYours(g, t, 'M');
      if (not) {
        g.say(not, 'reply', 'M');
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      g.bag ||= {};
      if (job.id === 'j31' && step.place === 'letterE') g.bag['letter E'] = 1;
      this._sync(g);
    },

    onJobDone(g) {
      this._sync(g);
    },

    update(g) {
      this._sync(g);
    },

    keybar(g, t) {
      if (t?.type !== 'obj' || g.m.stefy.carrying) return null;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        if (!st || st.place !== t.id || st.kind !== 'use' || !VERB[t.id]) continue;
        return st.who === 'S' ? [{ key: 'Space', text: VERB[t.id] }] : [{ key: 'E', text: 'Mikkel, ' + VERB[t.id] }];
      }
      return null;
    },
  };
}

/** Day 6's features: the torch's dark first (the only one that vetoes targets), the boar's fight, then the day's own mechanics. */
export function day6Features() {
  return [
    torchFeature(null, { on: darkNow, alpha: 0.92 }),
    fightFeature({
      perch: 'bin', name: 'Boar', color: '#6b4a2a', startLine: 'w6_boar_start', wonLine: 'w6_boar_won', badId: 'gullBoss', offer: false,
      block: 'w6_boar_block', stamp: 'w6_boar_stamp', hit: 'w6_boar_hit', letme: 'w6_boar_letme', mine: 'w6_boar_mine',
      ready: (g) => g.jobs.get('j33')?.state === 'open',
      onWin: (g) => {
        const job = g.jobs.get('j33');
        if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
      },
    }),
    day6Feature(),
  ];
}
