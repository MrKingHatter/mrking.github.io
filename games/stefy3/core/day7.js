/** day7.js - day 7's own mechanics: the van and the new crate, the stage, the risotto at the stove, the invites, the festa once all three are done, the recalls, the recital of the seven on the porch */
import { recipeFeature } from './recipe.js';
import { RECIPES } from '../data/recipes.js';
import { GUESTS } from '../data/guests.js';
import { GUEST_RECALLS } from '../data/days/day7.js';
import { rebuildMask, parkFree } from './model.js';
import { parkWeek } from './pitches.js';
import { keepStormTents } from './day4.js';
import { benchByStage, basketSeat, curlInBasket } from './day6.js';
import { nearestWalkable, findPath } from './nav.js';
import { maskAround } from './walk.js';
import { spriteCanvas } from '../gfx/art.js';
import { makeJar, makeHeldFlower } from '../gfx/art/places/rent.js';
import { makeTulip } from '../gfx/art/places/day7.js';

// the van drives off up the road and out of the map once its crate is out (px/s), gone this far from where it stood
const VAN_SPEED = 16;
const VAN_GONE_PX = 48;
// the festa's seats round the table: rows below and above it (px from its top left), the nearest free ones first
const SEAT_ROWS = [30, 44, -16, 58, -30, 72, -44];
const SEAT_COLS = [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60, 72, 84];
const SEAT_GAP = 20;
// what stands all day 7 whatever the save said
const SHOW = ['stage', 'festaTable', 'stove', 'pantry', 'pier', 'lanterns', 'woodpile', 'cairn', 'bin'];
// the porch lines that name a rent flower, by the flower's place in the jar (0 the oleander)
const RECITAL = ['po7_1', 'po7_2', 'po7_3', 'po7_4', 'po7_5', 'po7_6', 'po7_7'];
const TULIP_FROM = 'po7_tulip';

// the guests who came this week, by party, as the credits name them (set while day 7 runs; null before)
let festaParty = null;

/** The guests who came this week, by party ("Joel and Ollie"), for the credits; null if day 7 never ran. */
export function festaNames() {
  return festaParty;
}

const lead = (id) => GUESTS[id]?.with || id;
const isFesta = (g) => g.beats.fired.has('festa');
// a few faint fireworks over the festa once it is dark (playtest 6 round 2, G4): one at a time, a rise then a small burst
const FIREWORK_EVERY_S = 3.4;
const FIREWORK_RISE_S = 0.5;
const FIREWORK_LIFE_S = 1.7;
const FIREWORK_COLOURS = ['#ffd27a', '#ff9ec4', '#9ee6ff', '#c8f59e'];

/** The person a target is, for the invites and recalls: a guest, or Tom by his basket. */
function guestOf(t) {
  if (t?.type === 'person' && GUESTS[t.id]) return t.id;
  if (t?.type === 'obj' && t.id === 'tomBasket') return 'tom';
  return null;
}

/** A party's names: "Joel and Ollie", "Liiv, brambuska and Charmie". */
function partyName(g, id, ids) {
  const names = ids.filter(x => lead(x) === id).map(x => g.m.people.get(x)?.name || x);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

/**
 * The invites (job j38): the list is the guests present (data/guests.js: arrived this week, placed or on the bench), taken
 * once as the day starts; Space on a guest (or on one who came with them) asks the whole party, the last one closes the job.
 */
function invitesFeature() {
  return {
    id: 'invites',
    _g: null,
    _list: null,
    asked: new Set(),

    /** The guests present as the day started (read by the notebook, the festa and the class checks). */
    get list() {
      this._ensure(this._g);
      return this._list;
    },

    init(g) {
      this._g = g;
    },

    _ensure(g) {
      if (this._list || !g?.guests) return;
      this._list = g.guests.present();
      festaParty = [...new Set(this._list.map(lead))].map(id => partyName(g, id, this._list));
    },

    _job(g) {
      return g.jobs.get('j38');
    },

    /** The invite step's note: who is still to ask. */
    _note(g) {
      const left = [...new Set(this.list.filter(id => !this.asked.has(id)).map(lead))].map(id => partyName(g, id, this.list));
      return left.length ? `Still to ask: ${left.join(', ')}. Space on each.` : 'Everyone is invited.';
    },

    onSpace(g, t) {
      this._ensure(g);
      const id = guestOf(t);
      const job = this._job(g);
      if (!id || !this.list?.includes(id) || job?.state !== 'open') return false;
      const s = g.m.stefy;
      if (s.busy || s.pose) return false;
      // asked already: Space on them is their own chat again (P3-full-17: the same "Invited" line on every re-talk)
      if (this.asked.has(id)) return false;
      const who = lead(id);
      for (const x of this.list) if (lead(x) === who) this.asked.add(x);
      // one bubble an invite: their yes says she asked; hers only where no one can answer (Tom asleep in his basket)
      const p = g.m.people.get(who);
      if (p?.visible && g.lines.get('inv7_' + who)) g.say('inv7_' + who, 'reply', who);
      else g.say(g.guests?.onBench(id) ? 'inv7_bench' : 'inv7_ask', 'reply', 'S');
      g.ev('invite', who);
      if (this.list.every(x => this.asked.has(x))) g.jobs.completeStep(job, job.steps[0]);
      else g.save?.('step');
      return true;
    },

    keybar(g, t) {
      this._ensure(g);
      const id = guestOf(t);
      if (!id || !this.list?.includes(id) || this.asked.has(id) || this._job(g)?.state !== 'open' || g.m.stefy.carrying) return null;
      return [{ key: 'Space', text: 'invite to the festa', short: 'invite' }];
    },

    /** A guest still to invite is invited by Space, never led off by it (playtest 5, 7.2: Liiv followed her instead). */
    leadBlocked(g, id) {
      this._ensure(g);
      return this._job(g)?.state === 'open' && !!this.list?.includes(id) && !this.asked.has(id);
    },

    update(g) {
      this._ensure(g);
      const job = this._job(g);
      if (!this._list || job?.state !== 'open') return;
      job.steps[0].note = this._note(g);
      // a week no guest came to (no one to ask): nothing to invite
      if (!this._list.length) g.jobs.completeStep(job, job.steps[0]);
    },

    save() {
      return { list: this.list, asked: [...this.asked] };
    },

    load(g, d) {
      if (!d) return;
      if (Array.isArray(d.list)) {
        this._list = d.list;
        festaParty = [...new Set(this._list.map(lead))].map(id => partyName(g, id, this._list));
      }
      this.asked = new Set(d.asked || []);
    },
  };
}

/**
 * The festa (beat `festa`, once the three asks are done in any order): the lights go on, the invited walk to the table
 * (seen), and her first Space on each is their recall of the week (outline-d7-ending.md). `started` from that frame.
 */
function festaFeature() {
  return {
    id: 'festa',
    started: false,
    recalled: new Set(),

    _start(g) {
      const m = g.m;
      this.started = true;
      m.built.add('festaOn');
      m.built.add('signLit');
      const inv = g.features.find(f => f.id === 'invites');
      const table = m.objects.get('festaTable');
      // the seats first, then each guest (the nearest to the table first) takes the free seat nearest to them, so no one
      // walks through the ones already seated (P3-full M11: the festa crowd)
      const who = (inv?.list || []).map(id => m.people.get(id)).filter(p => p?.visible && p.id !== 'tom');
      const seats = [];
      for (let i = 0; i < who.length && table; i++) {
        const seat = this._seat(m, table, seats);
        if (seat) seats.push(seat);
      }
      const tc = table && { x: table.x + table.w / 2, y: table.y + table.h / 2 };
      // who arrives first (the shortest walk, not the straight line: a guest round the stage walks far) sits first, at the
      // seat they reach soonest round the seats already given (and whoever else stands there), the deeper the better; so a
      // later guest's seat is never behind a seated one and nobody walks through them (p5 gate: Ollie's way round put his
      // seat behind Ricky's, Ju's behind Charmie's)
      const others = [...m.people.values()].filter(p => p.visible && !who.includes(p));
      const depth = (s) => Math.hypot(s.x - tc.x, s.y - tc.y);
      const walkLen = (mask, p, to) => {
        const path = findPath(mask, p, to);
        if (!path) return Infinity;
        let d = 0;
        let at = p;
        for (const wp of path) {
          d += Math.hypot(wp.x - at.x, wp.y - at.y);
          at = wp;
        }
        return d;
      };
      const order = tc && seats.length ? who.map(p => [p, walkLen(m.mask, p, seats[0])]).sort((a, b) => a[1] - b[1]).map(([p]) => p) : [];
      const given = [];
      for (const p of order) {
        if (!seats.length) break;
        const mask = maskAround(m, [...others, ...given], p, 0);
        let i = 0;
        let best = Infinity;
        seats.forEach((s, k) => {
          const score = walkLen(mask, p, s) + depth(s);
          if (score < best) {
            best = score;
            i = k;
          }
        });
        const [seat] = seats.splice(i, 1);
        given.push(seat);
        // at the table each takes their own seat (who came with someone no longer stands at their side: an overlap there)
        p.follows = null;
        p.goal = { x: seat.x, y: seat.y };
        p.next = null;
      }
      rebuildMask(m);
      g.sfx?.('bell');
      g.ev('festa', 'start');
      g.save?.('festa');
    },

    _seat(m, table, taken) {
      const cx = table.x + table.w / 2;
      const cy = table.y + table.h / 2;
      const spots = SEAT_ROWS.flatMap(dy => SEAT_COLS.map(dx => ({ x: table.x + dx, y: table.y + dy })))
        .sort((p, q) => Math.hypot(p.x - cx, p.y - cy) - Math.hypot(q.x - cx, q.y - cy));
      for (const sp of spots) {
        const at = nearestWalkable(m.mask, sp.x, sp.y, 8);
        // a seat is a park spot (P3-full M11: guests stood in the table and boxed her in): off the things and the lanes,
        // and a body apart from the seats taken
        if (at && parkFree(m, at.x, at.y) && !taken.some(q => Math.hypot(q.x - at.x, q.y - at.y) < SEAT_GAP)) return at;
      }
      for (const sp of spots) {
        const at = nearestWalkable(m.mask, sp.x, sp.y, 8);
        if (at && !taken.some(q => Math.hypot(q.x - at.x, q.y - at.y) < SEAT_GAP)) return at;
      }
      return null;
    },

    /** Her first Space on a guest at the festa: their recall (by where she placed them, for those with variants). */
    onSpace(g, t) {
      const id = guestOf(t);
      if (!this.started || !id || this.recalled.has(id)) return false;
      const s = g.m.stefy;
      if (s.busy || s.pose || s.carrying) return false;
      const lid = this.recallOf(g, id);
      if (!g.lines.get(lid)) return false;
      this.recalled.add(id);
      const p = g.m.people.get(id);
      // a needed line still being read (the festa's exchange) is not cut by a recall: it waits its turn
      const b = g.bub;
      const reading = (b.current?.needed && b.t - b.current.start < b.current.min) || b.queue.some(q => q.needed);
      if (reading) b.sayAfter(lid, 'reply', p?.visible ? id : 'S');
      else g.say(lid, 'reply', p?.visible ? id : 'S');
      g.ev('recall', id);
      return true;
    },

    /** A guest's recall line: their variant for where they stayed (the rocks, the wifi pitch, the bench), else the main one. */
    recallOf(g, id) {
      const row = GUEST_RECALLS.find(r => r[0] === id);
      const alt = row?.[2] || {};
      const gs = g.guests;
      const placed = gs?.placed?.[id];
      if (alt.bench && gs?.onBench(id)) return `fr7_${id}_bench`;
      if (alt.rocks && placed === GUESTS[id]?.spot) return `fr7_${id}_rocks`;
      if (alt.fits && placed === GUESTS[id]?.spot) return `fr7_${id}_fits`;
      return 'fr7_' + id;
    },

    update(g) {
      if (!this.started && isFesta(g)) this._start(g);
    },

    save() {
      return { recalled: [...this.recalled] };
    },

    load(g, d) {
      this.recalled = new Set(d?.recalled || []);
      this.started = isFesta(g);
    },
  };
}

function day7Feature() {
  return {
    id: 'day7',
    vanGone: false,
    vanY: null,

    init(g) {
      const m = g.m;
      for (const id of SHOW) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      parkWeek(g);
      benchByStage(m);
      rebuildMask(m);
      // day 6's loose stage planks are this day's woodpile planks
      const old = m.objects.get('stagePlanks');
      if (old) old.visible = false;
      this._sync(g);
    },

    _stepDone(g, job, i) {
      const j = g.jobs.get(job);
      return !!j && (j.state === 'done' || !!j.steps[i]?.done);
    },

    _cook(g) {
      return g.features.find(f => f.id === 'recipe7');
    },

    /** The day's things shown by its state (not saved: they follow the jobs and the recipe). */
    _sync(g) {
      const m = g.m;
      const want = {
        plankA: !this._stepDone(g, 'j36', 0),
        plankB: !this._stepDone(g, 'j36', 1),
        // the coil waits in reception from the morning (playtest 5, 7.7: it appeared from nowhere once the deck was down)
        festaLights: !this._stepDone(g, 'j36', 2),
        newCrate: !this._stepDone(g, 'j37', 0),
        van: !this.vanGone,
        festaPot: this._stepDone(g, 'j37', 1) && !this._stepDone(g, 'j37', 2),
      };
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v || o.heldBy) continue;
        o.visible = v;
        // a thing shown or hidden by the day's state says so in the event log (the persistence check reads its cause)
        g.ev(v ? 'show' : 'hide', id);
        changed = true;
      }
      // Liiv's tent from day 4 stays on her pitch all week (playtest 4, 5.3)
      if (keepStormTents(g)) changed = true;
      if (changed) rebuildMask(m);
      // the festa's lights: the stage's bulbs, the lit sign, the table's candle
      const L = [];
      if (m.built.has('festaOn') && (g.time === 'dusk' || g.time === 'night')) {
        const st = m.objects.get('stage');
        if (st) L.push([Math.round(st.x + st.w / 2), Math.round(st.y + 4), 44, [255, 200, 130], 0.55]);
        const sign = m.objects.get('sign');
        if (sign) L.push([Math.round(sign.x + sign.w / 2), Math.round(sign.y + 4), 46, [255, 214, 140], 0.6]);
        const tb = m.objects.get('festaTable');
        if (tb?.visible) L.push([Math.round(tb.x + tb.w / 2), Math.round(tb.y + 6), 28, [255, 190, 110], 0.45]);
      }
      if (JSON.stringify(L) !== JSON.stringify(g.extraLights || [])) g.extraLights = L;
    },

    /** The van drives off up the road once its crate is out of it, and is gone past the map's top edge. */
    _drive(g, dt) {
      const van = g.m.objects.get('van');
      if (this.vanGone || !van) return;
      const out = this._stepDone(g, 'j37', 0) || g.m.mikkel.held === 'newCrate' || g.m.mikkel.carrying === 'newCrate';
      if (!out) return;
      if (this.vanY === null) this.vanY = van.y;
      van.y = Math.round((van.y - VAN_SPEED * dt) * 100) / 100;
      if (this.vanY - van.y < VAN_GONE_PX) return;
      this.vanGone = true;
      van.visible = false;
      van.y = this.vanY;
      g.ev('show', 'van');
    },

    /** The recipe's last step: the cooking step is done, the pot stands on the stove for him (seen: logged). */
    cooked(g) {
      const j = g.jobs.get('j37');
      if (j && !j.steps[1].done) g.jobs.completeStep(j, j.steps[1]);
      g.ev('show', 'festaPot');
      this._sync(g);
      g.say('j37_pot', 'reply', 'M');
    },

    onSpace(g, t) {
      // the stove before the new crate is in: no rice yet
      const j = g.jobs.get('j37');
      if (t?.type === 'obj' && t.id === 'stove' && j?.state === 'open' && !j.steps[0].done && !g.m.stefy.carrying) {
        g.say('w7_crate_first', 'reply', 'S');
        g.ev('refusal', 'j37');
        return true;
      }
      return false;
    },

    onE(g, t) {
      // him at her stove: she said it this morning
      const j = g.jobs.get('j37');
      if (t?.type === 'obj' && t.id === 'stove' && j?.state === 'open' && j.steps[0].done && !j.steps[1].done && !g.m.mikkel.held) {
        g.say('w7_stove_m', 'reply', 'M');
        g.ev('refusal', 'j37');
        return true;
      }
      return false;
    },

    onStepDone(g, job, step) {
      if (job.id === 'j36' && step === job.steps[0]) g.say('j36_p', 'reply', 'M');
      if (job.id === 'j36' && step === job.steps[1]) g.say('j36_p2', 'reply', 'M');
      if (job.id === 'j37' && step === job.steps[0]) g.say('j37_crate', 'reply', 'M');
      this._sync(g);
    },

    onJobDone(g) {
      this._sync(g);
    },

    update(g, dt) {
      this._drive(g, dt);
      // Tom sleeps in his basket by the bins (day 6), where she invites him: Space on it is his invite, never a carry (playtest 5, 7.5)
      const basket = g.m.objects.get('tomBasket');
      if (basket) basket.carry = false;
      if (basket && !basket.visible && g.guests?.present().includes('tom')) {
        basket.visible = true;
        g.ev('show', 'tomBasket');
        rebuildMask(g.m);
      }
      // ...and sleeps in it all day: curled in its hollow, not standing in it (playtest 6, F6)
      const tom = g.m.people.get('tom');
      const seat = basket?.visible && basketSeat(g);
      if (seat && tom?.visible && tom.pose !== 'nap' && !tom.goal && Math.hypot(tom.x - seat.x, tom.y - seat.y) < 12) curlInBasket(g, tom);
      this._sync(g);
      // the cooking step's note follows the recipe (the notebook and R say the step now current)
      const j = g.jobs.get('j37');
      const cook = this._cook(g);
      const text = cook?.stepText(g);
      if (j?.state === 'open' && text) j.steps[1].note = `The stove by the bar: ${text}.`;
    },

    save() {
      return { vanGone: this.vanGone };
    },

    load(g, d) {
      this.vanGone = !!d?.vanGone;
      this._sync(g);
    },

    /** The festa's fireworks over the stage after dark: faint dots, one firework every FIREWORK_EVERY_S. */
    renderOver(ctx, g, tx, ty) {
      if (!g.m.built.has('festaOn') || (g.time !== 'dusk' && g.time !== 'night')) return;
      const st = g.m.objects.get('stage');
      if (!st) return;
      const n = Math.floor(g.t / FIREWORK_EVERY_S);
      const age = g.t - n * FIREWORK_EVERY_S;
      if (age > FIREWORK_LIFE_S) return;
      const h = Math.imul(n + 1, 2654435761) >>> 0;
      const x = st.x + st.w / 2 + (h % 81) - 40;
      const top = st.y - 26 - ((h >>> 8) % 22);
      const colour = FIREWORK_COLOURS[(h >>> 16) % FIREWORK_COLOURS.length];
      ctx.save();
      ctx.fillStyle = colour;
      if (age < FIREWORK_RISE_S) {
        ctx.globalAlpha = 0.5;
        const y = st.y - (st.y - top) * (age / FIREWORK_RISE_S);
        ctx.fillRect(Math.round(tx(x)), Math.round(ty(y)), 1, 2);
      } else {
        const k = (age - FIREWORK_RISE_S) / (FIREWORK_LIFE_S - FIREWORK_RISE_S);
        const r = 3 + k * 11;
        ctx.globalAlpha = 0.6 * (1 - k);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.fillRect(Math.round(tx(x + Math.cos(a) * r)), Math.round(ty(top + Math.sin(a) * r + k * k * 5)), 1, 1);
        }
      }
      ctx.restore();
    },

    /** The recital on the porch: the jar at seven beside them, the flower she names held up over it; then her tulip in his hand. */
    renderWorld(ctx, g, tx, ty) {
      const ph = g.dusk?.phase;
      if (ph !== 'porch' && ph !== 'card' && ph !== 'end') return;
      const porch = g.m.objects.get(g.porchId);
      if (!porch) return;
      const id = ph === 'porch' ? g.day.porch[g.dusk.porchIx] : null;
      const jar = canvasOf('jar', () => makeJar(7));
      const jx = Math.round(tx(porch.x - 20));
      const jy = Math.round(ty(porch.y - 10));
      if (jar) ctx.drawImage(jar, jx, jy);
      const ix = RECITAL.indexOf(id);
      if (ix >= 0) {
        const f = canvasOf('flower' + ix, () => makeHeldFlower(ix));
        const lift = Math.min(1, (g.dusk.t - (g.dusk.boxAt ?? 0)) / 0.4);
        if (f) ctx.drawImage(f, jx + 4, Math.round(jy - 6 - lift * 8));
      }
      const tulipUp = ph !== 'porch' || g.dusk.porchIx >= g.day.porch.indexOf(TULIP_FROM);
      if (tulipUp) {
        const tl = canvasOf('tulip', makeTulip);
        const seat = g.dusk.seat(g, 'M');
        if (tl) ctx.drawImage(tl, Math.round(tx(seat.x + 4)), Math.round(ty(seat.y - 26)));
      }
    },
  };
}

// the recital's sprites as canvases, made once
const SPRITES = new Map();
function canvasOf(key, make) {
  if (!SPRITES.has(key)) SPRITES.set(key, make());
  return spriteCanvas(SPRITES.get(key));
}

/** Day 7's features: the day's things, the invites, the festa and its recalls, her risotto at the stove. */
export function day7Features() {
  const day = day7Feature();
  const cook = recipeFeature({
    id: 'recipe7', recipe: RECIPES.risotto, stove: 'stove',
    ready: (g) => {
      const j = g.jobs.get('j37');
      return j?.state === 'open' && j.steps[0].done && !j.steps[1].done;
    },
    onDone: (g) => day.cooked(g),
  });
  // the pan on the stove until the risotto is in its pot
  const drawPan = cook.worldSorted.bind(cook);
  cook.worldSorted = (ctx, g, tx, ty) => (cook.recipe.done ? [] : drawPan(ctx, g, tx, ty));
  return [day, invitesFeature(), festaFeature(), cook];
}
