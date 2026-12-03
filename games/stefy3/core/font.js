/** font.js - measures, wraps and draws text with the data font (advance = glyph width + 1, 1 px drop shadow) */
import { GLYPHS, ACCENTS, COMPOSED, LINE_HEIGHT } from '../data/font-data.js';

export { LINE_HEIGHT };
export const BUBBLE_MAX_W = 136;
export const BUBBLE_PAD = 3;
export const BUBBLE_INNER_W = BUBBLE_MAX_W - 2 * BUBBLE_PAD;
export const BUBBLE_MAX_LINES = 3;

const _cache = new Map();

/** The 9-row bitmap (cell rows 0-8) of one character, or null when the font has no glyph for it. */
export function glyphOf(ch) {
  if (_cache.has(ch)) return _cache.get(ch);
  let out = null;
  if (GLYPHS[ch]) {
    out = ['', ''].map(() => '.'.repeat(GLYPHS[ch][0].length)).concat(GLYPHS[ch]);
  } else if (COMPOSED[ch]) {
    const [base, acc] = COMPOSED[ch];
    const g = GLYPHS[base];
    const a = ACCENTS[acc];
    const w = g[0].length;
    const rows = ['', ''].map(() => '.'.repeat(w)).concat(g);
    const off = Math.max(0, Math.floor((w - a[0].length) / 2));
    const top = base === base.toUpperCase() ? 0 : 2;
    for (let r = 0; r < 2; r++) {
      const row = rows[top + r].split('');
      for (let i = 0; i < a[r].length && off + i < w; i++) if (a[r][i] === '#') row[off + i] = '#';
      rows[top + r] = row.join('');
    }
    out = rows;
  }
  _cache.set(ch, out);
  return out;
}

export function hasGlyph(ch) {
  return glyphOf(ch) !== null;
}

/** Pixel width of a single line of text. */
export function textWidth(text) {
  let w = 0;
  for (const ch of text) {
    const g = glyphOf(ch) || glyphOf('?');
    w += g[0].length + 1;
  }
  return Math.max(0, w - 1);
}

/** Greedy word wrap to `maxW` pixels; returns the lines. */
export function wrap(text, maxW = BUBBLE_INNER_W) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? cur + ' ' + word : word;
    if (textWidth(next) <= maxW || !cur) cur = next;
    else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** A bubble's lines: the same count as wrap() gives, wrapped to the narrowest width that keeps that count (a tight box). */
export function bubbleLines(text) {
  const lines = wrap(text);
  if (lines.length < 2) return lines;
  let lo = 1;
  let hi = BUBBLE_INNER_W;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (wrap(text, mid).length <= lines.length) hi = mid;
    else lo = mid + 1;
  }
  return wrap(text, lo);
}

/** Draws one line at (x, y) = the top of the 10-row cell; returns the x after it. */
export function drawText(ctx, text, x, y, color = '#2a1f2a', shadow = null) {
  let cx = Math.round(x);
  const cy = Math.round(y);
  for (const ch of text) {
    const g = glyphOf(ch) || glyphOf('?');
    for (let r = 0; r < g.length; r++) {
      const row = g[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== '#') continue;
        if (shadow) {
          ctx.fillStyle = shadow;
          ctx.fillRect(cx + c, cy + r + 1, 1, 1);
        }
        ctx.fillStyle = color;
        ctx.fillRect(cx + c, cy + r, 1, 1);
      }
    }
    cx += g[0].length + 1;
  }
  return cx;
}
