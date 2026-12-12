/** day2.js - day 2's own mechanics: the check-ins on the picture map, the guests walking to their pitches, the gull's nest, the boulder and the A, the bag */
import { openPitchMap, isWaiting, checkinKeys, pitchSpot, openCheckin, toPitch, walkWithGuests } from './checkin.js';
import { gatherFeature } from './gather.js';
import { standPoint, rebuildMask } from './model.js';
import { walkMikkel } from './walk.js';

const T = 16;
const BAG_A = 'letter A';
// after she takes the A, the sledgehammer beside it is no target for this long (and while her line on it is up)
const A_QUIET_S = 3;

function day2Feature() {
  return {
    id: 'day2',
    joelAsked: false,
    bloomsShown: false,
    init(g) {
      g.checkins = {};
      const m = g.m;
      // a fresh day 2: its things lie where the day starts them (a save puts them back where they were)
      for (const id of ['sledgehammer', 'parasol', 'penguin', 'hibiscus']) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, bag: { ...(g.bag || {}) }, joelAsked: this.joelAsked, bloomsShown: this.bloomsShown };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      g.bag = { ...(g.bag || {}), ...(d.bag || {}) };
      this.joelAsked = !!d.joelAsked;
      this.bloomsShown = !!d.bloomsShown;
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
          f.x = at.x - 20;
          f.y = at.y + 2;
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
        flowerBox: true, camper: !!g.checkins.dutchWoman, penguins: m.done.has('j10'), flower: false,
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
      const cz = m.zones.get(g.checkins.dutchWoman);
      place('camper', g.checkins.dutchWoman, ...(cz?.camper || [0, -2]));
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
        if (m.stefy.busy || m.stefy.pose) return false;
        this._open(g, t.id, ci, job);
        return true;
      }
      if (t.type === 'obj' && t.id === 'flowerBox' && g.jobs.get('j11')?.state === 'open' && (g.bag?.flower || 0) < 5 && !m.stefy.carrying) {
        g.say('ci_need', 'reply', 'S');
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
          g.guests?.place(guest, pitch.id);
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
      if (t?.type === 'obj' && t.id === 'penguin' && !k.held && g.jobs.get('j10')?.state === 'open' && !m.objects.get('penguin').heldBy) {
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
        g.say(g.refusal(), 'work', 'M');
      }
      return true;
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
