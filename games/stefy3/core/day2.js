/** day2.js - day 2's own mechanics: the check-ins on the picture map, the guests walking to their pitches, the gull's nest, the boulder and the A, the bag */
import { openPitchMap } from './checkin.js';
import { gatherFeature } from './gather.js';
import { nearestWalkable, findPath } from './nav.js';
import { standPoint, rebuildMask } from './model.js';
import { walkMikkel } from './walk.js';
import { placeThing } from './orders.js';

const T = 16;
// a follower (Ollie, the Dutch husband) keeps this far behind and beside the guest they came with
const FOLLOW_DX = -20;
const FOLLOW_DY = 2;
const FOLLOW_SLACK = 18;
// walking, they keep this far behind the guest (outside the 16 x 20 body ellipse every way)
const FOLLOW_TRAIL = 26;
const BAG_A = 'letter A';
// after she takes the A, the sledgehammer beside it is no target for this long (and while her line on it is up)
const A_QUIET_S = 3;
// a guest walking to a goal this near their desk spot is walking in to check in (clearOf moves a taken goal up to 32 px)
const DESK_NEAR_PX = 40;

/**
 * A guest whose check-in is open and who stands waiting, or is still walking in to the desk (blind d2-1: Andri held up
 * on her way in while Stefy stood talking to her only said her wish again); not one sent off or on the way to a pitch.
 */
export function isWaiting(g, guest) {
  const ci = g.day.checkins?.[guest];
  const p = g.m.people.get(guest);
  if (!ci || g.jobs.get(ci.job)?.state !== 'open' || !p?.visible || g.checkins[guest]) return false;
  if (!p.goal) return true;
  const desk = g.data.map.SPOTS[guest];
  return !!desk && !p.next && Math.hypot(p.goal.x - desk[0] * T, p.goal.y - desk[1] * T) < DESK_NEAR_PX;
}

/** The key bar on a guest waiting to check in: Space for her, E to send him. */
export function checkinKeys(g, t) {
  if (t?.type !== 'person' || !g.day.checkins?.[t.id] || !isWaiting(g, t.id) || g.m.stefy.carrying) return null;
  const name = g.m.people.get(t.id).name.replace(/^the /, '');
  const items = [{ key: 'Space', text: `check in ${name}`, short: 'check in' }];
  // his check-in is always a mix-up (every check-in's `wrong: M`): the bar says it is a risk (blind D9-full-04)
  if (g.m.mikkel.present && !g.m.mikkel.held) items.push({ key: 'E', text: `let Mikkel check in ${name} (risky)`, short: 'Mikkel (risky)' });
  return items;
}

/** Where a checked-in guest stands at their pitch: the zone's `guest` spot, else just right of it, on open ground. */
export function pitchSpot(g, zoneId) {
  const z = g.m.zones.get(zoneId);
  if (!z) return null;
  const [gx, gy] = z.guest || [z.w + 8, z.h - 2];
  return nearestWalkable(g.m.mask, z.x + gx, z.y + gy, 40) || { x: z.x + gx, y: z.y + z.h };
}

/**
 * The picture map for one guest (the day's `checkins` and `pitches`); her pick is her check-in talk (a step, so his work
 * at the same time counts), then the guest walks to the pitch (`around`: see toPitch). `picked` runs after the pick (the day's sync).
 */
export function openCheckin(g, guest, ci, job, picked, around = false) {
  const m = g.m;
  const p = m.people.get(guest);
  const ask = g.lines.get(ci.ask);
  if (ask) g.bub.log.push({ id: ask.id, who: ask.who, text: ask.text });
  const taken = new Set(Object.values(g.checkins));
  g.ev('checkin-open', guest);
  openPitchMap(g, {
    guest, name: p.name.replace(/^the /, 'The '), ask: ask?.text || '', wish: ci.wish,
    pitches: g.day.pitches.map(x => ({ ...x, taken: taken.has(x.id) })),
    onPick: (pitch, best) => {
      g.checkins[guest] = pitch.id;
      g.keyHints.use('checkin');
      const step = job.steps[0];
      const s = m.stefy;
      s.busy = { kind: 'talk', job: job.id, until: g.t + (step.dur || 1), key: 'step:' + job.id + ':' + g.t.toFixed(2), step, still: true,
        after: () => toPitch(g, guest, around) };
      const undo = g.jobs.flushUndo(job.id);
      if (undo) s.busy.until += g.bub.current?.min || 0;
      g.say(pitch.say, undo ? 'needed' : 'reply', 'S', null, s.busy.key);
      g.say(best ? ci.best : ci.ok, 'needed', guest, null, s.busy.key);
      g.sfx('place');
      g.ev('checkin', guest + '>' + pitch.id + (best ? ' best' : ''));
      if (!best && g.day.day === 2) g.keyHints.show('movePitch');
      picked?.();
    },
  });
}

/**
 * A checked-in guest (and who came with them) walks to their pitch. `around` (day 4): when the pitch lies past her, the
 * first step goes round her on the guest's own side, not straight away from her and then back through her.
 */
export function toPitch(g, guest, around = false) {
  const p = g.m.people.get(guest);
  const at = p && pitchSpot(g, g.checkins[guest]);
  if (!at) return;
  // standing at her side after the talk: a step away from her first, so the way to the pitch never cuts through her
  const s = g.m.stefy;
  const d = Math.hypot(p.x - s.x, p.y - s.y);
  if (around && d < 40) {
    // the step round her whose way on (her walk to it, then its planned path to the pitch) keeps furthest from her body
    const segDist = (a, b) => {
      const lx = b.x - a.x;
      const ly = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((s.x - a.x) * lx + (s.y - a.y) * ly) / ((lx * lx + ly * ly) || 1)));
      return Math.hypot(a.x + lx * t - s.x, (a.y + ly * t - s.y) * 16 / 20);
    };
    let best = null;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const off = nearestWalkable(g.m.mask, s.x + Math.cos(ang) * 36, s.y + Math.sin(ang) * 30, 12);
      if (!off) continue;
      const way = [p, off, ...(findPath(g.m.mask, off, at) || [at])];
      let clear = Infinity;
      for (let k = 1; k < way.length; k++) clear = Math.min(clear, segDist(way[k - 1], way[k]));
      if (!best || clear > best.clear) best = { off, clear };
    }
    if (best) {
      p.goal = { x: best.off.x, y: best.off.y };
      p.next = { x: at.x, y: at.y };
      return;
    }
  }
  if (d < 40) {
    const k = 40 / (d || 1);
    const off = nearestWalkable(g.m.mask, s.x + (p.x - s.x) * k + (d ? 0 : 20), s.y + (p.y - s.y) * k + 6, 16);
    if (off) {
      p.goal = { x: off.x, y: off.y };
      p.next = { x: at.x, y: at.y };
      return;
    }
  }
  p.goal = { x: at.x, y: at.y };
}

/** Who came with a guest (`follows`) walks with them: one behind the other walking, on their own side standing. */
export function walkWithGuests(g) {
  const m = g.m;
  for (const p of m.people.values()) {
    if (p.next && !p.goal) {
      p.goal = p.next;
      p.next = null;
    }
    if (!p.follows) continue;
    const l = m.people.get(p.follows);
    if (!l?.visible) continue;
    p.visible = true;
    // walking: one behind the other (the ways in are a body wide); standing: on their own side of the guest (or
    // the side the data gives), so they never walk through them to get there
    if (l.goal) {
      const fl = Math.hypot(l.fx, l.fy) || 1;
      const bx = l.x - (l.fx / fl) * FOLLOW_TRAIL;
      const by = l.y - (l.fy / fl) * FOLLOW_TRAIL;
      if (Math.hypot(bx - p.x, by - p.y) > 4) {
        const at = m.mask.fits(bx, by) ? { x: bx, y: by } : nearestWalkable(m.mask, bx, by, 16);
        if (at) p.goal = { x: at.x, y: at.y };
      }
      continue;
    }
    const side = p.side || (p.x >= l.x ? 1 : -1);
    const tx = (l.goal?.x ?? l.x) + side * Math.abs(FOLLOW_DX);
    const ty = (l.goal?.y ?? l.y) + FOLLOW_DY;
    if (!p.goal && Math.hypot(tx - p.x, ty - p.y) > FOLLOW_SLACK) {
      const at = nearestWalkable(m.mask, tx, ty, 24);
      if (at) p.goal = { x: at.x, y: at.y };
    }
  }
}

function day2Feature() {
  return {
    id: 'day2',
    joelAsked: false,
    bloomsShown: false,
    init(g) {
      g.checkins = {};
      const m = g.m;
      // the day's guests let the walkers pass (core/walk.js), the earlier guests in the day's order first
      Object.entries(g.day.checkins).forEach(([id, ci], i) => {
        for (const p of [m.people.get(id), ci.with && m.people.get(ci.with)]) {
          if (!p) continue;
          p.yields = true;
          p.yieldRank = i;
        }
      });
      // a fresh day 2: its things lie where the day starts them (a save puts them back where they were)
      for (const id of ['sledgehammer', 'parasol', 'penguin', 'hibiscus']) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, bag: { ...(g.bag || {}) }, joelAsked: this.joelAsked, bloomsShown: this.bloomsShown, best: !!g.jobs.socialBest };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      this.joelAsked = !!d.joelAsked;
      this.bloomsShown = !!d.bloomsShown;
      g.jobs.socialBest = !!d.best;
      const m = g.m;
      const SP = g.data.map.SPOTS;
      // the guests where they wait or stay: at their pitch once checked in, else at the desk; Joel at reception while
      // Pingu is missing
      for (const [guest, ci] of Object.entries(g.day.checkins)) {
        const p = m.people.get(guest);
        if (!p?.visible) continue;
        const at = g.checkins[guest] ? pitchSpot(g, g.checkins[guest]) : { x: SP[guest][0] * T, y: SP[guest][1] * T };
        if (guest === 'joel' && this.joelAsked && !m.done.has('j10')) Object.assign(at, { x: SP.joelAsk[0] * T, y: SP.joelAsk[1] * T });
        p.x = at.x;
        p.y = at.y;
        p.goal = null;
        const f = ci.with && m.people.get(ci.with);
        if (f?.visible) {
          f.x = at.x + FOLLOW_DX;
          f.y = at.y + FOLLOW_DY;
          f.goal = null;
        }
      }
      this._sync(g);
    },

    /** The day's places shown by its state (not saved: they follow the jobs and check-ins). */
    _sync(g) {
      const m = g.m;
      const j8 = g.jobs.get('j8');
      const broken = !!j8?.steps[0].done;
      const j11 = g.jobs.get('j11');
      const want = {
        wordboard: true, gullNest: true, lowerPine: true, boulder: !broken, cairn: broken, letterA: broken && j8.state !== 'done',
        flowerBox: !!j11 && j11.state !== 'hidden', camper: !!g.checkins.dutchWoman, penguins: m.done.has('j10'), flower: false,
      };
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        changed = true;
      }
      // the Dutch couple's camper parks on their pitch; Joel's penguins sit on his
      const place = (id, zoneId, dx, dy) => {
        const o = m.objects.get(id);
        const z = zoneId && m.zones.get(zoneId);
        if (!o || !z) return;
        const x = Math.round(z.x + z.w / 2 - o.w / 2 + dx);
        const y = Math.round(z.y + z.h - o.h + dy);
        if (o.x !== x || o.y !== y) {
          o.x = x;
          o.y = y;
          changed = true;
        }
      };
      place('camper', g.checkins.dutchWoman, 0, -2);
      place('penguins', g.checkins.joel, 14, 2);
      if (!this.bloomsShown && j11 && j11.state === 'open') {
        this.bloomsShown = true;
        for (const o of m.objects.values()) if (o.gather === 'flower' && o.from === 'day2') o.visible = true;
        changed = true;
      }
      if (changed) rebuildMask(m);
    },

    _waiting(g, guest) {
      return isWaiting(g, guest);
    },

    onSpace(g, t) {
      if (!t) return false;
      const m = g.m;
      if (t.type === 'person' && g.day.checkins[t.id] && this._waiting(g, t.id)) {
        const ci = g.day.checkins[t.id];
        const job = g.jobs.get(ci.job);
        if (g.jobs.isBlocked(job) || m.stefy.busy || m.stefy.pose) return false;
        this._open(g, t.id, ci, job);
        return true;
      }
      if (t.type === 'obj' && t.id === 'flowerBox' && g.jobs.get('j11')?.state === 'open' && (g.bag?.flower || 0) < 5 && !m.stefy.carrying) {
        g.say('ci_need', 'reply', 'S');
        return true;
      }
      // the A in the bag: the sign's line says it goes back up at dusk (blind d2-2: "Another letter gone" with the A found)
      if (t.type === 'obj' && t.id === 'sign' && g.bag?.[BAG_A] && !m.stefy.carrying && g.lines.get('w2_sign_a')) {
        g.say('w2_sign_a', 'reply', 'S');
        return true;
      }
      if (t.type === 'person' && this._movable(g, t.id)) {
        this._move(g, t.id);
        return true;
      }
      return false;
    },

    /**
     * A guest checked in to a pitch that is not their picture, standing at it, while another pitch is free: Space moves
     * them (blind L1-03/04: the fisherman put on the sun pitch by a skipped arrow, no way to undo it, the Dutch couple's
     * sun then taken).
     */
    _movable(g, guest) {
      const m = g.m;
      const ci = g.day.checkins[guest];
      const p = m.people.get(guest);
      const at = ci && g.checkins[guest] && g.day.pitches.find(x => x.id === g.checkins[guest]);
      if (!at || at.pic === ci.wish || !p?.visible || p.goal || p.next || m.stefy.busy || m.stefy.pose || m.stefy.carrying) return false;
      const taken = new Set(Object.values(g.checkins));
      return g.day.pitches.some(x => !taken.has(x.id));
    },

    /** The picture map again for a checked-in guest: a free pitch moves them there, with her line and theirs. */
    _move(g, guest) {
      const m = g.m;
      const ci = g.day.checkins[guest];
      const p = m.people.get(guest);
      const ask = g.lines.get(ci.ask);
      const taken = new Set(Object.values(g.checkins));
      g.ev('move-open', guest);
      openPitchMap(g, {
        guest, name: p.name.replace(/^the /, 'The '), ask: ask?.text || '', wish: ci.wish,
        pitches: g.day.pitches.map(x => ({ ...x, taken: taken.has(x.id) })),
        onPick: (pitch, best) => {
          g.checkins[guest] = pitch.id;
          g.keyHints.use('movePitch');
          g.say(pitch.say, 'reply', 'S');
          g.say(best ? ci.best : ci.ok, 'needed', guest);
          g.sfx('place');
          g.ev('move', guest + '>' + pitch.id + (best ? ' best' : ''));
          // Joel waiting at reception for Pingu stays there; he goes to the new pitch with Pingu (onJobDone)
          if (!(guest === 'joel' && this.joelAsked && !m.done.has('j10'))) toPitch(g, guest);
          this._sync(g);
        },
      });
    },

    /**
     * Her outline skips the sledgehammer while the A lies by it and just after she took it (blind d2-2: "Space: lift (too
     * heavy)" came up as the A went into the bag and read as part of picking it up).
     */
    limit(g, ref) {
      if (ref.type !== 'obj' || ref.id !== 'sledgehammer' || (!g.m.done.has('j8') && !g.m.objects.get('letterA')?.visible)) return true;
      return g.m.done.has('j8') ? g.t - (g.aTakenAt ?? -99) > A_QUIET_S && g.bub.current?.line?.id !== 'j8_pick' : false;
    },

    _open(g, guest, ci, job) {
      openCheckin(g, guest, ci, job, () => this._sync(g));
    },

    _toPitch(g, guest) {
      toPitch(g, guest);
    },

    onE(g, t) {
      const m = g.m;
      const k = m.mikkel;
      // him at the gull's nest: the gull drops Pingu in the sea (her job: birds are hers)
      if (t?.type === 'obj' && t.id === 'penguin' && !k.held && g.jobs.get('j10')?.state === 'open' && !m.objects.get('penguin').heldBy &&
        !g.jobs.isBlocked(g.jobs.get('j10'))) {
        g.there();
        k.orderSeq++;
        k.order = { kind: 'scare', phase: 'toNest', t: 0, seq: k.orderSeq, place: t };
        k.path = null;
        g.ev('youDo', 'penguin');
        return true;
      }
      return false;
    },

    drivesMikkel(g, dt) {
      const k = g.m.mikkel;
      const o = k.order;
      if (!o || o.kind !== 'scare') return false;
      const goal = standPoint(g.m, { type: 'obj', id: 'penguin' });
      if (!goal || walkMikkel(g, goal, dt) !== 'moving') {
        k.order = null;
        g.say('w2_scare', 'work', 'M');
        g.jobs.trigger('penguinSea');
      }
      return true;
    },

    onDisaster(g, d) {
      // the parasol given to the fisherman: it stands by him (he keeps it) until Q
      if (d.id === 'parasolFisher') {
        const o = g.m.objects.get('parasol');
        const k = g.m.mikkel;
        d.inverse.push({ kind: 'thing', id: 'parasol', x: Math.round(k.x - o.w / 2), y: Math.round(k.y - o.h), heldBy: null, visible: true });
        placeThing(g, 'parasol', { type: 'person', id: 'fisherman' });
      }
    },

    onUndo(g, d) {
      if (d.id === 'parasolFisher') g.m.objects.get('parasol').placed = null;
      if (d.id === 'penguinSea') g.m.objects.get('penguin').placed = null;
      // a guest fetched back (Q): who came with them is back beside them too
      for (const p of g.m.people.values()) {
        const l = p.follows && g.m.people.get(p.follows);
        if (!l || !d.inverse.some(i => i.kind === 'guest' && i.id === l.id)) continue;
        const at = nearestWalkable(g.m.mask, l.x + FOLLOW_DX, l.y + FOLLOW_DY, 24);
        if (!at) continue;
        p.x = at.x;
        p.y = at.y;
        p.goal = null;
        p.path = null;
      }
    },

    onStepDone(g, job, step) {
      if (job.id === 'j8' && step === job.steps[0]) this._sync(g);
    },

    onJobDone(g, job) {
      const m = g.m;
      g.bag ||= {};
      if (job.id === 'j8') {
        g.bag[BAG_A] = 1;
        g.aTakenAt = g.t;
      }
      if (job.id === 'j10') {
        const o = m.objects.get('penguin');
        o.visible = false;
        o.placed = null;
        // home with Pingu: Joel (and Ollie) back to their pitch
        if (g.checkins.joel) this._toPitch(g, 'joel');
      }
      if (job.id === 'j11') g.bag.flower = Math.max(0, (g.bag.flower || 0) - 5);
      this._sync(g);
    },

    update(g) {
      const m = g.m;
      this._sync(g);
      // the twist: Joel comes to reception to say the seagull took Pingu
      if (!this.joelAsked && g.beats.fired.has('twist') && !m.done.has('j10')) {
        this.joelAsked = true;
        const SP = g.data.map.SPOTS;
        const j = m.people.get('joel');
        if (j?.visible) j.goal = { x: SP.joelAsk[0] * T, y: SP.joelAsk[1] * T };
      }
      // who came with a guest walks with them
      walkWithGuests(g);
      // the check-in key hint stands over the next guest waiting at the desk
      const h = g.keyHints.active.get('checkin');
      const next = Object.keys(g.day.checkins).find(id => this._waiting(g, id));
      // only while a guest waits at the desk: a chip over one still walking in floated over empty sand (blind D9-full-03)
      if (h) h.on = next || null;
      // "E: send him · Space: you work" goes with the guest waiting for her (hidden once she walks off)
      const both = g.keyHints.active.get('both');
      if (both) both.near = next || null;
    },

    keybar(g, t) {
      const ci = checkinKeys(g, t);
      if (ci) return ci;
      if (t?.type === 'person' && this._movable(g, t.id)) {
        const name = g.m.people.get(t.id).name.replace(/^the /, '');
        return [{ key: 'Space', text: `move ${name} to another pitch`, short: 'move pitch' }];
      }
      return null;
    },

    renderWorld(ctx, g, tx, ty) {
      // the A glints where the boulder lay
      const a = g.m.objects.get('letterA');
      if (!a?.visible || Math.floor(g.t * 3) % 3) return;
      ctx.fillStyle = '#ffffff';
      const x = tx(a.x + a.w - 2);
      const y = ty(a.y + 1);
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillRect(x - 1, y, 3, 1);
    },
  };
}

/** Day 2's features: the hedge's flowers into the bag, then the day's own mechanics. */
export function day2Features() {
  return [gatherFeature({ yard: false, pick: 'w2_flower' }), day2Feature()];
}
