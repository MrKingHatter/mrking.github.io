/** torch.js - day 6's dark (in the yard): a dark layer; his torch cuts a warm circle; she acts only on targets inside it */
import { distToBox } from './model.js';

const R = 40;
const T = 16;

/** The dark: `dark` is the yard's [x, y, w, h] tile box; opts.on(g) replaces that test (day 6: dark by the day's state) and opts.alpha makes a soft-edged dark instead of the opaque one. */
export function torchFeature(dark, opts = {}) {
  const [dx, dy, dw, dh] = dark || [0, 0, 0, 0];
  const r = opts.radius || R;
  const inYard = (x, y) => x >= dx * T && x < (dx + dw) * T && y >= dy * T && y < (dy + dh) * T;
  const isDark = (g) => (opts.on ? opts.on(g) : inYard(g.m.stefy.x, g.m.stefy.y));
  return {
    id: 'torch',
    found: false,
    /** A point on screen the torch's dark hides: nothing there is seen, so the job board's arrow still points to it. */
    unlit(g, x, y) {
      const k = g.m.mikkel;
      return isDark(g) && !(k.present && Math.hypot(x - k.x, y - (k.y - 8)) <= r);
    },
    limit(g, ref, b) {
      const k = g.m.mikkel;
      // the day's own say first: false vetoes a target, true lets it be worked outside his light (it glows, or it is his step)
      const own = opts.rule?.(g, ref, b);
      if (own !== undefined) return own;
      if (!isDark(g)) return true;
      return k.present && distToBox(k.x, k.y - 8, b) <= r;
    },
    onSpace(g, t) {
      if (t && t.id === 'yduckie' && !this.found) {
        this.found = true;
        g.ev('yard', 'torch');
      }
      return false;
    },
    renderOver(ctx, g, tx, ty) {
      if (!isDark(g)) return;
      const k = g.m.mikkel;
      const cx = tx(k.x);
      const cy = ty(k.y - 8);
      if (opts.alpha) {
        // a glowing thing outside his light gets a soft lit hole of its own (the next tuft, the basket)
        const lights = opts.lights?.(g) || [];
        const holes = lights.filter(l => Math.hypot(l.x - k.x, l.y - (k.y - 8)) > r + l.r);
        // she keeps a dim halo of her own outside his light (blind D8: a silhouette, the player thought input was broken)
        const s = g.m.stefy;
        if (Math.hypot(s.x - k.x, s.y - k.y) > r) holes.push({ x: s.x, y: s.y - 8, r: 16, her: true });
        ctx.save();
        if (holes.length) {
          ctx.beginPath();
          ctx.rect(0, 0, 320, 180);
          for (const l of holes) {
            ctx.moveTo(tx(l.x) + l.r, ty(l.y));
            ctx.arc(tx(l.x), ty(l.y), l.r, 0, Math.PI * 2);
          }
          ctx.clip('evenodd');
        }
        const grad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
        grad.addColorStop(0, 'rgba(255,200,120,0.10)');
        grad.addColorStop(0.7, 'rgba(255,200,120,0)');
        grad.addColorStop(1, `rgba(5,4,10,${opts.alpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 320, 180);
        ctx.restore();
        for (const l of holes) {
          const lx = tx(l.x);
          const ly = ty(l.y);
          const soft = ctx.createRadialGradient(lx, ly, l.r * 0.3, lx, ly, l.r);
          soft.addColorStop(0, 'rgba(255,200,120,0.12)');
          soft.addColorStop(0.7, 'rgba(255,200,120,0)');
          soft.addColorStop(1, `rgba(5,4,10,${opts.alpha})`);
          ctx.fillStyle = soft;
          ctx.beginPath();
          ctx.arc(lx, ly, l.r, 0, Math.PI * 2);
          ctx.fill();
        }
        // a pulsing warm core on every glowing thing, in his light too: the glow reads in the dark (blind d6-1e: the first
        // tuft was invisible; sitting 20 W21: a tuft at the edge of or inside his circle showed no glow)
        for (const l of lights) {
          const lx = tx(l.x);
          const ly = ty(l.y);
          const core = ctx.createRadialGradient(lx, ly, 0, lx, ly, l.r * 0.7);
          core.addColorStop(0, `rgba(255,228,150,${0.45 + 0.2 * Math.sin(g.t * 5)})`);
          core.addColorStop(1, 'rgba(255,228,150,0)');
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(lx, ly, l.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }
      ctx.fillStyle = '#05040a';
      for (let y = 0; y < 180; y++) {
        const d = y - cy;
        if (Math.abs(d) >= R) {
          ctx.fillRect(0, y, 320, 1);
          continue;
        }
        const half = Math.floor(Math.sqrt(R * R - d * d));
        ctx.fillRect(0, y, Math.max(0, cx - half), 1);
        ctx.fillRect(cx + half, y, Math.max(0, 320 - cx - half), 1);
      }
    },
  };
}
