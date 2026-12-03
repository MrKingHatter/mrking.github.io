/** weather.js - day 4's wind (in the yard): tagged light props drift until held or pegged; he holds, she pegs */
import { standPoint, rebuildMask } from './model.js';
import { walkMikkel } from './walk.js';

const GUST_S = 2.5;
const GUST_PX = 10;

export function windFeature() {
  return {
    id: 'wind',
    gust: 0,
    holding: false,
    pegged: false,
    dir: 1,
    update(g, dt) {
      const s = g.m.stefy;
      if (s.pose === 'flying' && (this.flyT -= dt) <= 0) s.pose = null;
      if (this.pegged || this.holding) return;
      this.gust += dt;
      if (this.gust < GUST_S) return;
      this.gust = 0;
      const tent = g.m.objects.get('ytent');
      if (tent.heldBy) return;
      tent.x += GUST_PX * this.dir;
      if (tent.x > 7.5 * 16 || tent.x < 1.5 * 16) this.dir = -this.dir;
      g.ev('gust');
    },
    onSpace(g, t) {
      if (!t || t.id !== 'ytent' || this.pegged) return false;
      if (this.holding) {
        this.pegged = true;
        this.holding = false;
        g.m.mikkel.order = null;
        g.m.objects.get('ytent').carry = false;
        g.say('y_peg', 'reply', 'S');
        g.ev('yard', 'wind');
        rebuildMask(g.m);
      } else {
        g.m.stefy.pose = 'flying';
        this.flyT = 0.8;
        g.say('y_flies', 'reply', 'S');
      }
      return true;
    },
    onE(g, t) {
      if (!t || t.id !== 'ytent' || this.pegged || this.holding || g.m.mikkel.held) return false;
      const k = g.m.mikkel;
      k.orderSeq++;
      k.order = { kind: 'hold', phase: 'go', seq: k.orderSeq };
      return true;
    },
    drivesMikkel(g, dt) {
      const k = g.m.mikkel;
      if (!k.order || k.order.kind !== 'hold') return false;
      if (k.order.phase === 'go' && walkMikkel(g, standPoint(g.m, { type: 'obj', id: 'ytent' }), dt) !== 'moving') {
        k.order.phase = 'hold';
        this.holding = true;
        g.say('y_hold', 'work', 'M');
      }
      return true;
    },
    keybar(g, t) {
      if (!t || t.id !== 'ytent' || this.pegged) return null;
      return this.holding ? [{ key: 'Space', text: 'peg it' }] : [{ key: 'Space', text: 'peg it (it blows away)' }, { key: 'E', text: 'Mikkel, hold it!' }];
    },
  };
}
