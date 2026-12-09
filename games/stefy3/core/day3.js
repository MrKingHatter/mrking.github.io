/** day3.js - day 3's own mechanics: the bar's cooking card, the planks and the bridge, the I, the wasps at the jam, day 2's places carried over */
import { gatherFeature } from './gather.js';
import { fightFeature } from './fights.js';
import { cookingFeature } from '../scenes/cooking.js';
import { rebuildMask } from './model.js';

const BAG_I = 'letter I';
const PLANKS = 6;
// day 2's places stand where day 2 left them (the previous days' places are not part of the carried week)
const KEEP_D2 = ['wordboard', 'gullNest', 'lowerPine', 'cairn', 'penguins', 'flowerBox'];

function day3Feature() {
  return {
    id: 'day3',
    planksShown: false,
    platesOut: false,
    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}) };
      const ricky = m.people.get('ricky');
      if (ricky) {
        ricky.yields = true;
        ricky.yieldRank = 0;
      }
      for (const id of ['basil', 'bridge', 'stools', 'plates', 'menuboard', 'stove', 'pizzaOven']) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { bag: { ...(g.bag || {}) }, planksShown: this.planksShown };
    },

    load(g, d) {
      if (!d) return;
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      this.planksShown = !!d.planksShown;
      this._sync(g);
    },

    /** The day's places shown by its state (not saved: they follow the jobs). */
    _sync(g) {
      const m = g.m;
      const j12 = g.jobs.get('j12');
      const j13 = g.jobs.get('j13');
      const j15 = g.jobs.get('j15');
      const j16 = g.jobs.get('j16');
      const open = (j) => !!j && j.state !== 'hidden';
      const bridged = !!j15?.steps[2].done;
      const want = {
        boulder: false, letterA: false, radio: false, vase: false, guanciale: open(j13), plates: open(j13), rope: open(j15) && !m.done.has('j15'),
        fallenPine: open(j15), letterI: bridged && j15.state !== 'done', jam: open(j16), stools: !!j12,
      };
      for (const id of KEEP_D2) want[id] = true;
      for (let i = 1; i <= 5; i++) want['bloom' + i] = false;
      if (!this.planksShown && j15?.steps[0].done) {
        this.planksShown = true;
        for (const o of m.objects.values()) if (o.gather === 'plank') o.visible = true;
      }
      if (bridged) for (const o of m.objects.values()) if (o.gather === 'plank') o.visible = false;
      let changed = false;
      // the sledgehammer carried over from day 2 never lies in the sand gap to the beach and the cove (blind d3-2)
      const hammer = m.objects.get('sledgehammer');
      if (hammer && !hammer.heldBy && hammer.x < 336 && hammer.x + hammer.w > 256 && hammer.y < 496 && hammer.y + hammer.h > 448) {
        hammer.x = 816;
        hammer.y = 246;
        changed = true;
      }
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      // day 2's camper and Pingu on the pitches they were checked in to
      const place = (id, zoneId, dx, dy) => {
        const o = m.objects.get(id);
        const z = zoneId && m.zones.get(zoneId);
        if (!o || !z) return;
        const x = Math.round(z.x + z.w / 2 - o.w / 2 + dx);
        const y = Math.round(z.y + z.h - o.h + dy);
        if (o.x === x && o.y === y) return;
        o.x = x;
        o.y = y;
        changed = true;
      };
      place('camper', g.checkins.dutchWoman, 0, -2);
      place('penguins', g.checkins.joel, 14, 2);
      // the finished plate lies in front of the stove until Mikkel takes it to the bar (blind d3-1: no plate to be seen)
      const stove = m.objects.get('stove');
      const plates = m.objects.get('plates');
      if (stove && plates && j13?.steps[1].done && !j13.steps[2].done && !plates.heldBy && !this.platesOut) {
        this.platesOut = true;
        plates.x = Math.round(stove.x + stove.w / 2 - plates.w / 2);
        plates.y = stove.y + stove.h + 3;
        changed = true;
      }
      const camper = m.objects.get('camper');
      if (camper && camper.visible !== !!g.checkins.dutchWoman) {
        camper.visible = !!g.checkins.dutchWoman;
        changed = true;
      }
      if (changed) rebuildMask(m);
    },

    /** Once the dish is plated the stove is done: it never takes the outline from the plate beside it; at night the jam table is done too. */
    limit(g, ref) {
      const j13 = g.jobs.get('j13');
      if (ref.type === 'obj' && ref.id === 'jam' && g.m.done.has('j16') && g.dusk?.phase) return false;
      return !(ref.type === 'obj' && ref.id === 'stove' && j13?.steps[1].done);
    },

    /** Planks still missing for the bridge (0 once all are in the bag or it is built). */
    _missing(g) {
      const j15 = g.jobs.get('j15');
      if (j15?.state !== 'open' || j15.steps[2].done) return 0;
      return Math.max(0, PLANKS - (g.bag?.plank || 0));
    },

    /** The bridge without all its planks offers no action: it says how many are missing (blind d3-3: E floated them). */
    keybar(g, t) {
      if (!t || t.type !== 'obj' || t.id !== 'bridge' || !this._missing(g)) return null;
      const j15 = g.jobs.get('j15');
      const items = [];
      if (g.m.stefy.carrying === 'rope' && !j15.steps[1].done) items.push({ key: 'Space', text: 'put rope on bridge', short: 'put rope' });
      const n = this._missing(g);
      items.push({ key: 'Bridge', text: `needs ${n} more plank${n === 1 ? '' : 's'}` });
      return items;
    },

    onE(g, t) {
      if (!t || t.type !== 'obj' || t.id !== 'bridge' || !this._missing(g) || g.m.mikkel.held) return false;
      g.say(this._planksLine(g), 'reply', 'S');
      return true;
    },

    /** Her "six planks first", with the number still missing. */
    _planksLine(g) {
      const l = g.lines.get('w3_planks');
      const n = this._missing(g);
      return l ? { ...l, text: `Six planks first. ${n === 1 ? 'One more' : `${n} more`}.` } : 'w3_planks';
    },

    onSpace(g, t) {
      if (!t || t.type !== 'obj') return false;
      const m = g.m;
      const j15 = g.jobs.get('j15');
      // the bridge wants all six planks before she builds
      if (t.id === 'bridge' && j15?.state === 'open' && j15.steps[1].done && !j15.steps[2].done && this._missing(g) && !m.stefy.carrying) {
        g.say(this._planksLine(g), 'reply', 'S');
        return true;
      }
      if (t.id === 'sign' && g.bag?.[BAG_I] && !m.stefy.carrying && g.lines.get('w3_sign_i')) {
        g.say('w3_sign_i', 'reply', 'S');
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      if (job.id !== 'j15') return;
      if (step === job.steps[2]) g.bag.plank = Math.max(0, (g.bag.plank || 0) - PLANKS);
      this._sync(g);
    },

    onJobDone(g, job) {
      g.bag ||= {};
      if (job.id === 'j15') g.bag[BAG_I] = 1;
      this._sync(g);
    },

    update(g) {
      this._sync(g);
    },
  };
}

/** Day 3's features: the planks into the bag, the bar's cooking card, the wasps' fight, then the day's own mechanics. */
export function day3Features() {
  // her pick line counts the planks still missing (not "one more" with five to go)
  const plankLine = (g) => {
    const l = g.lines.get('w3_plank');
    const n = Math.max(0, PLANKS - (g.bag?.plank || 0));
    return l ? { ...l, text: n ? `Plank. ${n} more for the bridge.` : 'Six planks. Bridge time.' } : 'w3_plank';
  };
  const j13Fetched = (g) => !!g.jobs.get('j13')?.steps[0].done;
  const j13Open = (g) => g.jobs.get('j13')?.state === 'open';
  return [
    gatherFeature({ yard: false, pick: plankLine, pickFirst: true }),
    cookingFeature({ job: 'j13', fetched: j13Fetched, ready: j13Open, waitLine: 'w3_card_wait', platedLine: 'w3_plated', scrambledId: 'scrambledBar', startAtNext: true }),
    fightFeature({
      perch: 'jam', name: 'Wasps', color: '#e8c030', startLine: 'w3_wasp_start', wonLine: 'w3_wasp_won', badId: 'waspsBad',
      block: 'w3_wasp_block', stamp: 'w3_wasp_stamp', hit: 'w3_wasp_hit', letme: 'w3_wasp_letme', mine: 'w3_wasp_mine',
      ready: (g) => g.jobs.get('j16')?.state === 'open',
      onWin: (g) => {
        const job = g.jobs.get('j16');
        if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
      },
    }),
    day3Feature(),
  ];
}
