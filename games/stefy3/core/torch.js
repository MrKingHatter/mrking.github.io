/** torch.js - day 6's dark (in the yard): a dark layer; his torch cuts a warm circle; she acts only on targets inside it */
import { distToBox } from './model.js';

const R = 40;
const T = 16;

export function torchFeature(dark) {
  const [dx, dy, dw, dh] = dark;
  const inDark = (x, y) => x >= dx * T && x < (dx + dw) * T && y >= dy * T && y < (dy + dh) * T;
  return {
    id: 'torch',
    found: false,
    limit(g, ref, b) {
      const s = g.m.stefy;
      const k = g.m.mikkel;
      if (!inDark(s.x, s.y)) return true;
      return k.present && distToBox(k.x, k.y - 8, b) <= R;
    },
    onSpace(g, t) {
      if (t && t.id === 'yduckie' && !this.found) {
        this.found = true;
        g.ev('yard', 'torch');
      }
      return false;
    },
    renderOver(ctx, g, tx, ty) {
      const s = g.m.stefy;
      if (!inDark(s.x, s.y)) return;
      const k = g.m.mikkel;
      const cx = tx(k.x);
      const cy = ty(k.y - 8);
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
