/** light.js - the baked static layer and the per-frame pass: graded sprites and dynamic light boxes, no canvas readback */
import { addLight, lightBox, gradePixel } from '../gfx/grade.js';

export const MAX_DYNAMIC_LIGHTS = 8;
const CELL = 8;

/** A dynamic light's centre on the sample's phases: x on half pixels, y on whole pixels (plan 2.3, fallback 1). */
export function snapLight(l) {
  return [Math.round(l[0] * 2) / 2, Math.round(l[1]), l[2], l[3], l[4]];
}

export class LightLayer {
  /** @param {number} w @param {number} h - the static layer's size in pixels */
  constructor(w, h, makeCanvas) {
    this.w = w;
    this.h = h;
    this._make = makeCanvas;
    this._scratch = new Map();
    this.canvas = makeCanvas(w, h);
    this._ctx = this.canvas.getContext('2d');
    this.src = null;
    this.sr = new Float64Array(w * h);
    this.sadd = new Float64Array(w * h * 3);
    this.time = 'noon';
    this.bakes = 0;
    this.cw = Math.ceil(w / CELL);
    this.ch = Math.ceil(h / CELL);
    this._staticLit = new Uint8Array(this.cw * this.ch);
    this._dynLit = new Uint8Array(this.cw * this.ch);
    this._fr = new Float64Array(w * h);
    this._fa = new Float64Array(w * h * 3);
    this._dmask = new Uint8Array(w * h);
    this._img = null;
    this._base = null;
    this._dirty = [];
    this._falloffs = new Map();
    this._spriteCache = new WeakMap();
    this.stats = { falloffs: 0, spriteHits: 0, spriteMisses: 0 };
  }

  /** Bakes the static layer: ungraded RGBA in, static lights summed once, graded once, kept as a canvas. */
  bake(src, time, staticLights) {
    this.src = src;
    this.time = time;
    this.sr.fill(0);
    this.sadd.fill(0);
    for (const l of staticLights) addLight(l, this.w, 0, 0, this.w, this.h, this.sr, this.sadd);
    const img = this._ctx.createImageData(this.w, this.h);
    const d = img.data;
    const out = [0, 0, 0];
    this._staticLit.fill(0);
    for (let i = 0, n = this.w * this.h; i < n; i++) {
      const p = i * 4;
      const a0 = this.sadd[i * 3];
      const a1 = this.sadd[i * 3 + 1];
      const a2 = this.sadd[i * 3 + 2];
      gradePixel(src[p], src[p + 1], src[p + 2], time, this.sr[i], a0, a1, a2, out, 0);
      d[p] = out[0];
      d[p + 1] = out[1];
      d[p + 2] = out[2];
      d[p + 3] = 255;
      if (this.sr[i] > 0 || a0 > 0 || a1 > 0 || a2 > 0) this._staticLit[Math.floor((i / this.w) / CELL) * this.cw + Math.floor((i % this.w) / CELL)] = 1;
    }
    this._ctx.putImageData(img, 0, 0);
    this._img = img;
    this._base = new Uint8ClampedArray(d);
    this._dirty = [];
    this.bakes++;
  }

  /** The falloff of a light of radius r at sub-pixel phase (fx, fy), cached: the same values addLight computes. */
  _falloff(r, fx, fy) {
    const key = r + '|' + fx + '|' + fy;
    let t = this._falloffs.get(key);
    if (t) return t;
    const ox0 = Math.floor(fx - r) - 1;
    const oy0 = Math.floor(fy - r / 1.15) - 1;
    const tw = Math.ceil(fx + r) + 1 - ox0;
    const th = Math.ceil(fy + r / 1.15) + 1 - oy0;
    const f = new Float64Array(tw * th);
    for (let y = 0; y < th; y++) {
      const dy = (oy0 + y + 0.5 - fy) * 1.15;
      for (let x = 0; x < tw; x++) {
        const dx = ox0 + x + 0.5 - fx;
        const d = Math.sqrt(dx * dx + dy * dy) / r;
        if (d < 1) f[y * tw + x] = (1 - d) * (1 - d);
      }
    }
    t = { ox0, oy0, tw, th, f };
    this._falloffs.set(key, t);
    this.stats.falloffs++;
    return t;
  }

  /** Adds one light into the frame sums from its cached falloff and marks the pixels it reaches. */
  _addCached(l) {
    const [lx, ly, r, col, k] = l;
    const X = Math.floor(lx);
    const Y = Math.floor(ly);
    const t = this._falloff(r, lx - X, ly - Y);
    const cr = col[0] / 255 * k;
    const cg = col[1] / 255 * k;
    const cb = col[2] / 255 * k;
    const k2 = k * 2;
    const x0 = Math.max(0, X + t.ox0);
    const y0 = Math.max(0, Y + t.oy0);
    const x1 = Math.min(this.w, X + t.ox0 + t.tw);
    const y1 = Math.min(this.h, Y + t.oy0 + t.th);
    const fr = this._fr;
    const fa = this._fa;
    const dm = this._dmask;
    for (let y = y0; y < y1; y++) {
      const row = (y - Y - t.oy0) * t.tw - X - t.ox0;
      for (let x = x0; x < x1; x++) {
        const f = t.f[row + x];
        if (!(f > 0)) continue;
        const i = y * this.w + x;
        fr[i] += f * k2;
        fa[i * 3] += f * cr;
        fa[i * 3 + 1] += f * cg;
        fa[i * 3 + 2] += f * cb;
        dm[i] = 1;
      }
    }
  }

  _clip(x, y, w, h) {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(this.w, x + w);
    const y1 = Math.min(this.h, y + h);
    return x1 > x0 && y1 > y0 ? { x0, y0, x1, y1 } : null;
  }

  _markDyn(b) {
    for (let cy = Math.floor(b.y0 / CELL); cy <= Math.floor((b.y1 - 1) / CELL); cy++) {
      for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor((b.x1 - 1) / CELL); cx++) this._dynLit[cy * this.cw + cx] = 1;
    }
  }

  _dark(b) {
    for (let cy = Math.floor(b.y0 / CELL); cy <= Math.floor((b.y1 - 1) / CELL); cy++) {
      for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor((b.x1 - 1) / CELL); cx++) {
        const c = cy * this.cw + cx;
        if (this._staticLit[c] || this._dynLit[c]) return false;
      }
    }
    return true;
  }

  /** A sprite frame graded with no light, per time of day (used where every light-map cell under it is dark). */
  _darkSprite(s) {
    let byTime = this._spriteCache.get(s.data);
    if (!byTime) {
      byTime = new Map();
      this._spriteCache.set(s.data, byTime);
    }
    let g = byTime.get(this.time);
    if (g) {
      this.stats.spriteHits++;
      return g;
    }
    this.stats.spriteMisses++;
    g = new Uint8ClampedArray(s.data.length);
    const out = [0, 0, 0];
    for (let p = 0; p < g.length; p += 4) {
      if (!s.data[p + 3]) continue;
      gradePixel(s.data[p], s.data[p + 1], s.data[p + 2], this.time, 0, 0, 0, 0, out, 0);
      g[p] = out[0];
      g[p + 1] = out[1];
      g[p + 2] = out[2];
      g[p + 3] = 255;
    }
    byTime.set(this.time, g);
    return g;
  }

  /**
   * A moving sprite graded this frame at layer pixel (x, y): each pixel from its typed array with the static light sums
   * under it (no lights there: the cached per-time grade). Returns a sprite-sized canvas to draw at once (it is reused).
   */
  gradeSprite(s, x, y) {
    const key = s.w + 'x' + s.h;
    let sc = this._scratch.get(key);
    if (!sc) {
      const c = this._make(s.w, s.h);
      const cx = c.getContext('2d');
      sc = { c, cx, img: cx.createImageData(s.w, s.h) };
      this._scratch.set(key, sc);
    }
    const d = sc.img.data;
    const b = this._clip(x, y, s.w, s.h);
    if (!b || this._dark(b)) {
      d.set(this._darkSprite(s));
    } else {
      const sd = s.data;
      const W = this.w;
      const out = [0, 0, 0];
      for (let yy = 0; yy < s.h; yy++) {
        for (let xx = 0; xx < s.w; xx++) {
          const sp = (yy * s.w + xx) * 4;
          if (!sd[sp + 3]) {
            d[sp + 3] = 0;
            continue;
          }
          const mx = x + xx;
          const my = y + yy;
          const inside = mx >= 0 && my >= 0 && mx < W && my < this.h;
          const i = my * W + mx;
          if (inside) gradePixel(sd[sp], sd[sp + 1], sd[sp + 2], this.time, this.sr[i], this.sadd[i * 3], this.sadd[i * 3 + 1], this.sadd[i * 3 + 2], out, 0);
          else gradePixel(sd[sp], sd[sp + 1], sd[sp + 2], this.time, 0, 0, 0, 0, out, 0);
          d[sp] = out[0];
          d[sp + 1] = out[1];
          d[sp + 2] = out[2];
          d[sp + 3] = 255;
        }
      }
    }
    sc.cx.putImageData(sc.img, 0, 0);
    return sc.c;
  }

  /**
   * One frame: the baked canvas, then each sprite graded from its typed array with the light sums at its place, then
   * each dynamic light's box re-graded from the ungraded static pixels and the sprites inside it.
   * sprites: [{ x, y, w, h, data: Uint8ClampedArray RGBA }]; lights: [lx, ly, r, [r, g, b], k] (at most 8).
   */
  frame(ctx, sprites, dynLights, moon = null) {
    ctx.drawImage(this.canvas, 0, 0);
    const lights = dynLights.slice(0, MAX_DYNAMIC_LIGHTS).map(snapLight).concat(moon ? [moon] : []);
    const W = this.w;
    const d = this._img.data;
    const base = this._base;
    const out = [0, 0, 0];
    // the last frame's boxes go back to the baked pixels, their sums and marks are cleared
    for (const b of this._dirty) {
      for (let y = b.y0; y < b.y1; y++) d.set(base.subarray((y * W + b.x0) * 4, (y * W + b.x1) * 4), (y * W + b.x0) * 4);
      if (b.light) for (let y = b.y0; y < b.y1; y++) this._dmask.fill(0, y * W + b.x0, y * W + b.x1);
    }
    this._dynLit.fill(0);
    const dirty = [];
    const boxes = [];
    for (const l of lights) {
      const lb = lightBox(l);
      const b = this._clip(lb.x0, lb.y0, lb.x1 - lb.x0, lb.y1 - lb.y0);
      if (!b) continue;
      b.light = true;
      boxes.push(b);
      this._markDyn(b);
    }
    // the static sums first, then each light in order (the same order addLight sums in)
    for (const b of boxes) {
      for (let y = b.y0; y < b.y1; y++) {
        const i0 = y * W + b.x0;
        const i1 = y * W + b.x1;
        this._fr.set(this.sr.subarray(i0, i1), i0);
        this._fa.set(this.sadd.subarray(i0 * 3, i1 * 3), i0 * 3);
      }
    }
    for (const l of lights) this._addCached(l);
    const fr = this._fr;
    const fa = this._fa;
    const dm = this._dmask;
    const src = this.src;
    const time = this.time;
    // the ground under the lights
    for (const b of boxes) {
      for (let y = b.y0; y < b.y1; y++) {
        for (let x = b.x0; x < b.x1; x++) {
          const i = y * W + x;
          if (!dm[i]) continue;
          const p = i * 4;
          gradePixel(src[p], src[p + 1], src[p + 2], time, fr[i], fa[i * 3], fa[i * 3 + 1], fa[i * 3 + 2], out, 0);
          d[p] = out[0];
          d[p + 1] = out[1];
          d[p + 2] = out[2];
        }
      }
      dirty.push(b);
    }
    // the sprites, on top
    for (const s of sprites) {
      const b = this._clip(s.x, s.y, s.w, s.h);
      if (!b) continue;
      dirty.push(b);
      const sd = s.data;
      if (this._dark(b)) {
        const g = this._darkSprite(s);
        for (let y = b.y0; y < b.y1; y++) {
          for (let x = b.x0; x < b.x1; x++) {
            const sp = ((y - s.y) * s.w + (x - s.x)) * 4;
            if (!sd[sp + 3]) continue;
            const p = (y * W + x) * 4;
            d[p] = g[sp];
            d[p + 1] = g[sp + 1];
            d[p + 2] = g[sp + 2];
          }
        }
        continue;
      }
      for (let y = b.y0; y < b.y1; y++) {
        for (let x = b.x0; x < b.x1; x++) {
          const sp = ((y - s.y) * s.w + (x - s.x)) * 4;
          if (!sd[sp + 3]) continue;
          const i = y * W + x;
          const p = i * 4;
          if (dm[i]) gradePixel(sd[sp], sd[sp + 1], sd[sp + 2], time, fr[i], fa[i * 3], fa[i * 3 + 1], fa[i * 3 + 2], out, 0);
          else gradePixel(sd[sp], sd[sp + 1], sd[sp + 2], time, this.sr[i], this.sadd[i * 3], this.sadd[i * 3 + 1], this.sadd[i * 3 + 2], out, 0);
          d[p] = out[0];
          d[p + 1] = out[1];
          d[p + 2] = out[2];
        }
      }
    }
    this._dirty = dirty;
    if (!dirty.length) return;
    let ux0 = this.w;
    let uy0 = this.h;
    let ux1 = 0;
    let uy1 = 0;
    for (const b of dirty) {
      ux0 = Math.min(ux0, b.x0);
      uy0 = Math.min(uy0, b.y0);
      ux1 = Math.max(ux1, b.x1);
      uy1 = Math.max(uy1, b.y1);
    }
    ctx.putImageData(this._img, 0, 0, ux0, uy0, ux1 - ux0, uy1 - uy0);
  }
}
