/** carry.js - together on E: the lift (E lifts her to a high place) and the carry of a big thing (it never drops) */
import { distToBox, boxOf } from './model.js';
import { placeThing, dropAt, clearHeld } from './orders.js';
import { walkMikkel } from './walk.js';
import { nearestWalkable } from './nav.js';

const CARRY_REACH = 24;

/**
 * o (the days use it; the yard keeps the defaults): { tooHigh, lifted, done } line ids, and onLift(g, thing, place) to do
 * the lift's end (a job step) instead of the yard's; lifts(g, thing) says which carried thing needs the lift (default: any).
 * The carry of a big thing (day 5): { solo, far, go } line ids (go: null says nothing as it starts), onPutDown(g, thing, target) to set it down as a job step
 * (true when it did), putText(g, thing, target) the key bar's words for that spot.
 */
export function carryFeature(o = {}) {
  const L = { tooHigh: 'y_toohigh', lifted: 'y_lifted', done: 'y_nest', solo: 'y_crate_solo', far: 'y_crate_far', go: 'y_crate_go', ...o };
  return {
    id: 'carry',
    lifting: null,
    carrying: false,
    liftDone: false,
    carryDone: false,
    calling: null,
    _tooHigh(g, t) {
      const s = g.m.stefy;
      return s.carrying && t && t.type === 'obj' && g.m.objects.get(t.id).high && (!L.lifts || L.lifts(g, s.carrying));
    },
    _big(g, t) {
      const o = t && t.type === 'obj' && g.m.objects.get(t.id);
      return !!o && !!o.big && o.carry !== false;
    },
    // during the carry Space or E puts it down (on the drop spot: done)
    _putDown(g, t) {
      const s = g.m.stefy;
      const id = s.carrying;
      const thing = g.m.objects.get(id);
      if (L.onPutDown) {
        if (!L.onPutDown(g, id, t)) dropAt(g, id, s.x, s.y + 16);
      } else if (t && t.type === 'zone' && t.id === 'dropZone') {
        placeThing(g, id, t);
        this.carryDone = true;
        g.say('y_crate_done', 'reply', 'S');
        g.ev('yard', 'carry');
      } else dropAt(g, id, s.x, s.y + 16);
      thing.heldBy = null;
      s.carrying = null;
      this.carrying = false;
      g.ev('carry-down', id);
      return true;
    },
    _startCarry(g, id) {
      const m = g.m;
      clearHeld(g);
      m.mikkel.order = null;
      // what is in her hands goes down at her feet (it was lost: the beam took its place with no word)
      if (m.stefy.carrying && m.stefy.carrying !== id) dropAt(g, m.stefy.carrying, m.stefy.x, m.stefy.y + 6);
      m.objects.get(id).heldBy = 'S';
      m.stefy.carrying = id;
      this.carrying = true;
      this.calling = null;
      g.keyHints.use('eCarry');
      if (L.go) g.say(L.go, 'reply', 'M');
      g.ev('carry-start');
    },
    onSpace(g, t) {
      if (this.carrying) return this._putDown(g, t);
      if (this._tooHigh(g, t)) {
        g.say(L.tooHigh, 'reply', 'S');
        return true;
      }
      // her solo try on a big thing: too heavy alone (a joke), and once the hint that E carries it with him
      if (this._big(g, t)) {
        g.say(L.solo, 'reply', 'S');
        g.keyHints.show('eCarry');
        g.ev('carry-solo');
        return true;
      }
      return false;
    },
    onE(g, t) {
      const m = g.m;
      if (this.carrying) return this._putDown(g, t);
      if (this._big(g, t)) {
        if (this.calling) return true;
        if (distToBox(m.mikkel.x, m.mikkel.y, boxOf(m, t)) <= CARRY_REACH) {
          this._startCarry(g, t.id);
          return true;
        }
        // he is far: he comes over first (the lift's 'come' phase), then they carry it together
        clearHeld(g);
        this.calling = { id: t.id };
        m.mikkel.order = { kind: 'carry', together: true, phase: 'come', seq: ++m.mikkel.orderSeq };
        g.say(L.far, 'reply', 'S');
        g.ev('carry-call');
        return true;
      }
      if (!this._tooHigh(g, t) || this.lifting) return false;
      clearHeld(g);
      this.lifting = { phase: 'come', t: 0, place: t };
      m.mikkel.order = { kind: 'lift', together: true, phase: 'come', seq: ++m.mikkel.orderSeq };
      return true;
    },
    drivesMikkel(g, dt) {
      const m = g.m;
      const k = m.mikkel;
      const s = m.stefy;
      if (this.carrying) {
        const crate = m.objects.get(s.carrying);
        if (!crate) {
          this.carrying = false;
          return false;
        }
        const wob = Math.sin(g.t * 5) * 2;
        k.x = s.x - s.fx * 26 + wob;
        k.y = s.y - s.fy * 26 + Math.cos(g.t * 5);
        // he walks the way they carry it, not facing one way the whole carry (playtest 4, 5.4)
        k.fx = s.fx;
        k.fy = s.fy;
        // his end stays on walkable ground: behind her, else at her side, else nearer (audit d7: he stood inside the
        // festa table on the cake carry)
        if (!m.mask.fits(k.x, k.y)) {
          const alt = [[-s.fy * 26, s.fx * 26], [s.fy * 26, -s.fx * 26], [-s.fx * 14, -s.fy * 14]]
            .map(([dx, dy]) => ({ x: s.x + dx, y: s.y + dy })).find(p => m.mask.fits(p.x, p.y)) || nearestWalkable(m.mask, k.x, k.y, 24);
          if (alt) {
            k.x = alt.x;
            k.y = alt.y;
          }
        }
        crate.x = (s.x + k.x) / 2 - crate.w / 2;
        crate.y = (s.y + k.y) / 2 - crate.h;
        return true;
      }
      if (this.calling) {
        // Q (stop him) ends the call
        if (k.order?.kind !== 'carry') {
          this.calling = null;
          return false;
        }
        if (walkMikkel(g, { x: s.x - 6, y: s.y + 2 }, dt) !== 'moving') {
          const crate = m.objects.get(this.calling.id);
          if (distToBox(s.x, s.y, boxOf(m, { type: 'obj', id: crate.id })) <= CARRY_REACH + 8) this._startCarry(g, crate.id);
          else {
            this.calling = null;
            k.order = null;
          }
        }
        return true;
      }
      if (!this.lifting) return false;
      const lf = this.lifting;
      if (lf.phase === 'come') {
        if (walkMikkel(g, { x: s.x - 6, y: s.y + 2 }, dt) !== 'moving') {
          lf.phase = 'up';
          lf.t = 1.2;
          s.pose = 'lifted';
          g.say(L.lifted, 'work', 'M');
        }
      } else if (lf.phase === 'up' && (lf.t -= dt) <= 0) {
        const thing = s.carrying;
        s.pose = null;
        this.liftDone = true;
        this.lifting = null;
        k.order = null;
        if (L.onLift) {
          L.onLift(g, thing, lf.place);
          return true;
        }
        placeThing(g, thing, lf.place);
        g.say(L.done, 'reply', 'S');
        g.ev('yard', 'lift');
      }
      return true;
    },
    keybar(g, t) {
      const m = g.m;
      if (this.carrying) {
        const put = L.putText?.(g, m.stefy.carrying, t);
        return [{ key: 'Space/E', text: put || (t?.id === 'dropZone' ? 'put the crate down here' : 'put it down') }];
      }
      if (this._tooHigh(g, t)) return [{ key: 'Space', text: 'put it up (too high)' }, { key: 'E', text: 'Mikkel, lift me up' }];
      if (this._big(g, t)) {
        const near = m.mikkel.present && distToBox(m.mikkel.x, m.mikkel.y, boxOf(m, t)) <= CARRY_REACH;
        const name = m.objects.get(t.id).name.replace(/^the /, '');
        return [{ key: 'Space', text: `lift ${name} (too heavy alone)` },
          { key: 'E', text: this.calling ? 'Mikkel is coming...' : near ? 'carry it with Mikkel' : 'call Mikkel, carry it together' }];
      }
      return null;
    },
  };
}
