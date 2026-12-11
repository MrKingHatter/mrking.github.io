/** day4.js - day 4's own mechanics: the lift to the nest, Liiv's check-in, the storm (wind, rain, lightning, the power out), the tents, the plants */
import { carryFeature } from './carry.js';
import { openCheckin, isWaiting, checkinKeys, walkWithGuests } from './day2.js';
import { standPoint, rebuildMask, boxOf, distToBox } from './model.js';
import { placeThing, dropAt, clearHeld } from './orders.js';
import { walkMikkel } from './walk.js';
import { findPath, nearestWalkable } from './nav.js';

const TENTS = ['stormTentA', 'stormTentB'];
// the wind moves an unpegged tent this far each gust, and no further than TENT_SWAY_PX from its pitch
const GUST_S = 2.2;
const GUST_PX = 6;
const TENT_SWAY_PX = 12;
// the seagull with the R flies across the view for this long (the beat gullR)
const GULL_R_S = 3;
// the rain: streaks over the view (fewer once the storm tires at dusk); lightning at most once in LIGHTNING_S, 2 frames
const RAIN_N = 70;
const RAIN_DUSK_N = 34;
const LIGHTNING_S = 9;
const FLASH_S = 0.034;
// his things in a mess (the nest held up alone, the pillow, the cactus instead of the flytrap) go down by him on the undo
const CARRIED_MESS = { eggsWobble: ['birdNest'], underPillow: ['pillow'], cactus: ['flytrap', 'rose'] };
// what day 3 left out that day 4 does not show
const HIDE_D3 = ['guanciale', 'rope', 'letterI', 'fallenPine'];
const LETTERS = ['fallenM', 'fallenP', 'fallenG'];
const MESS = ['mess1', 'mess2', 'mess3', 'mess4'];
// a plant in her hands goes on the small table from this far (the door's step is the nearest ground)
const SHELF_REACH = 36;
// he holds a tent only with his feet this near its box
const HOLD_REACH = 26;

/** Where a storm tent stands: on Liiv's pitch (A) or the other new one (B), sway aside (day 5 pitches them again there). */
export function tentHome(g, id) {
  const mine = g.checkins.liiv;
  const zid = id === 'stormTentA' ? mine : (mine === 'pitch8' ? 'pitch9' : 'pitch8');
  const z = zid && g.m.zones.get(zid);
  const o = g.m.objects.get(id);
  if (!z || !o) return null;
  return { x: Math.round(z.x + z.w / 2 - o.w / 2 + 3), y: Math.round(z.y + z.h - o.h - 3) };
}

/** The storm tents stay up for the rest of the week once Liiv checked in (audit d7: gone on day 7); true when one changed. */
export function keepStormTents(g) {
  let changed = false;
  for (const id of TENTS) {
    const o = g.m.objects.get(id);
    const home = g.checkins?.liiv && tentHome(g, id);
    if (!o || !home) continue;
    if (!o.visible || o.x !== home.x || o.y !== home.y) changed = true;
    o.visible = true;
    o.x = home.x;
    o.y = home.y;
  }
  return changed;
}

function day4Feature() {
  return {
    id: 'day4',
    sway: { stormTentA: 0, stormTentB: 0 },
    dir: { stormTentA: 1, stormTentB: -1 },
    gust: 0,
    holding: null,
    init(g) {
      const m = g.m;
      g.checkins = { ...(g.prev?.checkins || {}) };
      Object.keys(g.day.checkins).forEach((id, i) => {
        for (const p of [m.people.get(id), ...['brambuska', 'charmie'].map(x => m.people.get(x))]) {
          if (!p) continue;
          p.yields = true;
          p.yieldRank = i;
        }
      });
      const charmie = m.people.get('charmie');
      if (charmie) {
        charmie.follows = 'brambuska';
        charmie.side = -1;
      }
      const pine = m.objects.get('pine');
      if (pine) pine.high = true;
      for (const id of ['birdNest', 'pillow', 'stormLamp', 'lighthouseRock', 'flytrap', 'rose', 'shelf', 'daisy']) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, bag: { ...(g.bag || {}) }, best: !!g.jobs.socialBest };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      g.jobs.socialBest = !!d.best;
      this._sync(g);
    },

    _storm(g) {
      return g.beats.fired.has('storm');
    },

    _pegged(g, id) {
      const j = g.jobs.get('j19');
      return !!j && j.steps[TENTS.indexOf(id)].done;
    },

    /** The day's places shown by its state (not saved: they follow the jobs and the storm). */
    _sync(g) {
      const m = g.m;
      const storm = this._storm(g);
      const j21 = g.jobs.get('j21');
      // the saved rose stands on the reception table today; it is in the bar's vase from day 5 (playtest 2: two roses at once);
      // no ladder at the pine today: the nest is "too high" and he lifts her (audit d4)
      const want = { roseVase: false, driftwood: storm, ladder: false };
      for (const id of HIDE_D3) want[id] = false;
      for (const id of [...LETTERS, ...MESS]) want[id] = storm;
      for (const id of TENTS) want[id] = !!g.checkins.liiv && m.done.has('j18');
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      for (const id of TENTS) {
        const o = m.objects.get(id);
        const home = tentHome(g, id);
        if (!o || !home) continue;
        const x = home.x + (this._pegged(g, id) || this.holding === id ? 0 : this.sway[id]);
        if (o.x !== x || o.y !== home.y) {
          o.x = x;
          o.y = home.y;
          changed = true;
        }
      }
      // the storm took three letters off the sign and threw wood on the beach (removals and adds of the day's layer)
      if (storm && !m.built.has('signStorm')) {
        m.built.add('signStorm');
        m.built.add('driftwood');
      }
      g.powerOut = g.beats.fired.has('thunder');
      // no moon over the rain (the porch night is still wet)
      g.clouded = storm;
      // the lights of a day without power: his lamp on the rock once it is there, the porch candle at dusk
      const L = [];
      const lit = g.time !== 'noon' && g.time !== 'morning';
      const rock = m.objects.get('lighthouseRock');
      if (lit && j21?.state === 'done' && rock) L.push([Math.round(rock.x + rock.w / 2), Math.round(rock.y - 6), 34, [255, 220, 150], 0.5]);
      if (this._candle(g)) {
        const p = m.objects.get('porch');
        L.push([Math.round(p.x + p.w / 2), Math.round(p.y + 2), 28, [255, 190, 110], 0.55]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
      if (changed) rebuildMask(m);
    },

    /** The porch candle burns from the guest book's close (she walks to the porch) to the end card. */
    _candle(g) {
      const ph = g.dusk.phase;
      return ph === 'toPorch' || ph === 'join' || ph === 'porch' || ph === 'card' || ph === 'end';
    },

    _tentRef(t) {
      return t && t.type === 'obj' && TENTS.includes(t.id) ? t.id : null;
    },

    _tentOpen(g, id) {
      const j = g.jobs.get('j19');
      return j?.state === 'open' && !this._pegged(g, id);
    },

    /** A plant set on the shelf (and the nest back in the pine) is done: it never takes the outline from the shelf or the pine. */
    limit(g, ref, b) {
      // while a tent is still to peg, a guest standing on it does not take the outline from it (blind d4-2a: "talk to Liiv")
      if (ref.type === 'person' && b) {
        return !TENTS.some(id => {
          const o = g.m.objects.get(id);
          // the tent she is about to peg counts a hand wider (Charmie sitting at its peg spot took the outline: blind D9-full-08)
          const pad = this.holding === id ? 12 : 0;
          return o?.visible && g.jobs.get('j19')?.state === 'open' && !g.jobs.get('j19').steps[TENTS.indexOf(id)].done && b.x < o.x + o.w + pad && o.x - pad < b.x + b.w && b.y < o.y + o.h + pad && o.y - pad < b.y + b.h;
        });
      }
      if (ref.type !== 'obj') return true;
      const o = g.m.objects.get(ref.id);
      return !(o && o.carry === false && (o.placed === 'shelf' || o.placed === 'pine'));
    },

    onSpace(g, t) {
      const m = g.m;
      // Liiv's social panel asked for while a needed line is up or waiting (the storm's exchange) opens right after it
      const so = g.day.social;
      if (t?.type === 'person' && t.id === so.guest && m.done.has(so.after) && !g.jobs.socialDone && g.bub.talking) {
        this.socialWait = t;
        g.ev('social-wait');
        return true;
      }
      // a waiting guest: the picture map (the check-in is hers)
      if (t?.type === 'person' && g.day.checkins[t.id] && isWaiting(g, t.id)) {
        const ci = g.day.checkins[t.id];
        const job = g.jobs.get(ci.job);
        if (g.jobs.isBlocked(job) || m.stefy.busy || m.stefy.pose) return false;
        openCheckin(g, t.id, ci, job, () => this._sync(g), true);
        return true;
      }
      const tent = this._tentRef(t);
      // her hands full at an open tent: she says so, the thing stays in her hands (blind P2-full-12: it was put down)
      if (tent && this._tentOpen(g, tent) && m.stefy.carrying) {
        g.say('w4_handsfull', 'reply', 'S');
        return true;
      }
      if (tent && this._tentOpen(g, tent) && !m.stefy.carrying) {
        const j = g.jobs.get('j19');
        if (g.jobs.isBlocked(j)) {
          g.say('w_blocked', 'reply', 'M');
          return true;
        }
        if (this.holding === tent) {
          this._peg(g, tent);
          return true;
        }
        // she holds it herself in the wind: off she goes, a little. Not on a first press: that only says so (blind
        // D9-full-08: walking by a tent, a Space press made her fly without her choosing it)
        if (g.t - (this.warnedAt ?? -99) > 6) {
          this.warnedAt = g.t;
          g.say('w4_holdwarn', 'reply', 'S');
          return true;
        }
        this.warnedAt = undefined;
        g.jobs.trigger('blownAway');
        g.ev('wrong', 'blownAway');
        return true;
      }
      if (tent && !this._storm(g)) {
        g.say('w4_calm', 'reply', 'S');
        return true;
      }
      // her plants to the small table by the door, in either order; Space near it (not only on it) puts them there
      const j22 = g.jobs.get('j22');
      const c = m.stefy.carrying;
      const shelfB = boxOf(m, { type: 'obj', id: 'shelf' });
      const nearShelf = shelfB && distToBox(m.stefy.x, m.stefy.y, shelfB) <= SHELF_REACH && t?.type !== 'person' && t?.type !== 'mikkel';
      if (j22?.state === 'open' && (c === 'flytrap' || c === 'rose') && (t?.type === 'obj' && t.id === 'shelf' || nearShelf)) {
        if (g.jobs.isBlocked(j22)) {
          g.say('w_blocked', 'reply', 'M');
          return true;
        }
        const step = j22.steps.find(s => s.thing === c && !s.done);
        if (!step) return false;
        const shelf = m.objects.get('shelf');
        placeThing(g, c, { type: 'obj', id: 'shelf' });
        const o = m.objects.get(c);
        o.x = Math.round(shelf.x + (c === 'flytrap' ? 0 : shelf.w - o.w));
        o.y = Math.round(shelf.y + 5 - o.h);
        o.carry = false;
        g.jobs.completeStep(j22, step);
        if (j22.state === 'done' && j22.done) g.say(j22.done, 'reply', 'S');
        g.sfx('place');
        g.ev('step', 'j22');
        return true;
      }
      return false;
    },

    _peg(g, tent) {
      const m = g.m;
      const j = g.jobs.get('j19');
      this.holding = null;
      m.mikkel.order = null;
      this.sway[tent] = 0;
      g.sfx('hammer');
      g.jobs.completeStep(j, j.steps[TENTS.indexOf(tent)]);
      // the last tent pegged: his done line is the answer (said now, not queued behind the thunder)
      if (j.state === 'done' && j.done) g.say(j.done, 'reply', 'M');
      else g.say('w4_peg', 'reply', 'S');
      g.ev('step', 'j19');
      this._sync(g);
    },

    onE(g, t) {
      const m = g.m;
      const k = m.mikkel;
      const tent = this._tentRef(t);
      if (!tent || !this._tentOpen(g, tent)) return false;
      if (g.jobs.isBlocked(g.jobs.get('j19'))) {
        g.say('w_blocked', 'reply', 'M');
        return true;
      }
      if (this.holding === tent || (k.order?.kind === 'hold' && k.order.tent === tent)) return true;
      clearHeld(g);
      if (k.carrying) dropAt(g, k.carrying, k.x, k.y);
      this.holding = null;
      g.there();
      k.orderSeq++;
      k.order = { kind: 'hold', tent, phase: 'go', together: true, seq: k.orderSeq, place: t };
      k.path = null;
      g.ev('youDo', tent);
      return true;
    },

    /** Where he holds a tent from: the nearest of the spots round it that he has a way to (`skip`: the next ones, when that failed). */
    _holdStand(g, tent, skip = 0) {
      const m = g.m;
      const k = m.mikkel;
      const base = standPoint(m, { type: 'obj', id: tent });
      const b = boxOf(m, { type: 'obj', id: tent });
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
        // a spot beside the tent he can walk to (the one below it may lie across the hedge: he stood there, 25 s, "holding")
        o.stand ||= this._holdStand(g, o.tent);
        const goal = o.stand;
        if (goal && walkMikkel(g, goal, dt) === 'moving') return true;
        // he holds only from beside the tent (audit d4: "Got it" from three tiles away): out of reach, another spot,
        // then he says so and the order ends
        const tb = boxOf(g.m, { type: 'obj', id: o.tent });
        if (!tb || distToBox(k.x, k.y, tb) > HOLD_REACH) {
          o.tries = (o.tries || 0) + 1;
          if (o.tries < 3) {
            k.path = null;
            o.stand = this._holdStand(g, o.tent, o.tries);
            return true;
          }
          k.order = null;
          g.say('w4_noreach', 'work', 'M');
          return true;
        }
        o.phase = 'hold';
        this.holding = o.tent;
        this.sway[o.tent] = 0;
        const dx = tb.x + tb.w / 2 - k.x;
        const dy = tb.y + tb.h / 2 - k.y;
        const l = Math.hypot(dx, dy) || 1;
        k.fx = dx / l;
        k.fy = dy / l;
        g.say('w4_hold', 'work', 'M');
        this._sync(g);
      }
      return true;
    },

    onDisaster(g, d) {
      // the nest, the pillow or the flytrap he carried into the mess is set down where it goes back from
      const id = (CARRIED_MESS[d.id] || []).find(x => g.m.objects.get(x)?.heldBy === 'M');
      if (id) d.carried = id;
    },

    onUndo(g, d) {
      const id = d.carried;
      const o = id && g.m.objects.get(id);
      const k = g.m.mikkel;
      if (o?.heldBy === 'M') dropAt(g, id, k.x + 10, k.y + 4);
    },

    onJobDone(g, job) {
      if (job.id === 'j18') {
        // at the pitch brambuska and Charmie stand on Liiv's right, the side the pitches leave free (zones.js)
        for (const id of ['brambuska', 'charmie']) {
          const p = g.m.people.get(id);
          if (p) p.side = 1;
        }
        this._sync(g);
      }
      if (job.id === 'j20') {
        const p = g.m.objects.get('pillow');
        if (p) p.carry = false;
      }
      if (job.id === 'j21') {
        const lamp = g.m.objects.get('stormLamp');
        const rock = g.m.objects.get('lighthouseRock');
        if (lamp && rock) {
          lamp.x = Math.round(rock.x + rock.w / 2 - lamp.w / 2);
          lamp.y = Math.round(rock.y - 4);
          lamp.carry = false;
        }
      }
      this._sync(g);
    },

    /** The lift's end: she sets the nest in the pine's branches (job 17). */
    onLift(g, thing, place) {
      const m = g.m;
      const j = g.jobs.get('j17');
      const step = j?.state === 'open' ? g.jobs.nextStep(j) : null;
      if (!step || step.thing !== thing || place.id !== step.place) {
        dropAt(g, thing, m.stefy.x, m.stefy.y + 6);
        return;
      }
      placeThing(g, thing, place);
      const o = m.objects.get(thing);
      const pine = m.objects.get('pine');
      o.x = Math.round(pine.x + pine.w / 2 - o.w / 2 + 2);
      o.y = Math.round(pine.y + 6);
      o.carry = false;
      o.foot = 0;
      g.jobs.completeStep(j, step);
      if (j.state === 'done' && j.done) g.say(j.done, 'reply', 'S');
      g.ev('step', 'j17');
      rebuildMask(m);
    },

    update(g, dt) {
      const m = g.m;
      const k = m.mikkel;
      // Q (or a new order) took him off the tent: it goes with the wind again
      if (this.holding && !(k.order?.kind === 'hold' && k.order.tent === this.holding)) {
        this.holding = null;
        g.say('w4_letgo', 'work', 'M');
      }
      if (this._storm(g) && g.jobs.get('j19')?.state === 'open' && !g.modal) {
        this.gust += dt;
        if (this.gust >= GUST_S) {
          this.gust = 0;
          for (const id of TENTS) {
            if (this._pegged(g, id) || this.holding === id) continue;
            this.sway[id] += GUST_PX * this.dir[id];
            if (Math.abs(this.sway[id]) >= TENT_SWAY_PX) this.dir[id] = -this.dir[id];
          }
          g.ev('gust');
        }
      }
      // lightning: two frames at a safe brightness, at most one in LIGHTNING_S, only while the storm blows (before dusk)
      this.flash = this._storm(g) && !g.dusk.phase && !g.modal && (g.t % LIGHTNING_S) < FLASH_S;
      walkWithGuests(g);
      if (this.socialWait && !g.bub.talking && !g.modal && !g.dusk.phase) {
        const t = this.socialWait;
        this.socialWait = null;
        g.special(t);
      }
      this._sync(g);
      // the check-in key hint stands over Liiv while she waits at the desk
      const h = g.keyHints.active.get('checkin');
      if (h) h.on = isWaiting(g, 'liiv') ? 'liiv' : null;
    },

    keybar(g, t) {
      const ci = checkinKeys(g, t);
      if (ci) return ci;
      const tent = this._tentRef(t);
      if (!tent || !this._tentOpen(g, tent)) return null;
      // his hold needs no free hands of hers: with her hands full the E stays
      if (g.m.stefy.carrying) return this.holding === tent ? null : [{ key: 'E', text: 'Mikkel, hold it!' }];
      if (this.holding === tent) return [{ key: 'Space', text: 'peg it' }];
      return [{ key: 'E', text: 'Mikkel, hold it!' }, { key: 'Space', text: 'hold it yourself (windy!)', short: 'hold it' }];
    },

    /** A tent flaps in the wind (its art frame), unless pegged or held. */
    flapping(g, id) {
      return this._storm(g) && !this._pegged(g, id) && this.holding !== id && Math.floor(g.t * 4) % 2 === 0;
    },

    /** The seagull flying off over the view with something red in its beak (the lost R), GULL_R_S after its beat. */
    _gullR(ctx, g, tx, ty) {
      const at = g.beats.firedAt.gullR;
      const dt = at === undefined ? Infinity : g.t - at;
      if (!(dt >= 0 && dt < GULL_R_S)) return;
      const c = g.cam;
      const x = tx(c.x - 14 + (dt / GULL_R_S) * (c.w + 28));
      const y = ty(c.y + 34 - dt * 6 + Math.sin(dt * 7) * 3);
      const up = Math.floor(dt * 8) % 2;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 5, y - 2, 10, 4);
      ctx.fillRect(x - 3, up ? y - 5 : y + 2, 6, 3);
      ctx.fillStyle = '#e0a040';
      ctx.fillRect(x + 5, y - 1, 2, 2);
      ctx.fillStyle = '#c45c30';
      ctx.fillRect(x + 6, y + 1, 3, 4);
    },

    renderWorld(ctx, g, tx, ty) {
      this._gullR(ctx, g, tx, ty);
      // the porch candle's flame
      if (!this._candle(g)) return;
      const p = g.m.objects.get('porch');
      const x = tx(p.x + p.w - 4);
      const y = ty(p.y - 2);
      ctx.fillStyle = '#f0e8d0';
      ctx.fillRect(x, y, 2, 4);
      ctx.fillStyle = Math.floor(g.t * 6) % 2 ? '#ffd070' : '#ffb040';
      ctx.fillRect(x, y - 3, 2, 3);
    },

    renderOver(ctx, g) {
      if (!this._storm(g)) return;
      const n = g.dusk.phase ? RAIN_DUSK_N : RAIN_N;
      ctx.fillStyle = '#c0d0e8';
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < n; i++) {
        // fixed lanes, each its own speed; no randomness (plan 2.3): x and y from the index and the clock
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

/** Day 4's features: the lift (E with the nest at the pine), then the day's own mechanics. */
export function day4Features() {
  const day = day4Feature();
  return [
    carryFeature({ tooHigh: 'w4_toohigh', lifted: 'w4_lifted', onLift: (g, thing, place) => day.onLift(g, thing, place), lifts: (g, thing) => thing === 'birdNest' }),
    day,
  ];
}
