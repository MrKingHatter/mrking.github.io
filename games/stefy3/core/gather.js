/** gather.js - gathering (the 20:41 ask): she picks flowers into the bag; E on the wood pile sends him to haul two */
import { standPoint } from './model.js';
import { walkMikkel } from './walk.js';

/**
 * opt (a day's own gathering; the yard's by default): pick, her line on a pick; yard: false leaves out the yard's box and
 * wood pile; pickFirst: her line on the first pick only.
 */
export function gatherFeature(opt = {}) {
  const yard = opt.yard !== false;
  return {
    id: 'gather',
    boxDone: false,
    init(g) {
      g.bag = yard ? { flower: 0, wood: 0 } : { ...(g.bag || {}), flower: g.bag?.flower || 0 };
    },
    onSpace(g, t) {
      if (!t || t.type !== 'obj') return false;
      const o2 = g.m.objects.get(t.id);
      if (o2.gather) {
        o2.visible = false;
        g.bag[o2.gather] = (g.bag[o2.gather] || 0) + 1;
        if (!opt.pickFirst || g.bag[o2.gather] === 1) g.say(typeof opt.pick === 'function' ? opt.pick(g) : opt.pick || 'y_gather', 'reply', 'S');
        g.sfx('pickup');
        g.ev('gather', o2.gather);
        return true;
      }
      if (!yard) return false;
      const o = o2;
      if (o.id === 'fbox' && !this.boxDone) {
        if (g.bag.flower >= 3) {
          g.bag.flower -= 3;
          this.boxDone = true;
          g.say('y_box_done', 'reply', 'S');
          g.ev('yard', 'gather');
        } else g.say('y_box_need', 'reply', 'S');
        return true;
      }
      return false;
    },
    onE(g, t) {
      const k = g.m.mikkel;
      if (!yard) return false;
      if (k.held || !t || t.type !== 'obj' || t.id !== 'wood') return false;
      k.orderSeq++;
      k.order = { kind: 'haul', phase: 'toWood', t: 0, seq: k.orderSeq };
      k.path = null;
      g.say('y_haul', 'reply', 'M');
      return true;
    },
    drivesMikkel(g, dt) {
      const k = g.m.mikkel;
      const o = k.order;
      if (!o || o.kind !== 'haul') return false;
      if (o.phase === 'toWood' && walkMikkel(g, standPoint(g.m, { type: 'obj', id: 'wood' }), dt) !== 'moving') {
        o.phase = 'load';
        o.t = 1;
      } else if (o.phase === 'load' && (o.t -= dt) <= 0) o.phase = 'toStack';
      else if (o.phase === 'toStack' && walkMikkel(g, standPoint(g.m, { type: 'obj', id: 'stack' }), dt) !== 'moving') {
        g.bag.wood += 2;
        k.order = null;
        g.ev('yard', 'haul');
      }
      return true;
    },
    keybar(g, t) {
      if (!t || t.type !== 'obj') return null;
      const o = g.m.objects.get(t.id);
      if (o.gather) return [{ key: 'Space', text: 'pick ' + o.gather }];
      if (!yard) return null;
      if (o.id === 'wood' && !g.m.mikkel.held) return [{ key: 'Space', text: 'look at the wood' }, { key: 'E', text: 'Mikkel, carry 2 logs' }];
      if (o.id === 'fbox' && !this.boxDone) return [{ key: 'Space', text: `fill the box (${g.bag.flower}/3)` }];
      return null;
    },
  };
}
