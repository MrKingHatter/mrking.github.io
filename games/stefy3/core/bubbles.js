/** bubbles.js - word-wrapped speech bubbles (at most 3 lines in a declared box), name tags and canvas buttons */
import { SHARED, CLOTHES } from '../gfx/palette.js';
import { fillRoundRect, roundRect, hexAlpha } from '../gfx/shapes.js';
import { figureHeight } from '../gfx/figures.js';
import { TEXT, font, fontVersion } from './layout.js';
import { hitRect } from './pointer.js';

export const MAX_LINES = 3;
export const AMBIENT_MIN_S = 2.5;
export const READ_CHARS_PER_S = 8;

const NAME_COLOR = { Mikkel: CLOTHES.mikkelSweater, Stefy: SHARED.name };

/** The point a speaker's bubble points at: just above the head of a figure standing at `at`. */
export function headAnchor(spec, at) {
  return { x: at.x, y: at.y - figureHeight(spec) - 4 };
}

/**
 * Splits `text` into lines no wider than `maxWidth` in the context's current font.
 * @returns {{ lines: string[], overflow: boolean, wideWord: boolean }}
 */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  let wideWord = false;
  for (const w of words) {
    if (ctx.measureText(w).width > maxWidth) wideWord = true;
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return { lines, overflow: lines.length > MAX_LINES, wideWord };
}

/** How long an ambient line stays: max(2.5 s, characters / 8 per second). */
export function dwellTime(text) {
  return Math.max(AMBIENT_MIN_S, text.length / READ_CHARS_PER_S);
}

/** The ambient lines that still fit the moment: a line with `until: <step id>` stops once that step is reached. */
export function ambientPool(pool, steps, si) {
  return pool.filter(l => !l.until || si < steps.findIndex(s => s.id === l.until));
}

/** Wraps a line for a text box; the inner width is the box width minus padding. */
export function layoutLine(ctx, text, box) {
  ctx.save();
  ctx.font = font(TEXT.line.size, 600);
  const r = wrapText(ctx, text, box.w - TEXT.line.padX * 2);
  ctx.restore();
  return r;
}

/** Bubble height for a number of lines. */
export function bubbleHeight(lines) {
  return TEXT.line.padTop + lines * TEXT.line.lineH + TEXT.line.padBottom - 6;
}

const boxArea = bx => ({ x: bx.x, y: bx.y, w: bx.w, h: bubbleHeight(bx.lines || MAX_LINES) });
const rectsOverlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * The bubbles on screen. Needed lines stay until clicked (or cleared); ambient lines leave after their dwell.
 * Line: `{ speaker: 'Mikkel' | 'Stefy', text, kind: 'self' | 'say' | 'hint' | 'ambient', needed }`.
 */
export class Bubbles {
  constructor({ onShow = null } = {}) {
    this.items = [];
    this._onShow = onShow;
    this._seq = 0;
  }

  /**
   * Shows a line in `box`, pointing at `anchor`; replaces whatever that box showed, and any hint or aside whose box
   * overlaps it (newest wins; a needed line is never dropped). Returns its id.
   */
  say(line, box, anchor) {
    const nb = boxArea(box);
    this.items = this.items.filter(b => b.box !== box &&
      !((b.line.kind === 'hint' || !b.needed) && rectsOverlap(boxArea(b.box), nb)));
    const id = ++this._seq;
    const needed = line.needed ?? line.kind !== 'ambient';
    this.items.push({ id, line, box, anchor, needed, age: 0, dwell: dwellTime(line.text), wrap: null, ver: -1 });
    if (this._onShow) this._onShow(line);
    return id;
  }

  has(id) {
    return this.items.some(b => b.id === id);
  }

  clear(id) {
    this.items = this.items.filter(b => b.id !== id);
  }

  clearAll() {
    this.items = [];
  }

  /** Drops every hint bubble (its mishap or step is over; the next nudge brings a fresh one). */
  clearHints() {
    this.items = this.items.filter(b => b.line.kind !== 'hint');
  }

  /** The topmost needed bubble, if any. */
  needed() {
    return [...this.items].reverse().find(b => b.needed) || null;
  }

  update(dt) {
    for (const b of this.items) b.age += dt;
    this.items = this.items.filter(b => b.needed || b.age < b.dwell);
  }

  /** Bubble rect (after wrapping). */
  rectOf(b, ctx) {
    this._wrap(b, ctx);
    const lines = Math.min(b.wrap.lines.length, MAX_LINES);
    return { x: b.box.x, y: b.box.y, w: b.box.w, h: bubbleHeight(lines) };
  }

  /** Consumes a press on a bubble; returns the bubble or null. */
  press(p, ctx) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const b = this.items[i];
      if (hitRect(this.rectOf(b, ctx), p)) {
        this.items.splice(i, 1);
        return b;
      }
    }
    return null;
  }

  _wrap(b, ctx) {
    if (b.wrap && b.ver === fontVersion()) return;
    b.wrap = layoutLine(ctx, b.line.text, b.box);
    b.ver = fontVersion();
  }

  draw(ctx, t = 0) {
    for (const b of this.items) drawLineBubble(ctx, this.rectOf(b, ctx), b, t);
  }
}

function drawLineBubble(ctx, r, b, t) {
  const { line } = b;
  const L = TEXT.line;
  const fadeIn = Math.min(1, b.age / 0.15);
  const fadeOut = b.needed ? 1 : Math.min(1, (b.dwell - b.age) / 0.3);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
  if (b.anchor) {
    const tx = Math.min(Math.max(b.anchor.x, r.x + 28), r.x + r.w - 28);
    const below = b.anchor.y > r.y + r.h;
    const ey = below ? r.y + r.h : r.y;
    const tipY = below ? Math.min(b.anchor.y, ey + 26) : Math.max(b.anchor.y, ey - 26);
    ctx.beginPath();
    ctx.moveTo(tx - 11, ey);
    ctx.lineTo(tx + (b.anchor.x - tx) * 0.25, tipY);
    ctx.lineTo(tx + 11, ey);
    ctx.closePath();
    ctx.fillStyle = hexAlpha(SHARED.bubble, 0.97);
    ctx.fill();
  }
  fillRoundRect(ctx, r.x, r.y, r.w, r.h, 16, hexAlpha(SHARED.bubble, 0.97));
  if (line.kind === 'hint') {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = hexAlpha(SHARED.name, 0.55);
    roundRect(ctx, r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3, 15);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(L.nameSize, 800);
  ctx.fillStyle = NAME_COLOR[line.speaker] || SHARED.ink;
  ctx.fillText(line.speaker, r.x + L.padX, r.y + 24);
  ctx.font = font(L.size, 600);
  ctx.fillStyle = SHARED.bubbleText;
  b.wrap.lines.slice(0, MAX_LINES).forEach((text, i) => {
    ctx.fillText(text, r.x + L.padX, r.y + L.padTop + 14 + i * L.lineH);
  });
  if (b.needed) {
    // A small bobbing marker: click the bubble to go on.
    const by = r.y + r.h - 14 + Math.sin(t * 5) * 2;
    ctx.fillStyle = hexAlpha(SHARED.ink, 0.45);
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 24, by - 4);
    ctx.lineTo(r.x + r.w - 14, by - 4);
    ctx.lineTo(r.x + r.w - 19, by + 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A pill button with a centred label; `hover` lifts it a little. */
export function drawButton(ctx, rect, label, { hover = false, color = SHARED.name, textColor = SHARED.badge } = {}) {
  const lift = hover ? 2 : 0;
  fillRoundRect(ctx, rect.x, rect.y + 3, rect.w, rect.h, rect.h / 2, hexAlpha(SHARED.ink, 0.35));
  fillRoundRect(ctx, rect.x, rect.y - lift, rect.w, rect.h, rect.h / 2, color);
  ctx.save();
  ctx.font = font(TEXT.buttonSize, 800);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 - lift + 1);
  ctx.restore();
}
