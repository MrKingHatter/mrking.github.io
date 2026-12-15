/** day3.js - day 3's own mechanics: the bar's stools and crate, her carbonara on the recipe machine, the plates from the shelf to the diners, the wasp, the optional check-ins */
import { recipeFeature } from './recipe.js';
import { waspFeature } from './wasp.js';
import { openCheckin, isWaiting, checkinKeys, walkWithGuests, pitchSpot, toPitch } from './checkin.js';
import { rebuildMask } from './model.js';
import { nearestWalkable } from './nav.js';
import { walkMikkel } from './walk.js';
import { parkWeek } from './pitches.js';
import { registerArt } from '../gfx/art.js';
import { drawIngredient } from '../scenes/cooking.js';
import { makePantryCrate, makePlate } from '../gfx/art/places/day3.js';
import { RECIPES } from '../data/recipes.js';

const PLATE = 'plate';
// an ingredient she takes from the crate is held up this long before it goes in the pan
const HELD_UP_S = 0.8;
// Ricky's plate is empty this long after he starts eating (worldSorted empties a plate at 4 s)
const RICKY_EATS_S = 5;
// he leaves his stool for his pitch at the latest this long after the wasp
const RICKY_MAX_S = 20;
// a diner eats with their feet this near their plate on the counter: at their place in front of it, never from afar
const DINER_REACH = 30;
// a diner is at their place at the counter this near it
const SEAT_PX = 10;
// Mikkel stays at his plate this long once he has started eating (then he follows her again)
const MIKKEL_EATS_S = 5;
// what the days before left that day 3 never shows (their jobs were cut: playtest 3)
// what day 2 left that stays all week (outline-week-ledger.md)
const KEEP = ['cairn', 'gullNest', 'hibiscus', 'lowerPine', 'shadePine', 'sledgehammer'];
const CUT = ['wordboard', 'parasol', 'jam', 'bridge', 'rope', 'fallenPine', 'guanciale', 'radio', 'vase'];

// the bar's counter ledge (gfx/art/places/props.js makeBar: art rows 35-37, columns 10-68; the art sits 2 px left of the box)
const COUNTER_X0 = 8;
const COUNTER_X1 = 66;
const PLATE_DY = 10;

/**
 * The counter spot where plate n (0 Ricky's, 1 Mikkel's) stands once served: on the bar's counter in front of where its
 * diner stood (x), else along the counter from its left end; never on the stools (playtest 4, 3.3: it landed on them).
 */
function platePoint(g, n, x = null) {
  const bar = g.m.objects.get('bar');
  if (!bar) return { x: 0, y: 0 };
  const lo = bar.x + COUNTER_X0;
  const hi = bar.x + COUNTER_X1 - 10;
  // beside the diner's head, not behind it: the plate from just right of where they stand
  const px = x === null || x === undefined ? lo + 6 + n * 14 : x + 3;
  return { x: Math.round(Math.max(lo, Math.min(hi, px))), y: Math.round(bar.y + PLATE_DY) };
}

function day3Feature(cook) {
  return {
    id: 'day3',
    served: 0,
    // where each served plate's diner stood (its x on the counter)
    plateX: [],
    // each served plate: 'carry' (in its diner's hands, on the way to the counter) or 'down' (on the counter)
    walk: [],
    plateFull: false,
    up: null,
    init(g) {
      g.checkins ||= { ...(g.prev?.checkins || {}) };
      registerArt('obj:crate', { frames: [makePantryCrate(false), makePantryCrate(true)], frame: () => (cook.recipe.toAdd.length ? 0 : 1) });
      registerArt('obj:' + PLATE, { frames: [makePlate(false), makePlate(true)], frame: () => (this.plateFull ? 1 : 0) });
      const m = g.m;
      // today's bar, and what day 2 left (the cairn with his hammer, the gull's nest, the hibiscus, the pines): the ledger
      for (const id of ['stools', 'menuboard', 'stove', 'basil', ...KEEP]) {
        const o = m.objects.get(id);
        // the rent's hibiscus, picked on day 2, stays picked (playtest 4, 2.7)
        if (o && !(id === 'hibiscus' && m.built.has('hibiscusPicked'))) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, served: this.served, plateX: this.plateX.slice(), plateFull: this.plateFull, carrying: g.m.stefy.carrying === PLATE };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      this.served = d.served | 0;
      this.plateX = Array.isArray(d.plateX) ? d.plateX.slice() : [];
      this.plateFull = !!d.plateFull;
      // a reload puts each served plate on the counter at its place; after the wasp he is free again (the eating is not saved)
      this.walk = this.plateX.map(() => 'down');
      this.mikkelFree = g.m.done.has('j16');
      const p = g.m.objects.get(PLATE);
      if (d.carrying && p) {
        p.visible = true;
        p.heldBy = 'S';
        g.m.stefy.carrying = PLATE;
      }
      for (const [guest, pitch] of Object.entries(g.checkins)) {
        const per = g.m.people.get(guest);
        const at = per?.visible && g.day.checkins?.[guest] && !this.holdsGuest(g, guest) && pitchSpot(g, pitch);
        if (!at) continue;
        per.x = at.x;
        per.y = at.y;
        per.goal = null;
      }
      this._sync(g);
    },

    _sync(g) {
      const m = g.m;
      let changed = false;
      for (const id of CUT) {
        const o = m.objects.get(id);
        if (o?.visible) {
          o.visible = false;
          changed = true;
        }
      }
      for (let i = 1; i <= 6; i++) {
        const o = m.objects.get('plank' + i);
        if (o?.visible) {
          o.visible = false;
          changed = true;
        }
      }
      // the crate and the plates wait in the bar window, shown as the bar opens (playtest 5, 3.1: so cooking waits for the
      // open bar and Ricky); the plates are put away at dusk (update)
      const open = m.done.has('j12');
      for (const [id, v] of [['crate', open], ['plates', open && !g.dusk?.phase]]) {
        const o = m.objects.get(id);
        if (!o || o.heldBy || o.visible === v) continue;
        o.visible = v;
        g.ev(v ? 'show' : 'hide', id);
        changed = true;
      }
      // the camper parks on the Dutch couple's pitch; Pingu stays on Joel and Ollie's tent
      if (parkWeek(g)) changed = true;
      if (changed) rebuildMask(m);
    },

    _step(g, i) {
      return g.jobs.get('j13')?.steps[i];
    },

    /** The plate step now open (2: Ricky's, 3: Mikkel's), or null. */
    _plateStep(g) {
      const j = g.jobs.get('j13');
      if (j?.state !== 'open' || !j.steps[1].done) return null;
      return j.steps.find((s, i) => i >= 2 && !s.done) || null;
    },

    /** A full plate in her hands: whose it is now (P3-full-06: "To Ricky first" after Ricky ate). */
    _fullLine() {
      return this.served === 0 ? 'w3_plate_full' : 'w3_plate_full_m';
    },

    _diner(g) {
      return this.served === 0 ? { type: 'person', id: 'ricky' } : { type: 'mikkel', id: 'M' };
    },

    onSpace(g, t) {
      const m = g.m;
      const s = m.stefy;
      // a waiting guest's check-in (the Dutch couple, Ricky any time: with a plate in her hands it is his dinner first)
      if (t?.type === 'person' && g.day.checkins?.[t.id] && isWaiting(g, t.id) && s.carrying !== PLATE) {
        if (s.busy || s.pose || s.carrying) return false;
        const ci = g.day.checkins[t.id];
        openCheckin(g, t.id, ci, g.jobs.get(ci.job), () => this._sync(g));
        return true;
      }
      const st = this._plateStep(g);
      if (!st) return false;
      // the shelf: a plate (held up)
      if (t?.type === 'obj' && t.id === 'plates' && !s.carrying) {
        const p = m.objects.get(PLATE);
        p.visible = true;
        p.heldBy = 'S';
        s.carrying = PLATE;
        this.plateFull = false;
        g.sfx('pickup');
        g.ev('pick', PLATE);
        rebuildMask(m);
        return true;
      }
      // the stove with no plate in her hands: a plate first (the recipe feature portions only onto one)
      if (t?.type === 'obj' && t.id === 'stove' && (s.carrying !== PLATE || this.plateFull)) {
        g.say(this.plateFull ? this._fullLine() : 'w3_plate_first', 'reply', 'S');
        return true;
      }
      // a full plate on its diner: Ricky first, then Mikkel
      if (s.carrying === PLATE && this.plateFull && (t?.type === 'person' || t?.type === 'mikkel')) {
        const want = this._diner(g);
        if (t.type !== want.type || (t.type === 'person' && t.id !== want.id)) {
          g.say(this._fullLine(), 'reply', 'S');
          return true;
        }
        const p = m.objects.get(PLATE);
        p.heldBy = null;
        p.visible = false;
        s.carrying = null;
        this.plateFull = false;
        const diner = t.type === 'mikkel' ? m.mikkel : m.people.get(t.id);
        // the diner takes the plate in their hands and carries it to their place at the counter (playtest 5, 3.5: it
        // jumped to the bar); they set it down there and eat there (update)
        const n = this.served;
        const seat = this._seat(g, n);
        this.plateX[n] = seat.x;
        this.walk[n] = 'carry';
        if (t.type === 'person' && diner) {
          diner.goal = { x: seat.x, y: seat.y };
          diner.next = null;
        }
        g.say(this.served === 0 ? 'w3_served_ricky' : 'w3_served_mikkel', 'reply', this.served === 0 ? 'ricky' : 'M');
        this.served++;
        g.sfx('place');
        g.ev('show', 'plate' + this.served);
        g.jobs.completeStep(g.jobs.get('j13'), st);
        rebuildMask(m);
        return true;
      }
      if (s.carrying === PLATE && !this.plateFull && t?.type !== 'obj') {
        g.say('w3_plate', 'reply', 'S');
        return true;
      }
      // an empty plate goes back on the shelf (P3-full H1: once in her hands it could never be put back or down)
      if (s.carrying === PLATE && !this.plateFull && t?.type === 'obj' && t.id === 'plates') {
        const p = m.objects.get(PLATE);
        p.heldBy = null;
        p.visible = false;
        s.carrying = null;
        g.sfx('place');
        g.ev('put', PLATE);
        rebuildMask(m);
        return true;
      }
      // the plate is never set down anywhere else, nor swapped for another thing (H1: a full plate dropped on the sand was
      // lost with its portion): she says where it goes
      if (s.carrying === PLATE && !(t?.type === 'obj' && t.id === 'stove' && !this.plateFull)) {
        g.say(this.plateFull ? 'w3_plate_full' : 'w3_plate', 'reply', 'S');
        return true;
      }
      return false;
    },

    /** The recipe's hook: an ingredient held up as it goes in; the portions fill her plate; the stove step ends at the first portion. */
    onRecipeStep(g, step, recipe) {
      if (step.do === 'add') this.up = { thing: step.thing, t: g.t };
      if (step.do === 'portion') {
        this.plateFull = true;
      }
      const cookStep = this._step(g, 1);
      if (cookStep && !cookStep.done && recipe.step?.do === 'portion') g.jobs.completeStep(g.jobs.get('j13'), cookStep);
    },

    onStepDone(g, job, step) {
      if (job.id === 'j13' && step === job.steps[0]) g.say('w3_crate', 'reply', 'M');
    },

    /** The outline's wanted ones (game.js _wantedPlaces): with a full plate, its diner over what stands by them (P3-full H4). */
    wanted(g) {
      if (g.m.stefy.carrying !== PLATE || !this.plateFull || !this._plateStep(g)) return null;
      return [this._diner(g).id];
    },

    /** The wasp has reeled off over the hedge: Ricky has his say; each diner eats once at their plate (update). */
    onWaspGone(g) {
      const j = g.jobs.get('j16');
      if (j?.state === 'open') g.jobs.completeStep(j, j.steps[0]);
      const conv = 'eat:' + g.t.toFixed(2);
      for (const [id, who] of [['j16_done', 'ricky'], ['j16_ban', 'S']]) g.say(id, 'needed', who, null, conv);
      this.ateAt = g.t;
      this.eatAt = [];
    },

    /** Diner n's place at the counter (0 Ricky, left; 1 Mikkel, right): on open ground just in front of the bar. */
    _seat(g, n) {
      const bar = g.m.objects.get('bar');
      if (!bar) return { x: g.m.stefy.x, y: g.m.stefy.y };
      // the counter's left half, clear of the stools where she meets the wasp
      const x = Math.round(bar.x + 14 + n * 22);
      const y = Math.round(bar.y + bar.h + 4);
      return nearestWalkable(g.m.mask, x, y, 16) || { x, y };
    },

    /** The diner n, or null. */
    _dinerOf(g, n) {
      return n === 0 ? g.m.people.get('ricky') : g.m.mikkel;
    },

    /** Mikkel with his plate: to his place at the counter, then there until he has eaten (the wasp first). */
    drivesMikkel(g, dt) {
      if (this.walk[1] === 'carry') {
        if (walkMikkel(g, this._seat(g, 1), dt) !== 'moving') this._setDown(g, 1);
        return true;
      }
      if (this.walk[1] !== 'down' || g.dusk?.phase || this.mikkelFree) return false;
      // an order she gives him, or a long wait after the wasp, frees him from his plate
      const k = g.m.mikkel;
      if (k.order || k.pending || (this.ateAt !== undefined && g.t - this.ateAt > RICKY_MAX_S)) {
        this.mikkelFree = true;
        return false;
      }
      if (this.eatAt?.[1] !== undefined && g.t - this.eatAt[1] > MIKKEL_EATS_S) {
        this.mikkelFree = true;
        return false;
      }
      // until he has eaten he keeps to his place (she may have stood on it as he came: he steps up once she moves)
      if (this.eatAt?.[1] === undefined) walkMikkel(g, this._seat(g, 1), dt);
      return true;
    },

    /** Diner n is at their place: the plate goes on the counter in front of them; they turn to it. */
    _setDown(g, n) {
      this.walk[n] = 'down';
      const a = this._dinerOf(g, n);
      if (a) {
        a.fx = 0;
        a.fy = -1;
      }
      g.sfx('place');
      g.ev('plate-down', String(n));
    },

    /** Diner n (0 Ricky, 1 Mikkel) stands by their plate on the counter: they eat there, never from afar (playtest 4, 3.5). */
    _atPlate(g, n) {
      if (this.walk[n] !== 'down') return false;
      const a = this._dinerOf(g, n);
      const p = platePoint(g, n, this.plateX[n]);
      return !!a && a.visible !== false && Math.hypot(a.x - p.x - 5, a.y - p.y) <= DINER_REACH;
    },

    /** Ricky checked in before he ate stays at his stool until his plate is empty (design 3.8: hungry first). */
    holdsGuest(g, id) {
      return id === 'ricky' && (!g.m.done.has('j16') || (this.ateAt !== undefined && g.t - this.ateAt <= RICKY_MAX_S &&
        (this.eatAt?.[0] === undefined || g.t - this.eatAt[0] <= RICKY_EATS_S)));
    },

    update(g) {
      // Ricky with his plate: to his place at the counter (a walk blocked on the way is taken up again)
      if (this.walk[0] === 'carry') {
        const r = g.m.people.get('ricky');
        const seat = this._seat(g, 0);
        if (!r?.goal) this._seatTries = (this._seatTries || 0) + 1;
        if (!r?.visible || (!r.goal && (Math.hypot(r.x - seat.x, r.y - seat.y) <= SEAT_PX || this._seatTries > 3))) this._setDown(g, 0);
        else if (!r.goal) r.goal = { x: seat.x, y: seat.y };
      }
      // the evening: the plate stack is washed and put away, never left on the sand for the rest of the week (playtest 4, 5.2)
      const stack = g.m.objects.get('plates');
      if (g.dusk?.phase && stack?.visible && !stack.heldBy && g.m.stefy.carrying !== PLATE) {
        stack.visible = false;
        g.ev('show', 'plates');
        rebuildMask(g.m);
      }
      // after the wasp each diner at their plate starts eating, with their word (Mikkel only once he is back at the bar)
      if (this.ateAt !== undefined) {
        for (const [n, id, who] of [[0, 'w3_eat_ricky', 'ricky'], [1, 'w3_eat_mikkel', 'M']]) {
          if (this.eatAt[n] !== undefined || n >= this.served || !this._atPlate(g, n)) continue;
          this.eatAt[n] = g.t;
          g.say(id, 'needed', who);
        }
      }
      // his plate empty: a Ricky checked in before dinner walks to his pitch now
      if (g.checkins?.ricky && !this.rickySent && !this.holdsGuest(g, 'ricky')) {
        this.rickySent = true;
        const r = g.m.people.get('ricky');
        const at = r?.visible && !r.goal && !r.next && pitchSpot(g, g.checkins.ricky);
        if (at && Math.hypot(r.x - at.x, r.y - at.y) > 24) toPitch(g, 'ricky');
      }
      // the second plate down: a wasp comes for Ricky's
      if (this.served >= 2 && g.jobs.get('j16')?.state === 'hidden') {
        g.jobs.openJob('j16');
        g.say('b3_wasp', 'needed', 'S');
      }
      walkWithGuests(g);
      this._sync(g);
    },

    keybar(g, t) {
      const ci = checkinKeys(g, t);
      if (ci) return ci;
      const s = g.m.stefy;
      if (!this._plateStep(g)) return null;
      if (t?.type === 'obj' && t.id === 'plates' && !s.carrying) return [{ key: 'Space', text: 'take a plate', short: 'plate' }];
      return null;
    },

    /**
     * What Space does with the plate in her hands (core/keybar.js asks; undefined: not the plate's to say): only the diner due
     * now takes a full plate (P3-full H1: the bar offered Ricky's serve at Mikkel), an empty one goes back on the shelf; on
     * anything else Space only says where it goes, so the bar offers none.
     */
    spaceKey(g, t) {
      if (g.m.stefy.carrying !== PLATE || !this._plateStep(g)) return undefined;
      const want = this._diner(g);
      if (this.plateFull && t?.type === want.type && (t.type !== 'person' || t.id === want.id)) return { key: 'Space', text: 'serve the plate', short: 'serve' };
      if (!this.plateFull && t?.type === 'obj' && t.id === 'plates') return { key: 'Space', text: 'put the plate back', short: 'put back' };
      return null;
    },

    renderWorld(ctx, g, tx, ty) {
      const m = g.m;
      // the ingredient she took from the crate, held up over her head a moment
      if (this.up && g.t - this.up.t < HELD_UP_S) drawIngredient(ctx, Math.round(tx(m.stefy.x) - 4), Math.round(ty(m.stefy.y - 34)), this.up.thing);
    },

    /** The served plates on the counter, drawn with the bar; after the wasp they eat (the plates empty bite by bite). */
    worldSorted(ctx, g, tx, ty) {
      const bar = g.m.objects.get('bar');
      const out = [];
      for (let n = 0; n < this.served && bar; n++) {
        // a plate still in its diner's hands: held in front of them, in their feet order
        if (this.walk[n] === 'carry') {
          const a = this._dinerOf(g, n);
          if (!a) continue;
          // walking away it is behind their body, sideways at their front hand (playtest 6, F4: it read as on their back)
          const away = (a.fy || 0) < -0.5;
          const dx = Math.round((a.fx || 0) * 4) - 5;
          out.push({ y: a.y + (away ? -0.002 : 0.002), rect: { x: Math.round(a.x + dx), y: Math.round(a.y - 17), w: 10, h: 8 }, draw: () => {
            const x = Math.round(tx(a.x + dx));
            const y = Math.round(ty(a.y - 15));
            ctx.fillStyle = '#f4f0e8';
            ctx.fillRect(x, y + 2, 10, 2);
            ctx.fillStyle = '#e8c030';
            ctx.fillRect(x + 2, y, 6, 3);
            ctx.fillStyle = '#d07080';
            ctx.fillRect(x + 3, y + 1, 1, 1);
          } });
          continue;
        }
        const p = platePoint(g, n, this.plateX[n]);
        out.push({ y: bar.y + bar.h + 0.001, rect: { x: p.x, y: p.y - 3, w: 10, h: 8 }, draw: () => {
          const eaten = this.eatAt?.[n] !== undefined && g.t - this.eatAt[n] > 4;
          const x = Math.round(tx(p.x));
          const y = Math.round(ty(p.y));
          ctx.fillStyle = '#f4f0e8';
          ctx.fillRect(x, y + 2, 10, 2);
          ctx.fillStyle = '#9a948e';
          ctx.fillRect(x + 1, y + 4, 8, 1);
          if (eaten) return;
          ctx.fillStyle = '#e8c030';
          ctx.fillRect(x + 2, y, 6, 3);
          ctx.fillStyle = '#d07080';
          ctx.fillRect(x + 3, y + 1, 1, 1);
          ctx.fillRect(x + 6, y, 1, 1);
          // two eating frames each: a fork going up and down
          if (this.ateAt !== undefined && Math.floor(g.t * 2) % 2) {
            ctx.fillStyle = '#c0c0c8';
            ctx.fillRect(x + 8, y - 3, 1, 3);
          }
        } });
      }
      return out;
    },
  };
}

/** Day 3's features: the wasp (its Space works beside it, off any target), the carbonara at the stove, the day's own mechanics. */
export function day3Features() {
  const j13 = (g) => g.jobs.get('j13');
  let day = null;
  const cook = recipeFeature({
    id: 'recipe3',
    recipe: RECIPES.carbonara,
    stove: 'stove',
    // the crate is at the stove: the recipe is hers, one step at a time; the portions wait for a plate in her hands
    ready: (g) => j13(g)?.state === 'open' && !!j13(g).steps[0].done,
    take: (g, thing) => g.ev('take', thing),
    plate: (g) => g.m.stefy.carrying === PLATE && !day.plateFull,
    onStep: (g, step, recipe) => day.onRecipeStep(g, step, recipe),
  });
  day = day3Feature(cook);
  const counter = (n) => (g) => platePoint(g, n, day.plateX[n]);
  const wasp = waspFeature({
    from: 'hedge',
    plate: (g) => { const p = counter(0)(g); return { x: p.x + 5, y: p.y + 2 }; },
    // it lands on the terrace floor in front of the stools, where she stands at them
    floor: (g) => { const st = g.m.objects.get('stools'); return st ? { x: st.x + st.w / 2, y: st.y + st.h + 10 } : counter(0)(g); },
    exit: [47 * 16, 16 * 16],
    landLine: 'w3_landed',
    startWhen: (g) => day.served >= 2 && day.walk[0] === 'down' && g.jobs.get('j16')?.state === 'open',
    onDone: (g) => day.onWaspGone(g),
  });
  return [wasp, cook, day];
}
