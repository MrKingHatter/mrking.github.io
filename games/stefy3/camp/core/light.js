/** light.js - the baked static layer and the per-frame pass: graded sprites and dynamic light boxes, no canvas readback */
import { addLight, lightBox, gradePixel } from '../gfx/grade.js';

export const MAX_DYNAMIC_LIGHTS = 8;

export class LightLayer {
  /** @param {number} w @param {number} h - the static layer's size in pixels */
  constructor(w, h, makeCanvas) {
    this.w = w;
    this.h = h;
    this.canvas = makeCanvas(w, h);
    this._ctx = this.canvas.getContext('2d');
    this._scratch = makeCanvas(64, 64);
    this._sctx = this._scratch.getContext('2d');
    this.src = null;
    this.sr = new Float64Array(w * h);
    this.sadd = new Float64Array(w * h * 3);
    this.time = 'noon';
    this.bakes = 0;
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
    for (let i = 0, n = this.w * this.h; i < n; i++) {
      const p = i * 4;
      gradePixel(src[p], src[p + 1], src[p + 2], time, this.sr[i], this.sadd[i * 3], this.sadd[i * 3 + 1], this.sadd[i * 3 + 2], out, 0);
      d[p] = out[0];
      d[p + 1] = out[1];
      d[p + 2] = out[2];
      d[p + 3] = 255;
    }
    this._ctx.putImageData(img, 0, 0);
    this.bakes++;
  }

  _scratchFor(w, h) {
    if (this._scratch.width < w || this._scratch.height < h) {
      this._scratch.width = Math.max(this._scratch.width, w);
      this._scratch.height = Math.max(this._scratch.height, h);
      this._sctx = this._scratch.getContext('2d');
    }
    return this._sctx;
  }

  /**
   * One frame: the baked canvas, then each sprite graded from its typed array with the light sums at its place, then
   * each dynamic light's box re-graded from the ungraded static pixels and the sprites inside it.
   * sprites: [{ x, y, w, h, data: Uint8ClampedArray RGBA }]; lights: [lx, ly, r, [r, g, b], k] (at most 8).
   */
  frame(ctx, sprites, dynLights, moon = null) {
    ctx.drawImage(this.canvas, 0, 0);
    const lights = dynLights.slice(0, MAX_DYNAMIC_LIGHTS).concat(moon ? [moon] : []);
    const out = [0, 0, 0];
    for (const s of sprites) {
      const sctx = this._scratchFor(s.w, s.h);
      const img = sctx.createImageData(s.w, s.h);
      const sr = new Float64Array(s.w * s.h);
      const sa = new Float64Array(s.w * s.h * 3);
      for (let y = 0; y < s.h; y++) {
        for (let x = 0; x < s.w; x++) {
          const i = y * s.w + x;
          const gx = s.x + x;
          const gy = s.y + y;
          if (gx >= 0 && gy >= 0 && gx < this.w && gy < this.h) {
            const j = gy * this.w + gx;
            sr[i] = this.sr[j];
            sa[i * 3] = this.sadd[j * 3];
            sa[i * 3 + 1] = this.sadd[j * 3 + 1];
            sa[i * 3 + 2] = this.sadd[j * 3 + 2];
          }
        }
      }
      for (const l of lights) addLight(l, s.w, 0, 0, s.w, s.h, sr, sa, s.x, s.y);
      const d = img.data;
      for (let i = 0, n = s.w * s.h; i < n; i++) {
        const p = i * 4;
        if (!s.data[p + 3]) continue;
        gradePixel(s.data[p], s.data[p + 1], s.data[p + 2], this.time, sr[i], sa[i * 3], sa[i * 3 + 1], sa[i * 3 + 2], out, 0);
        d[p] = out[0];
        d[p + 1] = out[1];
        d[p + 2] = out[2];
        d[p + 3] = 255;
      }
      sctx.clearRect(0, 0, s.w, s.h);
      sctx.putImageData(img, 0, 0);
      ctx.drawImage(this._scratch, 0, 0, s.w, s.h, s.x, s.y, s.w, s.h);
    }
    for (const l of lights) {
      const b = lightBox(l);
      const x0 = Math.max(0, b.x0);
      const y0 = Math.max(0, b.y0);
      const x1 = Math.min(this.w, b.x1);
      const y1 = Math.min(this.h, b.y1);
      const w = x1 - x0;
      const h = y1 - y0;
      if (w <= 0 || h <= 0) continue;
      const comp = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y++) comp.set(this.src.subarray(((y0 + y) * this.w + x0) * 4, ((y0 + y) * this.w + x1) * 4), y * w * 4);
      for (const s of sprites) {
        const sx0 = Math.max(x0, s.x);
        const sy0 = Math.max(y0, s.y);
        const sx1 = Math.min(x1, s.x + s.w);
        const sy1 = Math.min(y1, s.y + s.h);
        for (let y = sy0; y < sy1; y++) {
          for (let x = sx0; x < sx1; x++) {
            const sp = ((y - s.y) * s.w + (x - s.x)) * 4;
            if (!s.data[sp + 3]) continue;
            const cp = ((y - y0) * w + (x - x0)) * 4;
            comp[cp] = s.data[sp];
            comp[cp + 1] = s.data[sp + 1];
            comp[cp + 2] = s.data[sp + 2];
          }
        }
      }
      const sr = new Float64Array(w * h);
      const sa = new Float64Array(w * h * 3);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const j = (y0 + y) * this.w + x0 + x;
          sr[i] = this.sr[j];
          sa[i * 3] = this.sadd[j * 3];
          sa[i * 3 + 1] = this.sadd[j * 3 + 1];
          sa[i * 3 + 2] = this.sadd[j * 3 + 2];
        }
      }
      for (const l2 of lights) addLight(l2, w, 0, 0, w, h, sr, sa, x0, y0);
      const sctx = this._scratchFor(w, h);
      const img = sctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0, n = w * h; i < n; i++) {
        const p = i * 4;
        gradePixel(comp[p], comp[p + 1], comp[p + 2], this.time, sr[i], sa[i * 3], sa[i * 3 + 1], sa[i * 3 + 2], out, 0);
        d[p] = out[0];
        d[p + 1] = out[1];
        d[p + 2] = out[2];
        d[p + 3] = 255;
      }
      ctx.putImageData(img, x0, y0);
    }
  }
}
