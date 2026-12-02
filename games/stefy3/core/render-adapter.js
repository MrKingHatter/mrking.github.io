/** render-adapter.js - fits the 1280x720 design view into the canvas every frame and publishes the renderer */
import { System } from '../../engine/index.js';
import { DESIGN_W, DESIGN_H } from './layout.js';

const LETTERBOX = '#0b0912';

/**
 * Clears the canvas, letterboxes the design view and sets the fit transform before any scene draws (priority
 * -900; the SceneManager draws scenes and its fade at 900). The backing store is compared with
 * round(client size x DPR) every frame, so zoom and DPR changes refit without relying on events.
 * One base save level stays open across frames to hold the clip to the design rect; scene drawing nests inside.
 */
export class RenderAdapter extends System {
  constructor(canvas) {
    super(-900);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;
    this.offX = 0;
    this.offY = 0;
    this.dpr = 1;
    this.refits = 0;
    this._based = false;
  }

  init(world) {
    world.globals.renderer = { ctx: this.ctx, width: DESIGN_W, height: DESIGN_H };
    world.globals.view = this;
    this.fit();
  }

  /** Resizes the backing store when it no longer matches the CSS box x DPR; returns true when it refit. */
  fit() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = this.canvas.clientWidth;
    const cssH = this.canvas.clientHeight;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (w === this.canvas.width && h === this.canvas.height && dpr === this.dpr) return false;
    this.canvas.width = w;
    this.canvas.height = h;
    this.dpr = dpr;
    this.scale = Math.min(w / DESIGN_W, h / DESIGN_H);
    this.offX = (w - DESIGN_W * this.scale) / 2;
    this.offY = (h - DESIGN_H * this.scale) / 2;
    this._based = false;
    this.refits++;
    return true;
  }

  /** Client (CSS) coordinates to design coordinates. */
  toDesign(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = rect.width ? this.canvas.width / rect.width : 1;
    const sy = rect.height ? this.canvas.height / rect.height : 1;
    return {
      x: ((clientX - rect.left) * sx - this.offX) / this.scale,
      y: ((clientY - rect.top) * sy - this.offY) / this.scale,
    };
  }

  /** Design coordinates to client (CSS) coordinates. */
  toClient(x, y) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = rect.width ? rect.width / this.canvas.width : 1;
    const sy = rect.height ? rect.height / this.canvas.height : 1;
    return { x: rect.left + (this.offX + x * this.scale) * sx, y: rect.top + (this.offY + y * this.scale) * sy };
  }

  update() {
    this.fit();
  }

  render() {
    this.fit();
    const ctx = this.ctx;
    if (this._based) ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = LETTERBOX;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.save();
    this._based = true;
    ctx.setTransform(this.scale, 0, 0, this.scale, this.offX, this.offY);
    ctx.beginPath();
    ctx.rect(0, 0, DESIGN_W, DESIGN_H);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
  }
}
