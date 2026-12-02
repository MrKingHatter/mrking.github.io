/** camera.js - the call's webcams: drag an item into your own frame to show it; the other half gets a picture card */
import { hitRect } from './pointer.js';

/** Fraction (0..1) of rect `a` that lies inside rect `b`. */
export function coverage(a, b) {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return a.w * a.h > 0 ? (w * h) / (a.w * a.h) : 0;
}

/** Moves rect `r` (by its position) so it lies fully inside `frame` (when it fits). */
export function clampInto(r, frame) {
  return {
    ...r,
    x: Math.min(frame.x + frame.w - r.w, Math.max(frame.x, r.x)),
    y: Math.min(frame.y + frame.h - r.h, Math.max(frame.y, r.y)),
  };
}

/**
 * Show: one drag at a time. `begin(pointer, items)` picks up an item whose rect is under the press; `end` drops
 * it: inside the half's own frame it is shown (returned with its new rect), anywhere else it goes back.
 */
export class CameraShow {
  constructor() {
    this.drag = null;
    this.shown = [];
  }

  reset() {
    this.drag = null;
    this.shown = [];
  }

  /** Starts dragging the first of `items` ({ id, rect }) under the pointer's press point. */
  begin(pointer, items) {
    if (!pointer.pressed || !pointer.dragStart) return null;
    const it = items.find(i => hitRect(i.rect, pointer.dragStart));
    if (!it) return null;
    this.drag = { id: it.id, rect: it.rect, dx: pointer.dragStart.x - it.rect.x, dy: pointer.dragStart.y - it.rect.y };
    return it;
  }

  /** The dragged item's rect at the pointer. */
  dragRect(pointer) {
    if (!this.drag) return null;
    return { ...this.drag.rect, x: pointer.x - this.drag.dx, y: pointer.y - this.drag.dy };
  }

  /** On release (or a press that already ended): shown = the pointer is inside `frame`. Returns { id, shown, rect } or null. */
  end(pointer, frame) {
    if (!this.drag || (!pointer.released && pointer.down)) return null;
    const r = this.dragRect(pointer);
    const shown = hitRect(frame, pointer);
    const out = { id: this.drag.id, shown, rect: shown ? clampInto(r, frame) : this.drag.rect };
    if (shown) this.shown.push(out);
    this.drag = null;
    return out;
  }
}
