/** talk.js - the radial reply wheel: 2-4 options around a centre in one half; every option moves the talk on */
import { SHARED } from '../gfx/palette.js';
import { fillRoundRect, fillCircle, hexAlpha } from '../gfx/shapes.js';
import { TEXT, font } from './layout.js';
import { hitRect } from './pointer.js';

export const SLOT_W = 230;
export const SLOT_H = 46;
const RX = 132;
const RY = 82;

// Slot angles (degrees, 0 = right, 90 = down) per option count.
const ANGLES = { 2: [180, 0], 3: [-90, 150, 30], 4: [-90, 180, 0, 90] };

/** Slot rects for `n` options around `center`. */
export function wheelSlots(center, n) {
  return (ANGLES[n] || ANGLES[4]).slice(0, n).map(a => {
    const r = a * Math.PI / 180;
    const cx = center.x + Math.cos(r) * RX;
    const cy = center.y + Math.sin(r) * RY;
    return { x: Math.round(cx - SLOT_W / 2), y: Math.round(cy - SLOT_H / 2), w: SLOT_W, h: SLOT_H };
  });
}

/** The reply wheel. `open(options, center)`; `press(pointer)` returns the picked option's index or -1. */
export class Wheel {
  constructor() {
    this.options = null;
    this.slots = [];
    this.center = null;
    this.openedAt = 0;
  }

  get isOpen() {
    return !!this.options;
  }

  open(options, center, now = 0) {
    this.options = options;
    this.center = center;
    this.slots = wheelSlots(center, options.length);
    this.openedAt = now;
  }

  close() {
    this.options = null;
    this.slots = [];
  }

  /** Removes one option (a wrong nickname guess) and lays the rest out again. */
  remove(i) {
    this.options = this.options.filter((_, k) => k !== i);
    this.slots = wheelSlots(this.center, this.options.length);
  }

  press(pointer) {
    if (!this.options || !pointer.pressed) return -1;
    return this.slots.findIndex(s => pointer.clicked(s));
  }

  draw(ctx, pointer, now) {
    if (!this.options) return;
    const k = Math.min(1, (now - this.openedAt) / 0.18);
    ctx.save();
    ctx.globalAlpha = k;
    fillCircle(ctx, this.center.x, this.center.y, 30, hexAlpha(SHARED.bubble, 0.9));
    fillCircle(ctx, this.center.x, this.center.y, 10, hexAlpha(SHARED.name, 0.7));
    this.slots.forEach((s, i) => {
      const hover = pointer && pointer.over(s);
      const lift = hover ? 2 : 0;
      ctx.strokeStyle = hexAlpha(SHARED.bubble, 0.6);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.center.x, this.center.y);
      ctx.lineTo(s.x + s.w / 2, s.y + s.h / 2);
      ctx.stroke();
      fillRoundRect(ctx, s.x, s.y + 3, s.w, s.h, s.h / 2, hexAlpha(SHARED.ink, 0.3));
      fillRoundRect(ctx, s.x, s.y - lift, s.w, s.h, s.h / 2, hover ? SHARED.badge : SHARED.bubble);
      ctx.font = font(TEXT.wheelSize, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = SHARED.bubbleText;
      ctx.fillText(this.options[i].text, s.x + s.w / 2, s.y + s.h / 2 - lift + 1);
    });
    ctx.restore();
  }
}

/** True when the press hit any slot (for "clicks that land on the wheel"). */
export function onWheel(wheel, p) {
  return wheel.slots.some(s => hitRect(s, p));
}
