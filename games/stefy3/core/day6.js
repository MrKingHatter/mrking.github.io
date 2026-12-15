/** day6.js - day 6's own mechanics (outline-d6.md): Tom grabs Duckie and runs, the dark and his torch, the fluff to the bins corner, Tom's basket */
import { torchFeature } from './torch.js';
import { rebuildMask, besideActor, distToBox, REACH } from './model.js';
import { parkWeek } from './pitches.js';
import { keepStormTents } from './day4.js';

const T = 16;
const FLUFF = ['fluff1', 'fluff2', 'fluff3'];
// Tom on the desk's front, by Duckie, as the night shift opens; where he sleeps on Duckie at the bins corner (tile coords)
const TOM_DESK = [39.8, 6.4];
const TOM_BINS = [45.3, 26.2];
// Tom grabs Duckie this long after the day opens, and is out of the door with it
const GRAB_S = 1.0;
const PUFF_S = 1.2;
// days 6-7: the oleander bench stands on the path in front of the festa stage, not inside its frame (tiles, box top left)
const BENCH_FESTA_AT = [24.6, 20.6];
// his torch's reach (torchFeature's radius below); she stands in his light this close to its centre
const LIGHT_PX = 60;
const IN_LIGHT_PX = LIGHT_PX - 4;
// how far from her a step's place is "here" for the dark's word
const NEAR_PX = 110;

/** The dark is on from the torch to the dusk pan (the pan, the book and the porch are lit). */
export const darkNow = (g) => g.m.done.has('j30') && !g.dusk.phase;

// Tom curled in his basket is drawn this far above his feet: in its hollow, its front rim below him (playtest 6, F6)
const TOM_LIFT = 4;
// the guests asleep in their tent or camper tonight: who has no line for being out at night (flavour.js day 6)
const IN_TENT = ['cyclist', 'ollie', 'dutchMan'];

/** Where Tom curls up: his feet just in front of his basket's rim, so he sorts in front of it; null without one. */
export function basketSeat(g) {
  const b = g.m.objects.get('tomBasket');
  return b ? { x: b.x + b.w / 2, y: b.y + b.h + 1 } : null;
}

/** Tom asleep in his basket (days 6-7): at its seat, curled up, drawn in its hollow. */
export function curlInBasket(g, tom) {
  const at = basketSeat(g);
  if (!tom || !at) return;
  tom.x = Math.round(at.x);
  tom.y = Math.round(at.y);
  tom.goal = null;
  tom.pose = 'nap';
  tom.lift = TOM_LIFT;
}

/** Day 7: the oleander bench moves out of the stage's frame to the path in front of it (the caller rebuilds the mask). */
export function benchByStage(m) {
  const b = m.objects.get('bench');
  if (!b) return;
  b.x = b.home.x = Math.round(BENCH_FESTA_AT[0] * T);
  b.y = b.home.y = Math.round(BENCH_FESTA_AT[1] * T);
}

/** She stands inside his drawn circle: what she can reach from there is lit. */
const herLight = (g) => {
  const k = g.m.mikkel;
  const s = g.m.stefy;
  return darkNow(g) && k.present && Math.hypot(s.x - k.x, s.y - (k.y - 8)) <= IN_LIGHT_PX;
};

const stepDone = (g, jobId, i) => {
  const j = g.jobs.get(jobId);
  return !!j && (j.state === 'done' || !!j.steps[i]?.done);
};

function day6Feature() {
  return {
    id: 'day6',
    // Tom's night: 'desk' (on the desk by Duckie), 'run' (out of the door with it), 'bins' (asleep on it), 'led' (walking
    // to his basket), 'basket' (asleep in it)
    tom: 'desk',
    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
      const tom = m.people.get('tom');
      if (tom) {
        tom.visible = true;
        tom.x = Math.round(TOM_DESK[0] * T);
        tom.y = Math.round(TOM_DESK[1] * T);
        tom.goal = null;
        tom.pose = null;
        tom.fx = 0;
        tom.fy = -1;
      }
      this.tom = 'desk';
      this.t0 = g.t;
      // asleep tonight (their night lines say so): in their tents, not out on the camp (playtest 6 round 2, G2)
      for (const id of IN_TENT) {
        const p = m.people.get(id);
        if (!p?.visible) continue;
        p.visible = false;
        p.inTent = true;
        p.goal = null;
      }
      this._torchLit(g);
      parkWeek(g);
      rebuildMask(m);
      this._sync(g);
      this.ready = true;
    },

    /** The night opens with his torch already lit (playtest 5, 6.6): its job is done from the first frame, with no line. */
    _torchLit(g) {
      const j = g.jobs?.get('j30');
      if (!j || j.state === 'done') return;
      j.state = 'done';
      for (const s of j.steps) s.done = true;
      g.m.done.add('j30');
    },

    save(g) {
      // a guest she led to another pitch today stays there on a reload (core/lead.js; save.js reads a feature's checkins)
      return { tom: this.tom, checkins: { ...(g.checkins || {}) } };
    },

    load(g, d) {
      if (d?.checkins) g.checkins = { ...(g.checkins || {}), ...d.checkins };
      this.tom = d?.tom || 'desk';
      // a reload mid-run: Tom is where the save left him, asleep at the bins
      if (this.tom === 'run') this.tom = 'bins';
      if (this.tom === 'led') this.tom = 'basket';
      const tom = g.m.people.get('tom');
      if (tom && this.tom === 'bins') this._at(tom, TOM_BINS, 'nap');
      if (tom && this.tom === 'basket') curlInBasket(g, tom);
      // Tom in it: the basket stays where he sleeps (a reload made it carryable again)
      const basket = g.m.objects.get('tomBasket');
      if (basket && this.tom === 'basket') basket.carry = false;
      if (this.tom === 'basket') g.guests?.place('tom', 'tomBasket');
      this._sync(g);
    },

    _at(p, at, pose) {
      p.x = Math.round(Array.isArray(at) ? at[0] * T : at.x);
      p.y = Math.round(Array.isArray(at) ? at[1] * T : at.y);
      p.goal = null;
      p.pose = pose;
      p.lift = 0;
    },

    /** Where Tom curls up (basketSeat), or by the desk without a basket. */
    _basketSeat(g) {
      return basketSeat(g) || { x: TOM_DESK[0] * T, y: TOM_DESK[1] * T + 24 };
    },

    /** The day's places shown by its state (not saved: they follow the jobs, Tom and the rent). */
    _sync(g) {
      const m = g.m;
      if (darkNow(g) && g.time !== 'night') g.setTime('night');
      const fluffJob = g.jobs.get('j34');
      const next = fluffJob?.state === 'open' ? g.jobs.nextStep(fluffJob)?.place : null;
      const picked = m.built.has('moonflowerPicked') || ['held', 'paid'].includes(g.rent?.phase);
      const handed = stepDone(g, 'jBasket', 2);
      const want = {
        torchStand: !m.done.has('j30'),
        // where day 5 left them (the ledger): the pier and its lanterns, the woodpile, the cairn
        pier: true, lanterns: true, woodpile: true, cairn: true,
        bin: true,
        moonflower: !picked,
        tomBasket: true,
        basketSpot: !stepDone(g, 'jBasket', 0),
        duckie: this.tom === 'desk' || m.done.has('jBasket'),
        duckieSpot: this.tom !== 'desk' && !m.done.has('jBasket'),
        duckieLoose: ['bins', 'led', 'basket'].includes(this.tom) && !m.done.has('jBasket'),
        // the cut night (the first-aid shed and its key, the towel, the boar's bins fight, the half stage)
        keyStash: false, letterE: false, towel: false, firstaid: false, stagePlanks: false, stage: false, bunting: false, cyclamen: false,
      };
      // only the next tuft shows (and glows): a tuft out of order is a look, not a step
      for (const id of FLUFF) want[id] = id === next;
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v || (o.heldBy && !handed)) continue;
        o.visible = v;
        // a thing shown or hidden by the day's state says so in the event log (the persistence check reads its cause)
        g.ev(v ? 'show' : 'hide', id);
        // the cause, logged (class 2: nothing appears or vanishes without one)
        if (this.ready) g.ev('show', id);
        changed = true;
      }
      // Liiv's tent from day 4 stays on her pitch all week (playtest 4, 5.3)
      if (keepStormTents(g)) changed = true;
      if (changed) rebuildMask(m);
    },

    /** The grab, the run and the walk to the basket, each seen. */
    _tomUpdate(g) {
      const m = g.m;
      const tom = m.people.get('tom');
      if (!tom) return;
      if (this.tom === 'desk' && g.t - this.t0 >= GRAB_S) {
        this.tom = 'run';
        this.puffAt = g.t;
        this.puff = { x: tom.x, y: tom.y - 10 };
        g.ev('show', 'tomGrab');
        g.sfx('quack');
        tom.goal = { x: TOM_BINS[0] * T, y: TOM_BINS[1] * T };
        this._sync(g);
      } else if (this.tom === 'run' && !tom.goal) {
        this._at(tom, { x: tom.x, y: tom.y }, 'nap');
        this.tom = 'bins';
        // Duckie under him, seen: the end of the run (just behind his feet, so he is drawn curled on it)
        const d = m.objects.get('duckieLoose');
        if (d) {
          d.x = Math.round(tom.x - d.w / 2 - 2);
          d.y = Math.round(tom.y - d.h - 1);
          g.ev('show', 'duckieLoose');
        }
        this._sync(g);
      } else if (this.tom === 'led' && !tom.goal) {
        this._at(tom, { x: tom.x, y: tom.y }, 'nap');
        this._home(g);
      }
    },

    onStepDone(g, job, step) {
      const m = g.m;
      const o = FLUFF.includes(step.place) && m.objects.get(step.place);
      // a tuft picked up: a sound and a rising sparkle where it was
      if (o) {
        g.sfx('pickup');
        this.spark = { x: o.x + o.w / 2, y: o.y + o.h / 2, t: g.t };
      }
      if (job.id === 'jBasket' && step === job.steps[0]) g.say('w6_basket_down', 'reply', 'S');
      // Tom sees his basket: he walks to it (the one guest who moves tonight: she led him) and curls up in it
      if (job.id === 'jBasket' && step === job.steps[1]) {
        const tom = m.people.get('tom');
        if (tom) {
          tom.pose = null;
          tom.lift = 0;
          this.tom = 'led';
          const at = this._basketSeat(g);
          tom.goal = { x: at.x, y: at.y };
        }
      }
      // Duckie in his hands: he takes it back to the desk himself (his step, walked and seen)
      if (job.id === 'jBasket' && step === job.steps[2]) {
        const k = m.mikkel;
        const d = m.objects.get('duckieLoose');
        if (d) {
          d.visible = true;
          d.heldBy = 'M';
          k.carrying = 'duckieLoose';
        }
        k.held = null;
        k.orderSeq++;
        k.order = { kind: 'pair', thing: 'duckieLoose', place: { type: 'obj', id: 'duckieSpot' }, phase: 'toPlace', t: 0, seq: k.orderSeq };
        k.path = null;
      }
      if (job.id === 'jBasket' && step === job.steps[3]) g.ev('show', 'duckie');
      this._sync(g);
    },

    onJobDone(g, job) {
      // the basket job done while Tom is still on his way: he is curled in it now, so the rent's "Tom is sleeping" and the
      // dusk pan's basket are true (P3-full-13: both said with the basket empty)
      if (job?.id === 'jBasket' && this.tom === 'led') this._home(g);
      this._sync(g);
    },

    _home(g) {
      const tom = g.m.people.get('tom');
      if (tom) curlInBasket(g, tom);
      this.tom = 'basket';
      // Tom in it: the basket stays where he sleeps
      const b = g.m.objects.get('tomBasket');
      if (b) b.carry = false;
      g.guests?.place('tom', 'tomBasket');
      g.save?.('tom');
    },

    /** In the dark: her next place is near but outside his light (it cannot be picked); null otherwise. */
    _outsideLight(g) {
      if (!darkNow(g) || !g.m.mikkel.present) return null;
      const s = g.m.stefy;
      for (const job of g.jobs.openJobs()) {
        const st = g.jobs.nextStep(job);
        const o = st && st.who === 'S' && g.m.objects.get(st.thing || st.place);
        if (!o || !o.visible || Math.hypot(o.x + o.w / 2 - s.x, o.y + o.h / 2 - s.y) > NEAR_PX) continue;
        if (herLight(g) && distToBox(s.x, s.y, o) <= REACH + 4) continue;
        if (distToBox(g.m.mikkel.x, g.m.mikkel.y - 8, o) > LIGHT_PX + 8) return o;
      }
      return null;
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      const k = g.m.mikkel;
      // Space on nothing where her work is outside his light: he comes, and she says why
      if (!t && !s.carrying && !k.held && !k.order && this._outsideLight(g)) {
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
      const k = g.m.mikkel;
      // E on nothing in the dark: he comes to her, so her work is in his light
      if (darkNow(g) && !t && !k.held && !k.order && k.present && g.rent?.phase !== 'due') {
        const spot = besideActor(g.m, g.m.stefy, k);
        if (spot) k.talkTo = spot;
        const here = Math.hypot(k.x - g.m.stefy.x, k.y - g.m.stefy.y) <= 30;
        if (here) g.say('w6_light_m', 'reply', 'M');
        else if (!this.lightSaid) this.lightCall = true;
        return true;
      }
      return false;
    },

    update(g) {
      this._torchLit(g);
      this._tomUpdate(g);
      this._sync(g);
      const k = g.m.mikkel;
      if (this.lightCall && !k.talkTo && Math.hypot(k.x - g.m.stefy.x, k.y - g.m.stefy.y) <= 30) {
        this.lightCall = false;
        this.lightSaid = true;
        g.say('w6_light_m', 'reply', 'M');
      }
    },

    renderOver(ctx, g, tx, ty) {
      // the puff of white fluff Tom leaves at the desk as he runs
      if (this.puff && g.t - this.puffAt < PUFF_S) {
        const a = (g.t - this.puffAt) / PUFF_S;
        ctx.fillStyle = `rgba(250,246,236,${1 - a})`;
        for (let i = 0; i < 8; i++) {
          const ang = i * 0.8;
          ctx.fillRect(Math.round(tx(this.puff.x) + Math.cos(ang) * (2 + a * 12)), Math.round(ty(this.puff.y) + Math.sin(ang) * (2 + a * 7) - a * 4), 2, 2);
        }
      }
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
  };
}

/** Day 6's features: the torch's dark first (the only one that vetoes targets), then the day's own mechanics. */
export function day6Features() {
  // her next place glows in the dark (the next tuft, Tom asleep at the bins, the basket, Duckie, the moonflower)
  const glowing = (g) => {
    for (const job of g.jobs.openJobs()) {
      const st = g.jobs.nextStep(job);
      if (!st || st.who !== 'S') continue;
      const id = g.m.stefy.carrying === st.thing ? st.place : st.thing || st.place;
      const o = g.m.objects.get(id) || g.m.people.get(id);
      if (o?.visible) return { id, o };
    }
    return null;
  };
  const day = day6Feature();
  return [
    torchFeature(null, {
      on: darkNow, alpha: 0.92, radius: LIGHT_PX,
      rule: (g, ref) => {
        if (!darkNow(g)) return undefined;
        // the rent in the dark: the jar takes the flower, he waits with it at the moonflower
        if (ref.type === 'obj' && ref.id === 'jar' && g.rent?.phase === 'held') return true;
        if (ref.type === 'mikkel' && g.rent?.phase === 'due') return true;
        if (herLight(g)) return true;
        if (glowing(g)?.id === ref.id) return true;
        return undefined;
      },
      lights: (g) => {
        const gl = glowing(g);
        const out = gl ? [{ x: gl.o.x + (gl.o.w || 0) / 2, y: gl.o.y + (gl.o.h || 0) / 2 - (gl.o.w ? 0 : 10), r: 22 }] : [];
        // Tom's grab and run in the dark: the desk lamp on him, so it is seen (playtest 5, 6.6)
        const tom = g.m.people.get('tom');
        if (tom?.visible && (day.tom === 'desk' || day.tom === 'run')) out.push({ x: tom.x, y: tom.y - 6, r: 26 });
        const jar = g.m.objects.get('jar');
        if (jar && g.rent?.phase === 'held') out.push({ x: jar.x + jar.w / 2, y: jar.y + jar.h / 2, r: 22 });
        return out;
      },
    }),
    day,
  ];
}
