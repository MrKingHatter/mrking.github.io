/** greybox.js - the greybox look: boxes on the real layout, labels, the outline on top, and the HUD (replaced at A1) */
import { drawText, textWidth, wrap, LINE_HEIGHT, BUBBLE_MAX_W, BUBBLE_PAD } from '../core/font.js';
import { gradeColor, sumsAt } from './grade.js';

const T = 16;
export const COLORS = {
  grass: '#8fbf6a', path: '#d8c49a', sand: '#ecd9a0', water: '#4a90c8', rock: '#8a8478', wood: '#3f7a4a', cliff: '#9a8a70',
  locked: '#a8b49a', hedge: '#4f8f4a', road: '#7a7a7a', void: '#2a3a2a', thing: '#e0a040', place: '#b09070', person: '#c070c8',
  stefy: '#3a6ad0', mikkel: '#e07a30', outline: '#fff4d6', text: '#2a1f2a', ui: '#f6ecd8', uiDark: '#3a2a34', key: '#c0406a',
  barrier: '#5a8a3a', shadow: '#1a1218',
};

/** Paints the ungraded static layer into an RGBA buffer (rect fills only; no canvas readback). */
export function paintStatic(map, m, extra = []) {
  const W = m.w;
  const H = m.h;
  const buf = new Uint8ClampedArray(W * H * 4);
  const rect = (x, y, w, h, hex) => {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(W, Math.floor(x + w));
    const y1 = Math.min(H, Math.floor(y + h));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const p = (yy * W + xx) * 4;
        buf[p] = r;
        buf[p + 1] = g;
        buf[p + 2] = b;
        buf[p + 3] = 255;
      }
    }
  };
  rect(0, 0, W, H, COLORS.void);
  for (const s of map.SCENERY) rect(s.rect[0] * T, s.rect[1] * T, s.rect[2] * T, s.rect[3] * T, COLORS[s.kind] || COLORS.locked);
  for (const s of map.SCENERY) {
    if (!s.zone) continue;
    for (let y = s.rect[1] * T; y < (s.rect[1] + s.rect[3]) * T; y += 8) {
      for (let x = s.rect[0] * T + ((y / 8) % 2) * 4; x < (s.rect[0] + s.rect[2]) * T; x += 8) rect(x, y, 2, 2, '#6a6a5a');
    }
  }
  for (const r of map.WALK) rect(r.rect[0] * T, r.rect[1] * T, r.rect[2] * T, r.rect[3] * T, COLORS[r.kind] || COLORS.grass);
  for (const z of m.zones.values()) {
    if (z.kind === 'pitch') rect(z.x + 1, z.y + 1, z.w - 2, z.h - 2, '#a6cf7e');
  }
  for (const e of extra) rect(e.x, e.y, e.w, e.h, e.color);
  return buf;
}

export function drawBox(ctx, x, y, w, h, fill, edge = COLORS.shadow) {
  ctx.fillStyle = edge;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, Math.max(0, Math.round(w) - 2), Math.max(0, Math.round(h) - 2));
}

export function label(ctx, text, cx, y, color = COLORS.text) {
  drawText(ctx, text, Math.round(cx - textWidth(text) / 2), y, color);
}

/** A colour graded at a world spot for the current time and lights. */
export function shade(hex, time, lights, x, y) {
  if (time === 'noon') return hex;
  return gradeColor(hex, time, sumsAt(lights, x, y));
}

/** The 1 px warm-white outline of the target, drawn on top of everything (dashed for a zone). */
export function outline(ctx, b, t, dashed = false) {
  const on = Math.sin(t * 6) > -0.4;
  if (!on) return;
  ctx.fillStyle = COLORS.outline;
  const x = Math.round(b.x) - 1;
  const y = Math.round(b.y) - 1;
  const w = Math.round(b.w) + 2;
  const h = Math.round(b.h) + 2;
  if (!dashed) {
    ctx.fillRect(x, y, w, 1);
    ctx.fillRect(x, y + h - 1, w, 1);
    ctx.fillRect(x, y, 1, h);
    ctx.fillRect(x + w - 1, y, 1, h);
    return;
  }
  for (let i = 0; i < w; i += 4) {
    ctx.fillRect(x + i, y, 2, 1);
    ctx.fillRect(x + i, y + h - 1, 2, 1);
  }
  for (let i = 0; i < h; i += 4) {
    ctx.fillRect(x, y + i, 1, 2);
    ctx.fillRect(x + w - 1, y + i, 1, 2);
  }
}

/** A speech bubble at screen (x, y) = its top-left; returns its box. */
export function bubble(ctx, text, x, y, tailX, tailY) {
  const lines = wrap(text);
  const w = Math.min(BUBBLE_MAX_W, Math.max(...lines.map(textWidth)) + BUBBLE_PAD * 2);
  const h = lines.length * LINE_HEIGHT + 4;
  drawBox(ctx, x, y, w, h, COLORS.ui, COLORS.uiDark);
  if (tailX !== undefined) {
    ctx.fillStyle = COLORS.uiDark;
    const tx = Math.max(x + 3, Math.min(x + w - 4, tailX));
    if (tailY > y + h) ctx.fillRect(tx, y + h, 2, Math.min(4, tailY - (y + h)));
  }
  lines.forEach((l, i) => drawText(ctx, l, x + BUBBLE_PAD, y + 1 + i * LINE_HEIGHT, COLORS.text));
  return { x, y, w, h };
}

export function bubbleSize(text) {
  const lines = wrap(text);
  return { w: Math.min(BUBBLE_MAX_W, Math.max(...lines.map(textWidth)) + BUBBLE_PAD * 2), h: lines.length * LINE_HEIGHT + 4, lines };
}

/** A small icon chip (need or thing) with a word. */
export function chip(ctx, x, y, text, fill = COLORS.ui) {
  const w = Math.max(12, textWidth(text) + 6);
  drawBox(ctx, x, y, w, 12, fill, COLORS.uiDark);
  drawText(ctx, text, x + 3, y + 1, COLORS.text);
  return w;
}
