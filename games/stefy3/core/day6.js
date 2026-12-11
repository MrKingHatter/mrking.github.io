/** day6.js - day 6's own mechanics: the dark and his torch, the first-aid shed's key and the letter E, the boar at the bins, Tom's basket and the fluff trail, the half stage */
import { torchFeature } from './torch.js';
import { keepStormTents } from './day4.js';
import { fightFeature } from './fights.js';
import { notYours } from './day5.js';
import { rebuildMask, besideActor, distToBox, refName, REACH } from './model.js';
import { pressE, dropAt } from './orders.js';
import { pressSpace } from './actions.js';

const FLUFF = ['fluff1', 'fluff2', 'fluff3'];
// where Tom sleeps: the basket's middle, feet on its rim (tile coords)
const TOM_AT = [41.1, 8.0];
// the key bar's words for each of the day's steps, by place
const VERB = {
  torchStand: 'take the torch', keyStash: 'take the shiny key', firstaid: 'open the first-aid shed',
  fluff1: 'follow the fluff', fluff2: 'follow the fluff', fluff3: 'follow the fluff', tomBasket: 'look in, quietly',
  stagePlanks: 'lay the planks', stage: 'hang the bunting',
};

/** The key bar's words for a step: the first-aid shed has two (the lock, then what is inside); "the shed" is the brown hut. */
const verbOf = (job, st) => {
  if (st.place === 'firstaid') return job.steps[1].done ? 'take the shiny E' : 'open the first-aid shed with the key';
  return VERB[st.place];
};

/** The dark is on from the torch to the dusk pan (the pan, the book and the porch are lit). */
export const darkNow = (g) => g.m.done.has('j30') && !g.dusk.phase;
// how far from her a step's place is "here" for the dark's key bar line
const NEAR_PX = 110;
// his torch's reach (torchFeature's radius below)
const LIGHT_PX = 60;
// she stands in his light when she is this close to its centre (a little inside the drawn edge)
const IN_LIGHT_PX = LIGHT_PX - 4;
// his step on a place this near her (a place outside her reach) is done by E in one go
const HIS_STEP_PX = 220;
// in his light, the stage (its bunting hangs over it) is hung from this much past her reach
const CLOSE_PX = 28;
// days 6-7: the oleander bench stands on the path in front of the festa stage, not inside its frame (tiles, box top left)
const BENCH_FESTA_AT = [24.6, 20.6];

/** Days 6-7: the oleander bench moves out of the stage's frame to the path in front of it (the caller rebuilds the mask). */
export function benchByStage(m) {
  const b = m.objects.get('bench');
  if (!b) return;
  b.x = b.home.x = Math.round(BENCH_FESTA_AT[0] * 16);
  b.y = b.home.y = Math.round(BENCH_FESTA_AT[1] * 16);
}

/** She stands inside his drawn circle: what she can reach from there is lit. */
const herLight = (g) => {
  const k = g.m.mikkel;
  const s = g.m.stefy;
  return darkNow(g) && k.present && Math.hypot(s.x - k.x, s.y - (k.y - 8)) <= IN_LIGHT_PX;
};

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
      benchByStage(g.m);
      rebuildMask(g.m);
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
      if (j31 && j31.steps[0].done && !j31.steps[1].done) g.bag['first-aid key'] = 1;
      else delete g.bag['first-aid key'];
      let changed = keepStormTents(g);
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
        // in his drawn circle and within reach is lit (blind d6-1e: "too dark" beside him, inside the light)
        if (herLight(g) && distToBox(s.x, s.y, o) <= REACH + 4) continue;
        if (distToBox(g.m.mikkel.x, g.m.mikkel.y - 8, o) > LIGHT_PX + 8) return o;
      }
      return null;
    },

    /** In his light, the stage just out of her reach (within CLOSE_PX more) while its bunting is next: the stage, or null. */
    _nearWork(g) {
      if (!herLight(g)) return null;
      const s = g.m.stefy;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        const o = st && st.who === 'S' && st.kind === 'use' && st.place === 'stage' && g.m.objects.get(st.place);
        if (o && o.visible && distToBox(s.x, s.y, o) <= REACH + CLOSE_PX) return o;
      }
      return null;
    },

    /** His step on a place near her that she cannot reach (the planks): the place's object, or null. */
    _hisPlace(g) {
      if (!darkNow(g) || !g.m.mikkel.present) return null;
      const s = g.m.stefy;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        const o = st && st.who === 'M' && st.kind === 'use' && VERB[st.place] && g.m.objects.get(st.place);
        if (o && o.visible && Math.hypot(o.x + o.w / 2 - s.x, o.y + o.h / 2 - s.y) <= HIS_STEP_PX) return o;
      }
      return null;
    },

    /** His step on a place just out of her reach (within CLOSE_PX more), the torch stand beside the bell: the place's object, or null. */
    _hisClose(g) {
      if (!g.m.mikkel.present) return null;
      const s = g.m.stefy;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        const o = st && st.who === 'M' && st.kind === 'use' && VERB[st.place] && g.m.objects.get(st.place);
        if (o && o.visible && distToBox(s.x, s.y, o) <= REACH + CLOSE_PX) return o;
      }
      return null;
    },

    /** A toy outlined (the bell) while his step is next beside her: that step, so a bystander toy never swallows his order. */
    _toyStep(g, t) {
      if (t?.type !== 'obj' || !g.m.objects.get(t.id)?.toy || g.m.mikkel.held) return null;
      return this._hisPlace(g) || this._hisClose(g);
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      // the towel handed to him: his mess, as the data says (the towel on her face; audit d6: "give towel" was offered,
      // then refused and dropped)
      const j32 = g.jobs.get('j32');
      if (t?.type === 'mikkel' && s.carrying === 'towel' && j32?.state === 'open' && !g.jobs.isBlocked(j32)) {
        dropAt(g, 'towel', s.x, s.y + 4);
        g.jobs.trigger('towelFace');
        g.ev('wrong', 'towelFace');
        return true;
      }
      const not = this._notYours(g, t, 'S');
      if (not) {
        g.say(not, 'reply', 'S');
        return true;
      }
      // Space on nothing where her work is outside his light: he comes, and she hears why (blind d6-1c: the bunting did nothing)
      const k = g.m.mikkel;
      // in his light and a step short of her next place (the bunting from beside the stage): Space does it (blind
      // L1-b6-1c: Space did nothing, then "A bit closer." with no way that read as closer)
      const near = !t && !k.held && !k.order && this._nearWork(g);
      if (near) return pressSpace(g, { type: 'obj', id: near.id });
      if (!t && !k.held && !k.order && this._outsideLight(g)) {
        if (herLight(g)) {
          g.say('w6_closer_s', 'reply', 'S');
          return true;
        }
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
      const k = g.m.mikkel;
      // E on nothing with his step (the planks) in sight: he does it, as the banner says (blind d6-1e: it only called him)
      const his = !k.held && (t ? this._toyStep(g, t) : this._hisPlace(g));
      if (his) return pressE(g, { type: 'obj', id: his.id });
      // E on nothing in the dark: he comes to her, so her work is in his light
      if (darkNow(g) && !t && !k.held && !k.order && k.present) {
        const spot = besideActor(g.m, g.m.stefy, k);
        if (spot) k.talkTo = spot;
        // his "My light is on you" once, when he gets there (blind D8: said on every E, before it was)
        const here = Math.hypot(k.x - g.m.stefy.x, k.y - g.m.stefy.y) <= 30;
        if (here) g.say('w6_light_m', 'reply', 'M');
        else if (!this.lightSaid) this.lightCall = true;
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      g.bag ||= {};
      if (job.id === 'j31' && step === job.steps[2]) g.bag['letter E'] = 1;
      // a tuft picked up: a sound and a rising sparkle where it was (blind d6-1e: it just vanished)
      const o = FLUFF.includes(step.place) && g.m.objects.get(step.place);
      if (o) {
        g.sfx('pickup');
        this.spark = { x: o.x + o.w / 2, y: o.y + o.h / 2, t: g.t };
      }
      if (step.place === 'stagePlanks') g.say('j35_p', 'reply', 'M');
      this._sync(g);
    },

    renderOver(ctx, g, tx, ty) {
      const sp = this.spark;
      if (!sp) return;
      const a = (g.t - sp.t) / 0.8;
      if (a >= 1) {
        this.spark = null;
        return;
      }
      ctx.fillStyle = `rgba(255,236,170,${1 - a})`;
      for (let i = 0; i < 6; i++) {
        const ang = i * 1.05;
        ctx.fillRect(Math.round(tx(sp.x) + Math.cos(ang) * (3 + a * 9)), Math.round(ty(sp.y) - 2 - a * 8 + Math.sin(ang) * 4), 2, 2);
      }
    },

    onJobDone(g) {
      this._sync(g);
    },

    update(g) {
      this._sync(g);
      const k = g.m.mikkel;
      if (this.lightCall && !k.talkTo && Math.hypot(k.x - g.m.stefy.x, k.y - g.m.stefy.y) <= 30) {
        this.lightCall = false;
        this.lightSaid = true;
        g.say('w6_light_m', 'reply', 'M');
      }
    },

    keybar(g, t) {
      // the nap is coming by itself: say so (blind d6-1c: a 15 s wait with no cue); a statement, so carrying does not hide it
      if (g.nap.phase === 'settle' && !g.m.stefy.busy) return [{ key: 'Wait', text: 'stand still: a short nap comes' }];
      if (g.m.stefy.carrying) return null;
      if (t?.type !== 'obj') {
        // dark and her next place is near but outside his light (it cannot be picked): say how to bring the light
        if (t) return null;
        const his = this._hisPlace(g);
        if (his) return [{ key: 'E', text: 'Mikkel, ' + VERB[his.id] }];
        const near = this._nearWork(g);
        const nearJob = near && g.jobs.openJobs().find(j => g.jobs.nextStep(j)?.place === near.id);
        if (nearJob) return [{ key: 'Space', text: verbOf(nearJob, g.jobs.nextStep(nearJob)) }];
        if (herLight(g) || !this._outsideLight(g)) return null;
        return [{ key: 'E', text: 'call Mikkel: she works in his light' }];
      }
      const toyStep = this._toyStep(g, t);
      if (toyStep) return [{ key: 'Space', text: 'ring ' + refName(g.m, t).replace(/^the /, ''), short: 'ring' }, { key: 'E', text: 'Mikkel, ' + VERB[toyStep.id] }];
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
        // she stands in his drawn circle: what is in her reach is lit
        if (herLight(g)) return true;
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
