/** greybox.js - the greybox look: boxes on the real layout, labels, the outline on top, and the HUD (replaced at A1) */
import { drawText, textWidth, bubbleLines, LINE_HEIGHT, BUBBLE_MAX_W, BUBBLE_PAD } from '../core/font.js';
import { gradeColor, sumsAt } from './grade.js';
import { getArt, spriteCanvas } from './art.js';
import { PALETTE } from './palette.js';

const T = 16;
export const COLORS = {
  grass: '#8fbf6a', path: '#d8c49a', sand: '#ecd9a0', water: '#4a90c8', rock: '#8a8478', wood: '#3f7a4a', cliff: '#9a8a70',
  locked: '#a8b49a', hedge: '#4f8f4a', road: '#7a7a7a', void: '#2a3a2a', thing: '#e0a040', place: '#b09070', person: '#c070c8',
  stefy: '#3a6ad0', mikkel: '#e07a30', outline: '#fff4d6', text: '#2a1f2a', ui: '#f6ecd8', uiDark: '#3a2a34', key: '#c0406a',
  barrier: '#5a8a3a', shadow: '#1a1218',
};

/**
 * Paints the ungraded static layer into an RGBA buffer (rect fills only; no canvas readback). ground(kind), when given,
 * returns the ground art for a kind ({ pixels(x0, y0, w, h) }) or null; a kind with art is filled from its pixels.
 */
export function paintStatic(map, m, extra = [], ground = null) {
  const W = m.w;
  const H = m.h;
  // a ground art that composes the whole map (gfx/ground.js) paints it at once: its kinds' borders wobble across tiles
  const whole = ground ? ground('void') : null;
  if (whole?.compose && !extra.length) return whole.compose(map, m);
  const buf = new Uint8ClampedArray(W * H * 4);
  const rect = (x, y, w, h, hex, kind = null) => {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(W, Math.floor(x + w));
    const y1 = Math.min(H, Math.floor(y + h));
    const art = kind && ground ? ground(kind) : null;
    if (art && x1 > x0 && y1 > y0) {
      const px = art.pixels(x0, y0, x1 - x0, y1 - y0);
      for (let yy = y0; yy < y1; yy++) buf.set(px.subarray((yy - y0) * (x1 - x0) * 4, (yy - y0 + 1) * (x1 - x0) * 4), (yy * W + x0) * 4);
      return;
    }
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
  rect(0, 0, W, H, COLORS.void, 'void');
  for (const s of map.SCENERY) rect(s.rect[0] * T, s.rect[1] * T, s.rect[2] * T, s.rect[3] * T, COLORS[s.kind] || COLORS.locked, s.kind);
  for (const s of map.SCENERY) {
    if (!s.zone) continue;
    for (let y = s.rect[1] * T; y < (s.rect[1] + s.rect[3]) * T; y += 8) {
      for (let x = s.rect[0] * T + ((y / 8) % 2) * 4; x < (s.rect[0] + s.rect[2]) * T; x += 8) rect(x, y, 2, 2, '#6a6a5a');
    }
  }
  for (const r of map.WALK) rect(r.rect[0] * T, r.rect[1] * T, r.rect[2] * T, r.rect[3] * T, COLORS[r.kind] || COLORS.grass, r.kind || 'grass');
  for (const z of m.zones.values()) {
    if (z.kind === 'pitch') rect(z.x + 1, z.y + 1, z.w - 2, z.h - 2, '#a6cf7e', 'pitch');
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

/** A ui frame of a kind ('bubble', 'chip', 'panel', 'keybar', ...): its art ('ui:<kind>') when drawn, else the box. */
export function uiBox(ctx, kind, x, y, w, h, fill, edge = COLORS.shadow) {
  const a = getArt('ui:' + kind);
  if (a?.draw) return a.draw(ctx, Math.round(x), Math.round(y), Math.round(w), Math.round(h), fill);
  const s = a?.frames?.[0];
  const c = s ? spriteCanvas(s) : null;
  if (!c) return drawBox(ctx, x, y, w, h, fill, edge);
  nineSlice(ctx, c, s.w, s.h, a.border || 3, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

const hexOf = (n) => '#' + n.toString(16).padStart(6, '0');
/** The sample's light ui ink (UI_TEXT, UI_KEY), for text on the drawn frames, which are dark like the sample's chips. */
export const INK_LIGHT = Object.freeze({ text: hexOf(PALETTE.UI_TEXT), key: hexOf(PALETTE.UI_KEY) });
const INK_DARK = Object.freeze({ text: COLORS.text, key: COLORS.key });
/** Dark ink for the paper frames (guest book, polaroid, album): the key in brick red T3, 4.85:1 on the paper P0. */
export const INK_PAPER = Object.freeze({ text: COLORS.text, key: hexOf(PALETTE.T3) });

/** The text and key colours for text inside a frame of a kind: light on its art, the greybox's dark ink on its box. */
export function inkOf(kind) {
  return getArt('ui:' + kind) ? INK_LIGHT : INK_DARK;
}

/** A frame sprite stretched to w x h by its nine parts (corners kept, edges and middle stretched). */
function nineSlice(ctx, c, sw, sh, b, x, y, w, h) {
  const xs = [[0, b, x, b], [b, sw - 2 * b, x + b, w - 2 * b], [sw - b, b, x + w - b, b]];
  const ys = [[0, b, y, b], [b, sh - 2 * b, y + b, h - 2 * b], [sh - b, b, y + h - b, b]];
  for (const [sy, shh, dy, dh] of ys) {
    for (const [sx, sww, dx, dw] of xs) if (sww > 0 && shh > 0 && dw > 0 && dh > 0) ctx.drawImage(c, sx, sy, sww, shh, dx, dy, dw, dh);
  }
}

/** The icon sprite drawn for a name ('icon:<name>', lower case), or null. */
export function iconArt(name) {
  if (!name) return null;
  return getArt('icon:' + String(name).toLowerCase())?.frames?.[0] || null;
}

/** Draws a name's icon at (x, y); returns its width, 0 when it has no art. */
export function drawIcon(ctx, name, x, y) {
  const s = iconArt(name);
  const c = s ? spriteCanvas(s) : null;
  if (!c) return 0;
  ctx.drawImage(c, Math.round(x), Math.round(y));
  return s.w;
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

// a speaker's face portrait on the bubble's left edge (Round 16 E, after Buddy Simulator 1984's dialog portraits): 10 x 10
// art and a 2 px gap before the text
const BUBBLE_FACE_W = 12;

/** A speech bubble at screen (x, y) = its top-left, with the speaker's face (`face`: an 'icon:face-<id>' id) at its left; returns its box. */
export function bubble(ctx, text, x, y, tailX, tailY, face = null, hint = false) {
  const { w, h, lines, fw } = bubbleSize(text, face);
  // an H hint wears the hint chips' gold frame, so it never reads as his own line (blind d2-1)
  uiBox(ctx, hint ? 'hint' : 'bubble', x, y, w, h, hint ? '#ffe9a8' : COLORS.ui, COLORS.uiDark);
  const fs = fw ? getArt('icon:face-' + face)?.frames?.[0] : null;
  const fc = fs ? spriteCanvas(fs) : null;
  if (fc) ctx.drawImage(fc, x + 2, y + Math.floor((h - fs.h) / 2));
  if (tailX !== undefined) {
    ctx.fillStyle = COLORS.uiDark;
    const tx = Math.max(x + 3, Math.min(x + w - 4, tailX));
    const tail = getArt('ui:tail');
    if (tailY > y + h && tail?.draw) tail.draw(ctx, tx, y + h - 1, tailY);
    else if (tailY > y + h) ctx.fillRect(tx, y + h, 2, Math.min(4, tailY - (y + h)));
  }
  const ink = inkOf(hint ? 'hint' : 'bubble').text;
  const ty = y + 1 + Math.floor((h - (lines.length * LINE_HEIGHT + 3)) / 2);
  lines.forEach((l, i) => drawText(ctx, l, x + fw + BUBBLE_PAD, ty + i * LINE_HEIGHT, ink));
  return { x, y, w, h };
}

/** A bubble's size for its text; with a face (that has art) it is BUBBLE_FACE_W wider and at least the face's height. */
export function bubbleSize(text, face = null) {
  const lines = bubbleLines(text);
  const fw = face && getArt('icon:face-' + face) ? BUBBLE_FACE_W : 0;
  const h = Math.max(lines.length * LINE_HEIGHT + 3, fw ? 12 : 0);
  return { w: Math.min(BUBBLE_MAX_W, Math.max(...lines.map(textWidth)) + BUBBLE_PAD * 2) + fw, h, lines, fw };
}

/**
 * A small icon chip (need or thing) with a word; with icon art for `icon` the icon goes before the word. kind: the frame
 * ('chip', or 'bag' for the bag and stars).
 */
export function chip(ctx, x, y, text, fill = COLORS.ui, icon = null, kind = 'chip') {
  const ic = iconArt(icon);
  const iw = ic ? ic.w + 2 : 0;
  const w = Math.max(12, textWidth(text) + 6 + iw);
  uiBox(ctx, kind, x, y, w, 12, fill, COLORS.uiDark);
  if (ic) drawIcon(ctx, icon, x + 3, y + Math.floor((12 - ic.h) / 2));
  drawText(ctx, text, x + 3 + iw, y + 1, inkOf(kind).text);
  return w;
}
