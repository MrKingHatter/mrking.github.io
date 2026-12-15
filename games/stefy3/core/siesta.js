/** siesta.js - the siesta (playtest 4, 1.5): an idle scene, never a beat. A quiet camp, her still, and they doze off */
// She sits still on a bench for SIT_S, or no key is touched for IDLE_S, on a quiet morning or noon (no line, no job in
// hand, no storm): she and Mikkel doze off where they are. The first siesta of a day dreams (scenes/nap.js shows the
// day's dino dream, the camp scene fades to it); later ones doze on the map. Any key wakes them.
import { boxOf } from './model.js';

const SIT_S = 6;
const IDLE_S = 45;
// asleep on the map this long before the dream fades in; the dream lasts NAP_S at most
const DOZE_S = 1.5;
const NAP_S = 30;
// lying down takes open ground this wide either side and this high (no thing under the body)
const LIE_HALF_W = 10;
const LIE_H = 12;
export const NAP_KEYS = [{ key: 'Any key', text: 'wake up' }];

/** Lying down at feet (x, y) takes open ground LIE_HALF_W either side and no thing under the body. */
function lieClear(g, x, y) {
  const m = g.m;
  if (!m.mask.fits(x, y, LIE_HALF_W) || !m.mask.fits(x, y - LIE_H / 2)) return false;
  const r = { x: x - LIE_HALF_W, y: y - LIE_H, w: LIE_HALF_W * 2, h: LIE_H };
  for (const o of m.objects.values()) {
    if (!o.visible || o.heldBy) continue;
    const b = boxOf(m, { type: 'obj', id: o.id });
    if (b && b.x < r.x + r.w && r.x < b.x + b.w && b.y < r.y + r.h && r.y < b.y + b.h) return false;
  }
  return true;
}

/** Where he lies down beside her: where he stands when near and clear, else a clear spot at her side (null: stay). */
function napSpot(g) {
  const k = g.m.mikkel;
  const s = g.m.stefy;
  if (Math.hypot(k.x - s.x, k.y - s.y) <= 40 && lieClear(g, k.x, k.y)) return null;
  for (const [dx, dy] of [[20, 0], [-20, 0], [20, 10], [-20, 10], [0, 16], [28, 4], [-28, 4]]) {
    const x = s.x + dx;
    const y = s.y + dy;
    if (g.m.mask.fits(x, y) && g.onScreen({ x, y }) && lieClear(g, x, y)) return { x, y };
  }
  return null;
}

export function siestaFeature() {
  return {
    id: 'siesta',
    phase: null,
    dream: null,
    dreamt: false,
    t: 0,

    init(g) {
      g.nap = this;
      g.lastKeyAt = g.t;
    },

    _quiet(g) {
      const s = g.m.stefy;
      const k = g.m.mikkel;
      const b = g.bub;
      return !g.modal && !g.dusk?.phase && !g.finished && !g.leading && (g.time === 'morning' || g.time === 'noon') &&
        !b.current && !b.queue.length && !s.carrying && !s.busy && !(s.pose && s.pose !== 'sit') &&
        !(k.present && (k.order || k.pending || k.held || k.carrying));
    },

    update(g, dt) {
      if (this.phase === 'doze' || this.phase === 'dream') {
        this.t += dt;
        if (this.phase === 'doze' && this.t >= DOZE_S && !this.dreamt) {
          this.phase = 'dream';
          this.dreamt = true;
          g.ev('siesta', 'dream');
          g.save?.('siesta');
        } else if (this.phase === 'dream' && this.t >= NAP_S) this.wake(g);
        return;
      }
      if (this.phase === 'settle') {
        // a key or a line while he walks over: no siesta after all
        const idle = g.t - (g.lastKeyAt ?? 0);
        if (!this._quiet(g) || !(idle >= IDLE_S || (g.m.stefy.sit && idle >= SIT_S))) {
          this.phase = null;
          g.m.mikkel.script = null;
          return;
        }
        // he lies down beside her first (his walk there), then both doze
        if (g.m.mikkel.script && this.t < 4) {
          this.t += dt;
          return;
        }
        this._doze(g);
        return;
      }
      const still = g.t - (g.lastKeyAt ?? 0);
      if (!this._quiet(g) || !(still >= IDLE_S || (g.m.stefy.sit && still >= SIT_S))) return;
      this.phase = 'settle';
      this.t = 0;
      this.dream = 'dream' + Math.min(7, g.day.day);
      const k = g.m.mikkel;
      const spot = k.present ? napSpot(g) : null;
      if (spot) k.script = spot;
    },

    _doze(g) {
      this.phase = 'doze';
      this.t = 0;
      const s = g.m.stefy;
      const k = g.m.mikkel;
      this._pose = s.pose;
      s.pose = 'nap';
      if (k.present) {
        k.script = null;
        k.path = null;
        k.pose = 'nap';
      }
      const nap = this;
      g.modal = {
        kind: 'nap',
        input(inp) {
          if (Object.values(inp).some(Boolean)) nap.wake(g);
        },
        keybar() {
          return NAP_KEYS;
        },
      };
      g.ev('siesta', 'doze');
    },

    /** Any key: both wake where they lay. */
    wake(g) {
      if (this.phase !== 'doze' && this.phase !== 'dream') return;
      this.phase = null;
      const s = g.m.stefy;
      const k = g.m.mikkel;
      if (s.pose === 'nap') s.pose = this._pose || null;
      if (k.pose === 'nap') k.pose = null;
      if (g.modal?.kind === 'nap') g.modal = null;
      g.lastKeyAt = g.t;
      g.ev('siesta', 'woke');
    },

    save() {
      return { dreamt: this.dreamt };
    },

    load(g, d) {
      this.dreamt = !!d?.dreamt;
    },
  };
}
