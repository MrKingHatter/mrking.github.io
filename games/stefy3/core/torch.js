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
    limit(g, ref, b) {
      const k = g.m.mikkel;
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
        const grad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
        grad.addColorStop(0, 'rgba(255,200,120,0.10)');
        grad.addColorStop(0.7, 'rgba(255,200,120,0)');
        grad.addColorStop(1, `rgba(5,4,10,${opts.alpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 320, 180);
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
