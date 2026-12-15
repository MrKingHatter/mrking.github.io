/** day2.js - day 2's own mechanics: the boulder into a cairn (his hammer leans on it), the check-ins, the gull's swoop with Pingu to its nest (one thing with Pingu in it), the beach's closed east edge, the fisherman's rod */
import { openCheckin, isWaiting, checkinKeys, walkWithGuests, pitchSpot } from './checkin.js';
import { rebuildMask, boxOf } from './model.js';
import { placeThing } from './orders.js';

const T = 16;
// the gull swoops once she is this near Joel at his pitch (and he is on screen), and flies Pingu to its nest in this long
const SWOOP_NEAR_PX = 110;
const SWOOP_S = 1.8;

function day2Feature() {
  return {
    id: 'day2',
    swoop: 'none',
    swoopT: 0,
    init(g) {
      g.checkins ||= {};
      const m = g.m;
      for (const id of ['sledgehammer', 'gullNest', 'hibiscus', 'lowerPine']) {
        const o = m.objects.get(id);
        if (o) o.visible = true;
      }
      this._sync(g);
    },

    save(g) {
      return { checkins: { ...g.checkins }, swoop: this.swoop === 'fly' ? 'done' : this.swoop };
    },

    load(g, d) {
      if (!d) return;
      g.checkins = { ...(d.checkins || {}) };
      this.swoop = d.swoop || 'none';
      for (const [guest, pitch] of Object.entries(g.checkins)) {
        const p = g.m.people.get(guest);
        const at = p?.visible && pitchSpot(g, pitch);
        if (!at) continue;
        p.x = at.x;
        p.y = at.y;
        p.goal = null;
      }
      this._sync(g);
    },

    /** Where Pingu sits while the gull has it: in the nest's own box (nest and Pingu are one thing, one hitbox: d2-4). */
    _inNest(g) {
      const j = g.jobs.get('j10');
      const o = g.m.objects.get('penguin');
      return j?.state === 'open' && o && !o.heldBy && !o.placed;
    },

    /** The day's places shown by its state (the jobs and the gull). */
    _sync(g) {
      const m = g.m;
      const broken = m.done.has('j8');
      const want = {
        boulder: !broken, cairn: broken, penguins: m.done.has('j10'), wordboard: false, parasol: false, camper: false,
        // the rent's hibiscus, once she took it, is gone from the sand (playtest 4, 2.7)
        hibiscus: !m.built.has('hibiscusPicked') && !['held', 'paid'].includes(g.rent?.phase),
      };
      for (let i = 1; i <= 5; i++) want['bloom' + i] = false;
      let changed = false;
      for (const [id, v] of Object.entries(want)) {
        const o = m.objects.get(id);
        if (!o || o.visible === v) continue;
        o.visible = v;
        // a thing shown or hidden by the day's state says so in the event log (the persistence check reads its cause)
        g.ev(v ? 'show' : 'hide', id);
        changed = true;
      }
      const pingu = m.objects.get('penguin');
      if (pingu) {
        const shown = this._inNest(g) || !!pingu.heldBy;
        if (pingu.visible !== shown) {
          pingu.visible = shown;
          changed = true;
        }
        const nest = m.objects.get('gullNest');
        if (this._inNest(g) && nest && (pingu.x !== nest.x || pingu.y !== nest.y || pingu.w !== nest.w)) {
          Object.assign(pingu, { x: nest.x, y: nest.y, w: nest.w, h: nest.h });
          changed = true;
        }
      }
      // Pingu sits on Joel and Ollie's tent roof all week
      const pens = m.objects.get('penguins');
      const z = g.checkins.joel && m.zones.get(g.checkins.joel);
      if (pens && z) {
        const x = Math.round(z.x + z.w / 2 - pens.w / 2 + 14);
        const y = Math.round(z.y + z.h - pens.h + 2);
        if (pens.x !== x || pens.y !== y) {
          pens.x = x;
          pens.y = y;
          changed = true;
        }
      }
      if (changed) rebuildMask(m);
    },

    /** While Pingu is in it the nest is no target of its own (Pingu is): one outline, one Space. */
    limit(g, ref) {
      return !(ref.type === 'obj' && ref.id === 'gullNest' && this._inNest(g));
    },

    onSpace(g, t) {
      const s = g.m.stefy;
      // Pingu to Ollie is Pingu to Joel: they share it (Ollie stands at Joel's side and often has the outline)
      const j10 = g.jobs.get('j10');
      if (t?.type === 'person' && t.id === 'ollie' && s.carrying === 'penguin' && j10?.state === 'open') {
        placeThing(g, 'penguin', { type: 'person', id: 'joel' });
        g.jobs.completeStep(j10, j10.steps[0]);
        if (j10.done) g.say(j10.done, 'reply', 'joel');
        g.sfx('place');
        g.ev('step', 'j10');
        return true;
      }
      if (t?.type !== 'person' || !g.day.checkins?.[t.id] || !isWaiting(g, t.id)) return false;
      if (s.busy || s.pose || s.carrying) return false;
      const ci = g.day.checkins[t.id];
      openCheckin(g, t.id, ci, g.jobs.get(ci.job), () => this._sync(g));
      return true;
    },

    /** Him on Pingu in the nest: the gull is hers to face (a refusal, nothing moves). */
    onE(g, t) {
      if (t?.type !== 'obj' || t.id !== 'penguin' || !this._inNest(g)) return false;
      g.say('w2_scare', 'reply', 'M');
      g.ev('refusal', 'j10');
      return true;
    },

    onJobDone(g, job) {
      const m = g.m;
      if (job.id === 'j8') {
        // the bits stack into a cairn on screen; he leans the hammer on it (it stays there until day 5: the ledger)
        const hammer = m.objects.get('sledgehammer');
        const cairn = m.objects.get('cairn');
        if (hammer && cairn) {
          if (hammer.heldBy === 'M') m.mikkel.carrying = null;
          hammer.heldBy = null;
          hammer.visible = true;
          hammer.placed = 'cairn';
          hammer.x = Math.round(cairn.x + cairn.w + 1);
          hammer.y = Math.round(cairn.y + cairn.h - hammer.h);
          g.ev('show', 'cairn');
          g.ev('show', 'boulder');
          g.ev('show', 'shadePine');
          const pine = m.objects.get('shadePine');
          if (pine) pine.visible = true;
        }
      }
      if (job.id === 'j10') {
        const o = m.objects.get('penguin');
        o.visible = false;
        o.placed = null;
        g.ev('show', 'penguins');
      }
      this._sync(g);
    },

    /** Joel at his pitch and her near him, on screen: the gull takes Pingu from him to its nest on the rocks. */
    _swoopNow(g) {
      const m = g.m;
      const j = m.people.get('joel');
      // the gull's nest is on the beach: it waits until the rock is gone, so Pingu never lands where she cannot go yet
      if (!m.done.has('j7a') || !m.done.has('j8') || !j?.visible || j.goal || j.next || g.modal || g.dusk?.phase) return false;
      const s = m.stefy;
      const c = g.cam;
      const onScreen = !c || (j.x >= c.x && j.x <= c.x + c.w && j.y - 20 >= c.y && j.y <= c.y + c.h);
      return onScreen && Math.hypot(s.x - j.x, s.y - j.y) <= SWOOP_NEAR_PX;
    },

    /** H while the day waits for her: Joel and Ollie at their pitch, the gull not yet come (core/hints.js `waiting`). */
    waitHint(g) {
      if (this.swoop !== 'none' || !g.m.done.has('j7a') || g.m.done.has('j10') || g.jobs.openJobs().length) return null;
      return { key: 'wait2_pingu', gist: 'g2_wait', hint: 'h2_wait', ref: { type: 'person', id: 'joel' } };
    },

    update(g, dt) {
      if (this.swoop === 'none' && this._swoopNow(g)) {
        this.swoop = 'fly';
        this.swoopT = 0;
        const j = g.m.people.get('joel');
        this._from = { x: j.x, y: j.y - 18 };
        g.sfx('quack');
        g.ev('gull', 'swoop');
      } else if (this.swoop === 'fly') {
        this.swoopT += dt;
        if (this.swoopT >= SWOOP_S) {
          this.swoop = 'done';
          g.jobs.openJob('j10');
          g.ev('show', 'penguin');
          const conv = 'pingu:' + g.t.toFixed(2);
          g.say('b2_penguin', 'needed', 'joel', null, conv);
          g.say('b2_penguin_s', 'needed', 'S', null, conv);
        }
      } else if (this.swoop === 'done' && !g.m.done.has('j10') && g.jobs.get('j10')?.state === 'hidden') {
        // a reload after the swoop: the job is open again
        g.jobs.openJob('j10');
      }
      walkWithGuests(g);
      this._sync(g);
      const h = g.keyHints.active.get('checkin');
      if (h) h.on = Object.keys(g.day.checkins).find(id => isWaiting(g, id)) || null;
    },

    /** The picture map for a waiting guest (the key sweep opens it this way too). */
    _open(g, guest, ci, job) {
      openCheckin(g, guest, ci, job, () => this._sync(g));
    },

    keybar(g, t) {
      return checkinKeys(g, t);
    },

    renderWorld(ctx, g, tx, ty) {
      const m = g.m;
      // the gull flying Pingu from Joel to its nest
      if (this.swoop === 'fly' && this._from) {
        const nest = boxOf(m, { type: 'obj', id: 'gullNest' });
        const k = Math.min(1, this.swoopT / SWOOP_S);
        const to = nest ? { x: nest.x + nest.w / 2, y: nest.y } : this._from;
        const x = Math.round(tx(this._from.x + (to.x - this._from.x) * k));
        const y = Math.round(ty(this._from.y + (to.y - this._from.y) * k - Math.sin(k * Math.PI) * 24));
        const up = Math.floor(g.t * 10) % 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 5, y - 2, 10, 4);
        ctx.fillRect(x - 3, up ? y - 5 : y + 2, 6, 3);
        ctx.fillStyle = '#e0a040';
        ctx.fillRect(x + 5, y - 1, 2, 2);
        // Pingu in its claws
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(x - 1, y + 2, 4, 5);
        ctx.fillStyle = '#f4f0e8';
        ctx.fillRect(x, y + 3, 2, 3);
      }
    },

    /** The beach's rocks and the fisherman's rod, in the feet order (renderWorld drew them over whoever stood in front). */
    worldSorted(ctx, g, tx, ty) {
      const m = g.m;
      const out = [];
      // the beach's east end: rocks down to the water, so the corner reads as closed (d2-3)
      const rock = (rx, ry, w, h) => {
        const x = Math.round(tx(rx * T));
        const y = Math.round(ty(ry * T));
        ctx.fillStyle = '#7a7470';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#9a948e';
        ctx.fillRect(x + 1, y, w - 2, 2);
        ctx.fillStyle = '#4a4440';
        ctx.fillRect(x, y + h - 1, w, 1);
      };
      for (const [rx, ry, w, h] of [[29.5, 30.4, 10, 8], [29.2, 31.6, 12, 9], [29.6, 33.0, 9, 8], [29.0, 34.2, 13, 10], [29.4, 35.4, 11, 8]]) {
        out.push({ y: ry * T + h, draw: () => rock(rx, ry, w, h) });
      }
      // the fisherman's rod at the rocks, once he fishes there: in his hands, so in his feet order (only at the rocks: playtest 5,
      // 2.1, it was cast at the reception desk while he was still being checked in)
      if (g.checkins.fisherman === 'fisherRocks') {
        const p = m.people.get('fisherman');
        const at = p?.visible && !p.goal && !p.next && pitchSpot(g, 'fisherRocks');
        if (at && Math.hypot(p.x - at.x, p.y - at.y) < 24) {
          // cast to his left, away from his tent, the line down into the sea below the rocks (playtest 6, F5: it fell in his tent)
          out.push({ y: p.y + 0.001, draw: () => {
            const x = Math.round(tx(p.x - 4));
            const y = Math.round(ty(p.y - 14));
            ctx.fillStyle = '#6a4a2a';
            for (let i = 0; i < 12; i++) ctx.fillRect(x - i, y - Math.floor(i / 2), 1, 1);
            ctx.fillStyle = '#d0d0d0';
            ctx.fillRect(x - 12, y - 5, 1, 45);
            ctx.fillStyle = '#e04030';
            ctx.fillRect(x - 13, y + 39, 3, 1);
            ctx.fillStyle = '#f4f0e8';
            ctx.fillRect(x - 12, y + 38, 1, 1);
          } });
        }
      }
      return out;
    },
  };
}

/** Day 2's features, fresh for each camp. */
export function day2Features() {
  return [day2Feature()];
}
