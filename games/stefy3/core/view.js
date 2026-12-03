/** view.js - the 320x180 offscreen view: the frame system clears it first, the present system copies it crisp to the page */
import { System } from '../engine.js';

export const VIEW_W = 320;
export const VIEW_H = 180;

/** Largest whole-number scale that fits the page (4x at 1280x720, 6x at 1920x1080). */
export function fitScale(cssW, cssH) {
  return Math.max(1, Math.floor(Math.min(cssW / VIEW_W, cssH / VIEW_H)));
}

/** Lowest priority: clears the offscreen canvas and publishes it as `world.globals.renderer`. */
export class FrameSystem extends System {
  constructor(offscreen) {
    super(-200);
    this._canvas = offscreen;
    this._ctx = offscreen.getContext('2d');
    this._ctx.imageSmoothingEnabled = false;
  }

  init(world) {
    world.globals.renderer = { ctx: this._ctx, width: VIEW_W, height: VIEW_H, canvas: this._canvas };
  }

  render() {
    this._ctx.setTransform(1, 0, 0, 1, 0, 0);
    this._ctx.fillStyle = '#000000';
    this._ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

/** Priority 950 (after the scene and its fade): copies the view to the page canvas at a whole-number scale. */
export class PresentSystem extends System {
  constructor(offscreen, pageCanvas) {
    super(950);
    this._src = offscreen;
    this._page = pageCanvas;
    this._ctx = pageCanvas ? pageCanvas.getContext('2d') : null;
  }

  render() {
    if (!this._page) return;
    const dpr = window.devicePixelRatio || 1;
    const cw = this._page.clientWidth;
    const ch = this._page.clientHeight;
    const bw = Math.round(cw * dpr);
    const bh = Math.round(ch * dpr);
    if (this._page.width !== bw || this._page.height !== bh) {
      this._page.width = bw;
      this._page.height = bh;
    }
    const s = fitScale(bw, bh);
    const w = VIEW_W * s;
    const h = VIEW_H * s;
    const ctx = this._ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, bw, bh);
    ctx.drawImage(this._src, Math.floor((bw - w) / 2), Math.floor((bh - h) / 2), w, h);
  }
}
