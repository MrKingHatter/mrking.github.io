/** screen.js - a 1280x720 design-size canvas, scaled to fit and sharp at any devicePixelRatio */

export const DESIGN_W = 1280;
export const DESIGN_H = 720;

/**
 * Sizes the canvas backing store to its CSS box times devicePixelRatio and returns a context whose
 * units are design pixels (1280x720), letterboxed to keep the aspect ratio.
 */
export function fitCanvas(canvas, designW = DESIGN_W, designH = DESIGN_H) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const scale = Math.min(cssW / designW, cssH / designH) * dpr;
  const offX = (canvas.width - designW * scale) / 2;
  const offY = (canvas.height - designH * scale) / 2;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, offX, offY);
  ctx.imageSmoothingEnabled = true;
  return ctx;
}
