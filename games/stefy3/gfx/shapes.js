/** shapes.js - small vector drawing helpers on a 2D canvas context */
import { font } from '../core/layout.js';

/** Rounded rectangle path (x, y = top-left). */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Filled rounded rectangle. */
export function fillRoundRect(ctx, x, y, w, h, r, color) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Filled ellipse. */
export function fillEllipse(ctx, cx, cy, rx, ry, color, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Filled circle. */
export function fillCircle(ctx, cx, cy, r, color) {
  fillEllipse(ctx, cx, cy, r, r, color);
}

/**
 * A capsule (a limb) from a pivot, hanging down along +y before rotation.
 * @param {number} angle radians, 0 = straight down, positive = swings toward +x.
 */
export function fillCapsule(ctx, px, py, length, width, angle, color) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-angle);
  roundRect(ctx, -width / 2, -width / 2, width, length + width / 2, width / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** End point of a capsule drawn by fillCapsule. */
export function capsuleEnd(px, py, length, angle) {
  return { x: px + Math.sin(angle) * length, y: py + Math.cos(angle) * length };
}

/** Filled polygon or smooth closed shape from points; smooth uses quadratic midpoints. */
export function fillShape(ctx, points, color, smooth = false) {
  traceShape(ctx, points, smooth);
  ctx.fillStyle = color;
  ctx.fill();
}

/** The closed path fillShape fills, left as the current path (for rims and clips). */
export function traceShape(ctx, points, smooth = false) {
  ctx.beginPath();
  if (!smooth) {
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  } else {
    const n = points.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = mid(points[n - 1], points[0]);
    ctx.moveTo(start[0], start[1]);
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const m = mid(p, points[(i + 1) % n]);
      ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
  }
  ctx.closePath();
}

/** Filled star with `n` points (outer radius r, inner radius ri), pointing up. */
export function fillStar(ctx, cx, cy, r, ri, n, color, rotation = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rotation - Math.PI / 2 + i * Math.PI / n;
    const rr = i % 2 ? ri : r;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  fillShape(ctx, pts, color);
}

/** Text centred at (x, y) in a rounded font; size in design pixels. */
export function fillTextCentered(ctx, text, x, y, size, color, weight = 700) {
  ctx.font = font(size, weight);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Stroked open curve through quadratic midpoints (for mouths, brows). */
export function strokeCurve(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  if (points.length === 3) {
    ctx.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
  } else {
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Soft radial glow. */
export function glow(ctx, cx, cy, radius, color, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, hexAlpha(color, alpha));
  g.addColorStop(1, hexAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}

/** '#rrggbb' + alpha -> 'rgba(...)'. */
export function hexAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
