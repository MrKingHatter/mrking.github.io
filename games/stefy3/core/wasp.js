/** wasp.js - day 3's wasp: it flies in, circles a plate, lands and sits still with its shadow; Space beside it, and it reels off dizzy */
import { COLORS } from '../gfx/greybox.js';
import { line } from '../data/line.js';

const FLY_PX_S = 60;
const CIRCLE_S = 2.4;
const CIRCLE_R = 10;
const LAND_S = 0.8;
const SIT_S = 4;
const LIFT_S = 0.6;
const DIZZY_S = 2.6;
// how high it flies over the ground (px), and her reach from her feet to it on the ground
const FLY_H = 14;
const REACH_PX = 20;

const lerp = (a, b, k) => a + (b - a) * k;

/**
 * The wasp as a game feature; it waits ('off') until start(g) or `startWhen(g)`. opts: { from, plate, floor, exit } (each
 * a point: [x, y] px, an object id (its middle, at its foot) or a function of g), `startWhen(g)`, `landLine` (said at its
 * first landing: a line id or object; default its own), `onDone(g)` (it has left), `reach` (px). Its state is saved:
 * gone stays gone; a reload mid-flight sends it in again from `from`.
 */
export function waspFeature(opts = {}) {
  const o = { reach: REACH_PX, landLine: line('wasp_landed', 'S', 'Landed: Space on it.', { kind: 'job', day: 3 }), ...opts };
  const at = (g, p) => {
    if (typeof p === 'function') return p(g);
    if (Array.isArray(p)) return { x: p[0], y: p[1] };
    const ob = typeof p === 'string' ? g.m.objects.get(p) : null;
    return ob ? { x: ob.x + ob.w / 2, y: ob.y + ob.h } : { x: 0, y: 0 };
  };
  return {
    id: 'wasp',
    state: 'off',
    t: 0,
    landings: 0,
    pos: null,
    _from: null,

    /** It flies in now (once; a wasp already on its way or gone is left alone). */
    start(g) {
      if (this.state !== 'off') return;
      this._go(g, 'fly');
      this.pos = { ...at(g, o.from), h: FLY_H };
      this._from = { ...this.pos };
      g.ev?.('wasp', 'in');
    },

    _go(g, state) {
      // "Landed: Space on it." is about the wasp sitting: it closes when it lifts or reels off (P3-full-07: said after it was gone)
      if (this.state === 'sit' && state !== 'sit' && o.landLine && g.bub) {
        g.bub.unqueue([o.landLine]);
        if (g.bub.current?.line.id === o.landLine) g.bub._close(true);
      }
      this.state = state;
      this.t = 0;
      this._from = this.pos ? { ...this.pos } : null;
    },

    get active() {
      return this.state !== 'off' && this.state !== 'gone';
    },

    get sitting() {
      return this.state === 'sit';
    },

    save() {
      return { state: this.state === 'gone' ? 'gone' : this.state === 'off' ? 'off' : 'in', landings: this.landings };
    },

    load(g, d) {
      if (!d) return;
      this.landings = d.landings | 0;
      this.state = 'off';
      this.pos = null;
      if (d.state === 'gone') this.state = 'gone';
      else if (d.state === 'in') this.start(g);
    },

    /** Her feet are near enough to it, sitting, to stomp beside it. */
    _near(g) {
      const s = g.m.stefy;
      return this.sitting && Math.hypot(s.x - this.pos.x, s.y - this.pos.y) <= o.reach;
    },

    update(g, dt) {
      if (this.state === 'off') {
        if (o.startWhen?.(g)) this.start(g);
        return;
      }
      if (this.state === 'gone') return;
      this.t += dt;
      const plate = at(g, o.plate);
      const p = this.pos;
      if (this.state === 'fly') {
        const d = Math.hypot(plate.x - this._from.x, plate.y - this._from.y);
        const k = Math.min(1, this.t / Math.max(0.3, d / FLY_PX_S));
        p.x = lerp(this._from.x, plate.x + CIRCLE_R, k);
        p.y = lerp(this._from.y, plate.y, k);
        p.h = FLY_H;
        if (k >= 1) this._go(g, 'circle');
      } else if (this.state === 'circle') {
        const a = this.t * 4;
        p.x = plate.x + Math.cos(a) * CIRCLE_R;
        p.y = plate.y + Math.sin(a) * CIRCLE_R * 0.5;
        p.h = FLY_H + Math.sin(this.t * 9);
        if (this.t >= CIRCLE_S) this._go(g, 'land');
      } else if (this.state === 'land') {
        const floor = at(g, o.floor);
        const k = Math.min(1, this.t / LAND_S);
        p.x = lerp(this._from.x, floor.x, k);
        p.y = lerp(this._from.y, floor.y, k);
        p.h = lerp(this._from.h, 0, k);
        if (k >= 1) {
          this._go(g, 'sit');
          if (this.landings++ === 0 && o.landLine) g.say(o.landLine, 'hint', 'S');
          g.ev?.('wasp', 'landed');
        }
      } else if (this.state === 'sit') {
        // missed: it lifts, circles the plate again and comes back down
        if (this.t >= SIT_S) this._go(g, 'lift');
      } else if (this.state === 'lift') {
        const k = Math.min(1, this.t / LIFT_S);
        p.h = lerp(0, FLY_H, k);
        if (k >= 1) this._go(g, 'fly');
      } else if (this.state === 'dizzy') {
        const exit = at(g, o.exit);
        const k = Math.min(1, this.t / DIZZY_S);
        // a wobbling, looping way out, rising as it goes
        p.x = lerp(this._from.x, exit.x, k) + Math.sin(this.t * 7) * 6 * (1 - k);
        p.y = lerp(this._from.y, exit.y, k) + Math.cos(this.t * 7) * 3 * (1 - k);
        p.h = lerp(0, FLY_H * 2, Math.min(1, k * 2));
        if (k >= 1) {
          this.state = 'gone';
          g.ev?.('wasp', 'gone');
          o.onDone?.(g);
        }
      }
    },

    onSpace(g) {
      if (!this._near(g)) return false;
      g.sfx?.('stamp');
      this._go(g, 'dizzy');
      g.ev?.('wasp', 'stomped');
      return true;
    },

    keybar(g) {
      if (!this._near(g)) return null;
      return [{ key: 'Space', text: 'stomp beside the wasp', short: 'stomp' }];
    },

    /** The wasp: its shadow on the ground under it, a striped body and flickering wings; still when it sits. */
    renderWorld(ctx, g, tx, ty) {
      if (!this.active || !this.pos) return;
      const p = this.pos;
      const sx = Math.round(tx(p.x));
      const sy = Math.round(ty(p.y));
      const sr = Math.max(1.5, 3 - p.h / 10);
      ctx.fillStyle = 'rgba(42,31,42,0.45)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr, Math.max(1, sr / 2.5), 0, 0, Math.PI * 2);
      ctx.fill();
      const by = Math.round(sy - 2 - p.h);
      const flap = this.state !== 'sit' && Math.floor(g.t * 20) % 2;
      ctx.fillStyle = COLORS.outline;
      ctx.fillRect(sx - 1, by - (flap ? 3 : 2), 2, flap ? 2 : 1);
      ctx.fillStyle = '#e8c030';
      ctx.fillRect(sx - 2, by, 5, 3);
      ctx.fillStyle = '#2a1f2a';
      ctx.fillRect(sx - 1, by, 1, 3);
      ctx.fillRect(sx + 1, by, 1, 3);
      ctx.fillRect(sx + 3, by + 1, 1, 1);
      if (this.state === 'dizzy') {
        // little stars over its head while it reels
        ctx.fillStyle = '#fff4d6';
        const a = g.t * 6;
        ctx.fillRect(Math.round(sx + Math.cos(a) * 4), Math.round(by - 4 + Math.sin(a)), 1, 1);
        ctx.fillRect(Math.round(sx - Math.cos(a) * 4), Math.round(by - 4 - Math.sin(a)), 1, 1);
      }
    },
  };
}
