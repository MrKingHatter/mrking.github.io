/** day6.js - day 6's own mechanics: the dark and his torch, the first-aid shed's key and the letter E, the boar at the bins, Tom's basket and the fluff trail, the half stage */
import { torchFeature } from './torch.js';
import { fightFeature } from './fights.js';
import { notYours } from './day5.js';
import { rebuildMask, besideActor, distToBox } from './model.js';

const FLUFF = ['fluff1', 'fluff2', 'fluff3'];
// where Tom sleeps: the basket's middle, feet on its rim (tile coords)
const TOM_AT = [41.1, 8.0];
// the key bar's words for each of the day's steps, by place
const VERB = {
  torchStand: 'take the torch', keyStash: 'take the shiny key', firstaid: 'open the shed',
  fluff1: 'follow the fluff', fluff2: 'follow the fluff', fluff3: 'follow the fluff', tomBasket: 'look in, quietly',
  stagePlanks: 'lay the planks', stage: 'hang the bunting',
};

/** The key bar's words for a step: the shed has two (the lock, then what is inside). */
const verbOf = (job, st) => {
  if (st.place === 'firstaid') return job.steps[1].done ? 'take the shiny E' : 'open the shed with the key';
  return VERB[st.place];
};

/** The dark is on from the torch to the dusk pan (the pan, the book and the porch are lit). */
const darkNow = (g) => g.m.done.has('j30') && !g.dusk.phase;
// how far from her a step's place is "here" for the dark's key bar line
const NEAR_PX = 110;
// his torch's reach (torchFeature's radius below)
const LIGHT_PX = 60;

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
        letterE: false,
        towel: g.jobs.get('j32')?.state === 'open',
        mannequin: this._shown(g, 'j32'),
        bin: this._shown(g, 'j33'),
        stagePlanks: this._shown(g, 'j35') && !this._stepDone(g, 'j35', 'stagePlanks'),
        stage: this._stepDone(g, 'j35', 'stagePlanks'),
        bunting: m.done.has('j35'),
        duckie: false,
        cyclamen: false,
      };
      // only the next tuft shows (and glows): a tuft out of order is a look, not a step (blind d6-1d)
      const next = this._shown(g, 'j34') && g.jobs.get('j34').state === 'open' ? g.jobs.nextStep(g.jobs.get('j34'))?.place : null;
      for (const id of FLUFF) want[id] = id === next;
      want.tomBasket = this._shown(g, 'j34') && (next === 'tomBasket' || m.done.has('j34'));
      const j31 = g.jobs.get('j31');
      g.bag ||= {};
      // the key is in her bag from the stash until the shed's lock takes it
      if (j31 && j31.steps[0].done && !j31.steps[1].done) g.bag['shed key'] = 1;
      else delete g.bag['shed key'];
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      const tom = m.people.get('tom');
      const here = want.tomBasket && !m.done.has('j34');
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

    /** In the dark: her next place is near but outside his light (it cannot be picked); null otherwise. */
    _outsideLight(g) {
      if (!darkNow(g) || !g.m.mikkel.present) return null;
      const s = g.m.stefy;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        const o = st && st.who === 'S' && st.kind === 'use' && g.m.objects.get(st.place);
        if (!o || !o.visible || Math.hypot(o.x + o.w / 2 - s.x, o.y + o.h / 2 - s.y) > NEAR_PX) continue;
        if (distToBox(g.m.mikkel.x, g.m.mikkel.y - 8, o) > LIGHT_PX) return o;
      }
      return null;
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      const not = this._notYours(g, t, 'S');
      if (not) {
        g.say(not, 'reply', 'S');
        return true;
      }
      // Space on nothing where her work is outside his light: he comes, and she hears why (blind d6-1c: the bunting did nothing)
      const k = g.m.mikkel;
      if (!t && !k.held && !k.order && this._outsideLight(g)) {
        const spot = besideActor(g.m, s, k);
        if (spot) k.talkTo = spot;
        g.say('w6_dark_s', 'reply', 'S');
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
      // E on nothing in the dark: he comes to her, so her work is in his light
      const k = g.m.mikkel;
      if (darkNow(g) && !t && !k.held && !k.order && k.present) {
        const spot = besideActor(g.m, g.m.stefy, k);
        if (spot) k.talkTo = spot;
        g.say('w6_light_m', 'reply', 'M');
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      g.bag ||= {};
      if (job.id === 'j31' && step === job.steps[2]) g.bag['letter E'] = 1;
      this._sync(g);
    },

    onJobDone(g) {
      this._sync(g);
    },

    update(g) {
      this._sync(g);
    },

    keybar(g, t) {
      if (g.m.stefy.carrying) return null;
      // the nap is coming by itself: say so (blind d6-1c: a 15 s wait with no cue)
      if (g.nap.phase === 'settle' && !g.m.stefy.busy) return [{ key: 'Wait', text: 'stand still: a short nap comes' }];
      if (t?.type !== 'obj') {
        // dark and her next place is near but outside his light (it cannot be picked): say how to bring the light
        if (t || !this._outsideLight(g)) return null;
        return [{ key: 'E', text: 'call Mikkel: she works in his light' }];
      }
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        if (!st || st.place !== t.id || st.kind !== 'use' || !VERB[t.id]) continue;
        const verb = verbOf(job, st);
        return st.who === 'S' ? [{ key: 'Space', text: verb }] : [{ key: 'E', text: 'Mikkel, ' + verb }];
      }
      return null;
    },
  };
}

/** Day 6's features: the torch's dark first (the only one that vetoes targets), the boar's fight, then the day's own mechanics. */
export function day6Features() {
  // the next tuft, the basket and his planks work outside his light: they glow, or the step is his
  const hisStep = (g, id) => g.jobs.openJobs().some(job => {
    const st = g.jobs.nextStep(job);
    return st && st.who === 'M' && st.place === id;
  });
  const glowing = (g) => {
    const st = g.jobs.get('j34')?.state === 'open' && g.jobs.nextStep(g.jobs.get('j34'));
    return st && st.who === 'S' ? g.m.objects.get(st.place) : null;
  };
  return [
    torchFeature(null, {
      on: darkNow, alpha: 0.92, radius: LIGHT_PX,
      rule: (g, ref) => {
        if (!darkNow(g)) return undefined;
        // Tom asleep never takes the outline from his basket (blind d6-1d: "talk to Tom" did nothing)
        if (ref.type === 'person' && ref.id === 'tom' && g.jobs.get('j34')?.state === 'open') return false;
        if (ref.type !== 'obj') return undefined;
        if (glowing(g)?.id === ref.id) return true;
        return hisStep(g, ref.id) ? true : undefined;
      },
      lights: (g) => {
        const o = glowing(g);
        return o && o.visible ? [{ x: o.x + o.w / 2, y: o.y + o.h / 2, r: 22 }] : [];
      },
    }),
    fightFeature({
      perch: 'bin', name: 'Boar', color: '#6b4a2a', startLine: 'w6_boar_start', wonLine: 'w6_boar_won', badId: 'boarBoss',
      block: 'w6_boar_block', stamp: 'w6_boar_stamp', hit: 'w6_boar_hit', letme: 'w6_boar_letme', mine: 'w6_boar_mine', shape: 'boar', dodge: 'step off the dark mark',
      ready: (g) => g.jobs.get('j33')?.state === 'open',
      onWin: (g) => {
        const job = g.jobs.get('j33');
        if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
      },
    }),
    day6Feature(),
  ];
}
