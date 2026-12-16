/** day4.js - day 4's own mechanics: the radio, Liiv's check-in, her tent (he holds, she pegs four), the storm on screen (rain, lightning, the branch the pine drops), her plants inside, the power out and the porch candle */
import { openCheckin, isWaiting, checkinKeys, walkWithGuests, pitchSpot } from './checkin.js';
import { parkWeek } from './pitches.js';
import { standPoint, rebuildMask, boxOf, distToBox } from './model.js';
import { placeThing, dropAt, clearHeld } from './orders.js';
import { walkMikkel } from './walk.js';
import { findPath, nearestWalkable } from './nav.js';
import { registerArt } from '../gfx/art.js';
import { makeRadio, makeBranch } from '../gfx/art/places/day4.js';

const TENT = 'stormTentA';
const PEGS = 4;
// the four peg marks round the tent, from its top-left
const PEG_AT = (tent) => [[-3, tent.h - 2], [tent.w + 1, tent.h - 2], [-3, tent.h + 3], [tent.w + 1, tent.h + 3]];
// the rain: streaks over the view (fewer once the storm tires at dusk); lightning at most once in LIGHTNING_S, 2 frames
const RAIN_N = 70;
const RAIN_DUSK_N = 34;
const LIGHTNING_S = 9;
const FLASH_S = 0.034;
// the branch falls from the pine's crown onto the path in this long, once its spot is on screen
const FALL_S = 0.7;
// a plant in her hands goes on the shelf from this far (the door's step is the nearest ground)
const SHELF_REACH = 36;
// he holds the tent only with his feet this near its box
const HOLD_REACH = 26;
// what the days before left that day 4 never shows (cut: playtest 3)
const CUT = ['stormLamp', 'stormTentB', 'fallenM', 'fallenP', 'fallenG', 'driftwood', 'roseVase', 'daisy', 'mess1', 'mess2', 'mess3', 'mess4',
  'wordboard', 'parasol', 'jam', 'bridge', 'rope', 'fallenPine', 'guanciale', 'vase'];

/** Where a storm tent stands: Liiv's on her pitch (A), the other beside it (B: day 7's dog spot). */
export function tentHome(g, id) {
  const mine = g.checkins?.liiv || g.prev?.checkins?.liiv;
  const zid = id === 'stormTentA' ? mine : (mine === 'pitch8' ? 'pitch9' : 'pitch8');
  const z = zid && g.m.zones.get(zid);
  const o = g.m.objects.get(id);
  if (!z || !o) return null;
  return { x: Math.round(z.x + z.w / 2 - o.w / 2 + 3), y: Math.round(z.y + z.h - o.h - 3) };
}

/** Liiv's tent stays up for the rest of the week once it was pitched; true when it changed. */
export function keepStormTents(g) {
  const o = g.m.objects.get(TENT);
  // (day 7 keeps no checkins of its own: her pitch is the week's, from the day before)
  const home = (g.checkins?.liiv || g.prev?.checkins?.liiv) && tentHome(g, TENT);
  if (!o || !home) return false;
  const changed = !o.visible || o.x !== home.x || o.y !== home.y;
  o.visible = true;
  o.x = home.x;
  o.y = home.y;
  return changed;
}

function day4Feature() {
  return {
    id: 'day4',
    holding: null,
    pegs: 0,
    pegged: [],
    branch: 'none',
    fallT: 0,
    init(g) {
      const m = g.m;
      g.checkins ||= { ...(g.prev?.checkins || {}) };
      registerArt('obj:radio', { frames: [makeRadio()] });
      registerArt('obj:stormBranch', { frames: [makeBranch()] });
      const charmie = m.people.get('charmie');
      if (charmie) {
        charmie.follows = 'brambuska';
        charmie.side = -1;
      }
      // the emptied pantry crate goes with day 3 (playtest 6 round 3: a leftover by the stove); day 7 has its own pantry
      const crate = m.objects.get('crate');
      if (crate) crate.visible = false;
      // today's things, and what days 2 and 3 left (the ledger: the cairn and hammer, the bar, the stove)
      for (const id of ['radio', 'pillow', 'flytrap', 'rose', 'shelf', 'cairn', 'gullNest', 'hibiscus', 'lowerPine', 'sledgehammer', 'stools', 'menuboard', 'stove', 'basil']) {
        const o = m.objects.get(id);
              // the rent's hibiscus, picked on day 2, stays picked (playtest 4, 2.7)
              if (o && !(id === 'hibiscus' && m.built.has('hibiscusPicked'))) o.visible = true;
      }
      if (parkWeek(g)) rebuildMask(m);
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, pegs: this.pegs, branch: this.branch === 'falling' ? 'down' : this.branch };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      this.pegs = d.pegs | 0;
      this.pegged = [0, 1, 2, 3].slice(0, this.pegs);
      this.branch = d.branch || 'none';
      for (const [guest, pitch] of Object.entries(g.checkins)) {
        const p = g.m.people.get(guest);
        const at = p?.visible && g.day.checkins?.[guest] && pitchSpot(g, pitch);
        if (!at) continue;
        p.x = at.x;
        p.y = at.y;
        p.goal = null;
      }
      this._sync(g);
    },

    _storm(g) {
      return g.beats.fired.has('storm');
    },

    _pegStep(g) {
      const j = g.jobs.get('j19');
      return j?.state === 'open' && j.steps[0].done && !j.steps[1].done ? j.steps[1] : null;
    },

    /** The day's places shown by its state (the jobs and the storm). */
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
      // the tent bag waits at reception once Liiv is checked in, until he carries it; then her tent stands on her pitch
      const j19 = g.jobs.get('j19');
      const bag = m.objects.get('tentBag');
      const bagOut = !!j19 && j19.state !== 'hidden' && !j19.steps[0].done;
      if (bag && bag.visible !== (bagOut || !!bag.heldBy)) {
        bag.visible = bagOut || !!bag.heldBy;
        if (bag.visible) g.ev('show', 'tentBag');
        changed = true;
      }
      const tent = m.objects.get(TENT);
      const home = tentHome(g, TENT);
      const up = !!j19?.steps[0].done;
      if (tent && home && (tent.visible !== up || (up && (tent.x !== home.x || tent.y !== home.y)))) {
        tent.visible = up;
        tent.x = home.x;
        tent.y = home.y;
        changed = true;
      }
      const branch = m.objects.get('stormBranch');
      if (branch && branch.visible !== (this.branch === 'down')) {
        branch.visible = this.branch === 'down';
        changed = true;
      }
      g.powerOut = m.done.has('j22');
      g.clouded = this._storm(g);
      const L = [];
      if (this._candle(g)) {
        const p = m.objects.get('porch');
        L.push([Math.round(p.x + p.w / 2), Math.round(p.y + 2), 28, [255, 190, 110], 0.55]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      if (changed) rebuildMask(m);
    },

    /** The porch candle burns from the power out to the end card (the rent is paid by it). */
    _candle(g) {
      return g.m.done.has('j22') || !!g.dusk?.phase;
    },

    /** A plant on the shelf is done: it never takes the outline from the shelf. */
    limit(g, ref) {
      if (ref.type !== 'obj') return true;
      const o = g.m.objects.get(ref.id);
      return !(o && o.carry === false && o.placed === 'shelf');
    },

    onSpace(g, t) {
      const m = g.m;
      // the pillow to Liiv or brambuska is the pillow to Charmie (the three stand together; she is the small one behind)
      const j20 = g.jobs.get('j20');
      if (t?.type === 'person' && ['liiv', 'brambuska'].includes(t.id) && m.stefy.carrying === 'pillow' && j20?.state === 'open') {
        placeThing(g, 'pillow', { type: 'person', id: 'charmie' });
        g.jobs.completeStep(j20, j20.steps[0]);
        if (j20.done) g.say(j20.done, 'reply', 'liiv');
        g.sfx('place');
        g.ev('step', 'j20');
        return true;
      }
      // a waiting guest: the picture map (the check-in is hers)
      if (t?.type === 'person' && g.day.checkins?.[t.id] && isWaiting(g, t.id)) {
        if (m.stefy.busy || m.stefy.pose || m.stefy.carrying) return false;
        const ci = g.day.checkins[t.id];
        openCheckin(g, t.id, ci, g.jobs.get(ci.job), () => this._sync(g), true);
        return true;
      }
      // the tent: she pegs while he holds it, one peg a press
      if (t?.type === 'obj' && t.id === TENT && this._pegStep(g)) {
        if (m.stefy.carrying) g.say('w4_handsfull', 'reply', 'S');
        else if (this.holding !== TENT) {
          g.say('w4_needhold', 'reply', 'S');
          g.ev('refusal', 'j19');
        } else this._peg(g);
        return true;
      }
      // her plants onto the shelf inside, in either order; Space near it (not only on it) puts them there
      const j22 = g.jobs.get('j22');
      const c = m.stefy.carrying;
      const shelfB = boxOf(m, { type: 'obj', id: 'shelf' });
      const nearShelf = shelfB && distToBox(m.stefy.x, m.stefy.y, shelfB) <= SHELF_REACH && t?.type !== 'person' && t?.type !== 'mikkel';
      if (j22?.state === 'open' && (c === 'flytrap' || c === 'rose') && (t?.type === 'obj' && t.id === 'shelf' || nearShelf)) {
        const step = j22.steps.find(s => s.thing === c && !s.done);
        if (!step) return false;
        const shelf = m.objects.get('shelf');
        placeThing(g, c, { type: 'obj', id: 'shelf' });
        const o = m.objects.get(c);
        o.x = Math.round(shelf.x + (c === 'flytrap' ? 0 : shelf.w - o.w));
        o.y = Math.round(shelf.y + 5 - o.h);
        o.carry = false;
        g.jobs.completeStep(j22, step);
        g.sfx('place');
        g.ev('step', 'j22');
        return true;
      }
      return false;
    },

    _peg(g) {
      // the open peg mark nearest her goes in (playtest 4, 4.7: four fixed marks, not a hidden order)
      const tent = g.m.objects.get(TENT);
      const s = g.m.stefy;
      let best = -1;
      PEG_AT(tent).forEach(([dx, dy], i) => {
        if (this.pegged.includes(i)) return;
        const d = Math.hypot(tent.x + dx - s.x, tent.y + dy - s.y);
        if (best < 0 || d < best.d) best = { i, d };
      });
      if (best !== -1) this.pegged.push(best.i);
      this.pegs++;
      g.sfx('hammer');
      g.ev('peg', String(this.pegs));
      if (this.pegs < PEGS) {
        g.say('w4_peg', 'reply', 'S');
        return;
      }
      const j = g.jobs.get('j19');
      this.holding = null;
      g.m.mikkel.order = null;
      g.jobs.completeStep(j, j.steps[1]);
      if (j.state === 'done' && j.done) g.say(j.done, 'reply', 'M');
      this._sync(g);
    },

    onE(g, t) {
      const m = g.m;
      const k = m.mikkel;
      if (t?.type !== 'obj' || t.id !== TENT || !this._pegStep(g)) return false;
      if (this.holding === TENT || (k.order?.kind === 'hold' && k.order.tent === TENT)) return true;
      clearHeld(g);
      if (k.carrying) dropAt(g, k.carrying, k.x, k.y);
      this.holding = null;
      g.there();
      k.orderSeq++;
      k.order = { kind: 'hold', tent: TENT, phase: 'go', together: true, seq: k.orderSeq, place: t };
      k.path = null;
      g.ev('youDo', TENT);
      return true;
    },

    /** Where he holds the tent from: the nearest spot round it he has a way to (`skip`: the next ones, when that failed). */
    _holdStand(g, skip = 0) {
      const m = g.m;
      const k = m.mikkel;
      const base = standPoint(m, { type: 'obj', id: TENT });
      const b = boxOf(m, { type: 'obj', id: TENT });
      if (!b) return base;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const spots = [base, { x: cx, y: b.y + b.h + 4 }, { x: b.x - 10, y: cy }, { x: b.x + b.w + 10, y: cy }, { x: cx, y: b.y - 4 }]
        .map(c => c && nearestWalkable(m.mask, c.x, c.y, 3))
        .filter(p => p && distToBox(p.x, p.y, b) <= 22 && findPath(m.mask, k, p));
      spots.sort((a, c) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(c.x - k.x, c.y - k.y));
      return spots[skip] || spots[0] || base;
    },

    drivesMikkel(g, dt) {
      const k = g.m.mikkel;
      const o = k.order;
      if (!o || o.kind !== 'hold') return false;
      if (o.phase === 'go') {
        o.stand ||= this._holdStand(g);
        if (o.stand && walkMikkel(g, o.stand, dt) === 'moving') return true;
        const tb = boxOf(g.m, { type: 'obj', id: TENT });
        if (!tb || distToBox(k.x, k.y, tb) > HOLD_REACH) {
          o.tries = (o.tries || 0) + 1;
          if (o.tries < 3) {
            k.path = null;
            o.stand = this._holdStand(g, o.tries);
            return true;
          }
          k.order = null;
          g.say('w4_noreach', 'work', 'M');
          return true;
        }
        o.phase = 'hold';
        this.holding = TENT;
        const dx = tb.x + tb.w / 2 - k.x;
        const dy = tb.y + tb.h / 2 - k.y;
        const l = Math.hypot(dx, dy) || 1;
        k.fx = dx / l;
        k.fy = dy / l;
        g.say('w4_hold', 'work', 'M');
      }
      return true;
    },

    onStepDone(g, job, step) {
      if (job.id === 'j19' && step === job.steps[0]) {
        // the bag at her pitch: the tent stands there now, unpegged, for the two of them
        const bag = g.m.objects.get('tentBag');
        if (bag) {
          bag.visible = false;
          bag.placed = null;
        }
        g.ev('show', TENT);
        this._sync(g);
      }
    },

    onJobDone(g, job) {
      if (job.id === 'j18') {
        for (const id of ['brambuska', 'charmie']) {
          const p = g.m.people.get(id);
          if (p) p.side = 1;
        }
        g.ev('show', 'tentBag');
      }
      if (job.id === 'j20') {
        const p = g.m.objects.get('pillow');
        if (p) p.carry = false;
      }
      if (job.id === 'j22') {
        // both plants inside: the lights die (a click); he lights a candle on the porch
        g.sfx('place');
        g.ev('power', 'out');
        g.say('w4_power', 'needed', 'M');
      }
      this._sync(g);
    },

    /** The branch's spot on the main path under the pine is on screen. */
    _branchSeen(g) {
      const b = g.m.objects.get('stormBranch');
      const c = g.cam;
      if (!b) return false;
      return !c || (b.x + b.w > c.x && b.x < c.x + c.w && b.y + b.h > c.y && b.y - 30 < c.y + c.h);
    },

    update(g, dt) {
      const m = g.m;
      const k = m.mikkel;
      // Q (or a new order) took him off the tent: she cannot peg it alone
      if (this.holding && !(k.order?.kind === 'hold' && k.order.tent === this.holding)) {
        this.holding = null;
        if (this._pegStep(g)) g.say('w4_letgo', 'work', 'M');
      }
      // the storm breaks a branch off the pine while she can see it fall; it stays on the path until day 5
      // (after the storm's own exchange is read: its crash line never cuts "Here it comes", playtest 4 4.7)
      const storyUp = g.bub.current?.needed || g.bub.queue.some(q => q.needed);
      if (this.branch === 'none' && this._storm(g) && !g.modal && !storyUp && this._branchSeen(g)) {
        this.branch = 'falling';
        this.fallT = 0;
      } else if (this.branch === 'falling') {
        this.fallT += dt;
        if (this.fallT >= FALL_S) {
          this.branch = 'down';
          g.sfx('splash');
          g.ev('show', 'stormBranch');
          // the line says where it fell: by a guest's tent when pitch 1 beside it has one (playtest 4, 4.3)
          const byTent = Object.values({ ...(g.prev?.checkins || {}), ...(g.checkins || {}) }).includes('pitch1');
          g.say(byTent ? 'b4_crash_tent' : 'b4_crash', 'reply', 'S');
          this._sync(g);
          g.save?.('branch');
        }
      }
      this.flash = this._storm(g) && !g.dusk.phase && !g.modal && (g.t % LIGHTNING_S) < FLASH_S;
      walkWithGuests(g);
      this._sync(g);
      const h = g.keyHints.active.get('checkin');
      if (h) h.on = isWaiting(g, 'liiv') ? 'liiv' : null;
    },

    keybar(g, t) {
      const ci = checkinKeys(g, t);
      if (ci) return ci;
      if (t?.type !== 'obj' || t.id !== TENT || !this._pegStep(g)) return null;
      if (g.m.stefy.carrying) return this.holding === TENT ? null : [{ key: 'E', text: 'Mikkel, hold it!' }];
      if (this.holding === TENT) return [{ key: 'Space', text: `peg it (${PEGS - this.pegs} left)`, short: 'peg' }];
      return [{ key: 'E', text: 'Mikkel, hold it!' }];
    },

    /** The tent flaps (its art frame) while the storm blows and it is not pegged or held. */
    flapping(g, id) {
      return id === TENT && this._storm(g) && !!this._pegStep(g) && this.holding !== id && Math.floor(g.t * 4) % 2 === 0;
    },

    /** His umbrella (playtest 4, 4.6): open from the storm on whenever his hands are free; on the porch over both, tilted to her. */
    _umbrella(g) {
      const k = g.m.mikkel;
      if (!this._storm(g) || !k.present) return null;
      const porch = ['join', 'porch', 'card', 'end'].includes(g.dusk?.phase);
      // over both once he sits beside her (playtest 5, 4.2: it stood over the bench while he was still walking over)
      if (porch && g.dusk.seat && k.pose === 'sit') {
        const a = g.dusk.seat(g, 'S');
        const b = g.dusk.seat(g, 'M');
        return { x: (a.x + b.x) / 2 - 2, y: Math.min(a.y, b.y) - 38, foot: Math.max(a.y, b.y) + 0.002, tilt: -1, hx: b.x - 3, hy: b.y - 16 };
      }
      if (k.carrying || k.held || k.order?.kind === 'hold' || this.holding) return null;
      const side = k.fx < 0 ? -1 : 1;
      return { x: k.x + side * 3, y: k.y - 40, foot: k.y + 0.002, tilt: 0, hx: k.x + side * 5, hy: k.y - 14 };
    },

    worldSorted(ctx, g, tx, ty) {
      const m = g.m;
      const out = [];
      const u = this._umbrella(g);
      if (u && !this.umbrellaOpen) {
        this.umbrellaOpen = true;
        g.sfx('pickup');
      }
      if (u) {
        out.push({ y: u.foot, draw: () => {
          const x0 = Math.round(tx(u.x));
          const y0 = Math.round(ty(u.y));
          // the shaft from his hand up to the canopy
          ctx.fillStyle = '#3a2a34';
          const hx = Math.round(tx(u.hx));
          const hy = Math.round(ty(u.hy));
          for (let yy = y0 + 8; yy <= hy; yy++) ctx.fillRect(Math.round(hx + (x0 - hx) * (hy - yy) / Math.max(1, hy - y0 - 8)), yy, 1, 1);
          // the canopy: dark blue, ribs, a wet shine, tilted one row per side on the porch
          const rows = [6, 14, 20, 24, 26];
          rows.forEach((w, i) => {
            const dx = u.tilt * Math.round((rows.length - i) / 2);
            ctx.fillStyle = i === 0 ? '#4a5a9a' : '#2a3a6a';
            ctx.fillRect(x0 - w / 2 + dx, y0 + i * 2, w, 2);
          });
          ctx.fillStyle = '#1a2a4a';
          for (const rx of [-12, -6, 0, 6, 12]) ctx.fillRect(x0 + rx, y0 + 8, 1, 2);
          ctx.fillStyle = '#8aa0d0';
          ctx.fillRect(x0 - 5 + u.tilt * 2, y0 + 2, 3, 1);
          // drips off the rim
          if (Math.floor(g.t * 3) % 2) {
            ctx.fillStyle = '#c0d0e8';
            ctx.fillRect(x0 - 13, y0 + 11, 1, 2);
            ctx.fillRect(x0 + 12, y0 + 12, 1, 2);
          }
        } });
      }
      // the four pegs round the tent: up until she hammers each in; each in the feet order at its own foot
      const tent = m.objects.get(TENT);
      if (tent?.visible && (this._pegStep(g) || m.done.has('j19'))) {
        PEG_AT(tent).forEach(([dx, dy], i) => {
          const inn = this.pegged.includes(i) || m.done.has('j19');
          const wx = Math.round(tent.x + dx);
          const wy = Math.round(tent.y + dy);
          out.push({ y: wy, rect: { x: wx - 1, y: wy - (inn ? 2 : 5), w: 4, h: inn ? 2 : 5 }, draw: () => {
            const x = Math.round(tx(wx));
            const y = Math.round(ty(wy));
            ctx.fillStyle = '#5a5a60';
            ctx.fillRect(x, y - (inn ? 2 : 5), 2, inn ? 2 : 5);
            ctx.fillStyle = '#9a9aa0';
            ctx.fillRect(x - 1, y - (inn ? 2 : 5), 4, 1);
          } });
        });
      }
      // the porch candle's flame: on the bench, in its feet order
      if (this._candle(g)) {
        const p = m.objects.get('porch');
        out.push({ y: p.y + p.h + 0.001, draw: () => {
          const x = tx(p.x + p.w - 4);
          const y = ty(p.y - 2);
          ctx.fillStyle = '#f0e8d0';
          ctx.fillRect(x, y, 2, 4);
          ctx.fillStyle = Math.floor(g.t * 6) % 2 ? '#ffd070' : '#ffb040';
          ctx.fillRect(x, y - 3, 2, 3);
        } });
      }
      return out;
    },

    renderWorld(ctx, g, tx, ty) {
      const m = g.m;
      // the branch falling from the pine's crown onto the path
      if (this.branch === 'falling') {
        const b = m.objects.get('stormBranch');
        const pine = m.objects.get('pine');
        if (b && pine) {
          const k = Math.min(1, this.fallT / FALL_S);
          const y0 = pine.y - 10;
          const y = Math.round(ty(y0 + (b.y - y0) * k * k));
          const x = Math.round(tx(b.x));
          ctx.fillStyle = '#7a5a3a';
          ctx.fillRect(x, y + 3, b.w - 4, 3);
          ctx.fillStyle = '#3f7a4a';
          ctx.fillRect(x + b.w - 10, y, 8, 3);
          ctx.fillRect(x + 6, y - 1, 6, 2);
        }
      }
    },

    renderOver(ctx, g) {
      if (!this._storm(g)) return;
      const n = g.dusk.phase ? RAIN_DUSK_N : RAIN_N;
      ctx.fillStyle = '#c0d0e8';
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < n; i++) {
        // fixed lanes, each its own speed; no randomness: x and y from the index and the clock
        const sp = 170 + (i * 37) % 90;
        const x = Math.floor((i * 53 + g.t * 30) % 328) - 4;
        const y = Math.floor((i * 97 + g.t * sp) % 196) - 8;
        ctx.fillRect(x, y, 1, 4);
        ctx.fillRect(x - 1, y + 4, 1, 2);
      }
      ctx.globalAlpha = 1;
      if (this.flash) {
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.22;
        ctx.fillRect(0, 0, 320, 180);
        ctx.globalAlpha = 1;
      }
    },
  };
}

/** Day 4's features, fresh for each camp. */
export function day4Features() {
  return [day4Feature()];
}
