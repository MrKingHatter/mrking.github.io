/** carry.js - together, no new key: the lift (she carries a thing to a place too high: E lifts her) and the carry
 * (Space on a big thing with him within 24 px: she steers, his end wobbles on a sine, it never drops) */
import { distToBox, boxOf } from './model.js';
import { placeThing, dropAt, clearHeld } from './orders.js';
import { walkMikkel } from './walk.js';

const CARRY_REACH = 24;

export function carryFeature() {
  return {
    id: 'carry',
    lifting: null,
    carrying: false,
    liftDone: false,
    carryDone: false,
    _tooHigh(g, t) {
      const s = g.m.stefy;
      return s.carrying && t && t.type === 'obj' && g.m.objects.get(t.id).high;
    },
    onSpace(g, t) {
      const m = g.m;
      const s = m.stefy;
      if (this.carrying) {
        const crate = m.objects.get('crate');
        if (t && t.type === 'zone' && t.id === 'dropZone') {
          placeThing(g, 'crate', t);
          this.carryDone = true;
          g.say('y_crate_done', 'reply', 'S');
          g.ev('yard', 'carry');
        } else dropAt(g, 'crate', s.x, s.y + 16);
        crate.heldBy = null;
        s.carrying = null;
        this.carrying = false;
        return true;
      }
      if (this._tooHigh(g, t)) {
        g.say('y_toohigh', 'reply', 'S');
        return true;
      }
      if (t && t.type === 'obj' && m.objects.get(t.id).big) {
        const b = boxOf(m, t);
        if (!m.mikkel.present || distToBox(m.mikkel.x, m.mikkel.y, b) > CARRY_REACH) {
          g.say('y_crate_far', 'reply', 'S');
          return true;
        }
        clearHeld(g);
        if (m.mikkel.order) m.mikkel.order = null;
        const crate = m.objects.get(t.id);
        crate.heldBy = 'S';
        s.carrying = t.id;
        this.carrying = true;
        g.say('y_crate_go', 'reply', 'M');
        g.ev('carry-start');
        return true;
      }
      return false;
    },
    onE(g, t) {
      if (!this._tooHigh(g, t) || this.lifting) return false;
      clearHeld(g);
      this.lifting = { phase: 'come', t: 0, place: t };
      g.m.mikkel.order = { kind: 'lift', together: true, phase: 'come', seq: ++g.m.mikkel.orderSeq };
      return true;
    },
    drivesMikkel(g, dt) {
      const m = g.m;
      const k = m.mikkel;
      const s = m.stefy;
      if (this.carrying) {
        const crate = m.objects.get('crate');
        const wob = Math.sin(g.t * 5) * 2;
        k.x = s.x - s.fx * 26 + wob;
        k.y = s.y - s.fy * 26 + Math.cos(g.t * 5);
        crate.x = (s.x + k.x) / 2 - crate.w / 2;
        crate.y = (s.y + k.y) / 2 - crate.h;
        return true;
      }
      if (!this.lifting) return false;
      const L = this.lifting;
      if (L.phase === 'come') {
        if (walkMikkel(g, { x: s.x - 6, y: s.y + 2 }, dt) !== 'moving') {
          L.phase = 'up';
          L.t = 1.2;
          s.pose = 'lifted';
          g.say('y_lifted', 'work', 'M');
        }
      } else if (L.phase === 'up' && (L.t -= dt) <= 0) {
        const thing = s.carrying;
        s.pose = null;
        placeThing(g, thing, L.place);
        this.liftDone = true;
        this.lifting = null;
        k.order = null;
        g.say('y_nest', 'reply', 'S');
        g.ev('yard', 'lift');
      }
      return true;
    },
    keybar(g, t) {
      const m = g.m;
      if (this.carrying) return [{ key: 'Space', text: t?.id === 'dropZone' ? 'put the crate down here' : 'put it down' }];
      if (this._tooHigh(g, t)) return [{ key: 'Space', text: 'try (too high)' }, { key: 'E', text: 'lift me up' }];
      if (t && t.type === 'obj' && m.objects.get(t.id).big) {
        const near = m.mikkel.present && distToBox(m.mikkel.x, m.mikkel.y, boxOf(m, t)) <= CARRY_REACH;
        return [{ key: 'Space', text: near ? 'carry it together' : 'carry (Mikkel too far)' }, { key: 'E', text: 'Mikkel, this!' }];
      }
      return null;
    },
  };
}
