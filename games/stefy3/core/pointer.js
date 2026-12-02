/** pointer.js - mouse pointer in design coordinates with per-frame press/release edges, and hit testing */
import { System } from '../../engine/index.js';

const DRAG_START_PX = 6;

/** Point inside a rect `{ x, y, w, h }`. */
export function hitRect(rect, p) {
  return !!rect && p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
}

/** Centre of a rect. */
export function rectCenter(rect) {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

/**
 * Pointer state for the frame: `{ x, y, down, pressed, released, dragging, dragStart }` in design pixels.
 * Presses between frames are buffered so a quick click is never lost. No preventDefault on press or click;
 * the pointer is captured on press so a drag that leaves the canvas still ends.
 */
export class PointerSystem extends System {
  constructor(canvas) {
    super(-800);
    this.canvas = canvas;
    this.x = -1;
    this.y = -1;
    this.down = false;
    this.pressed = false;
    this.released = false;
    this.dragging = false;
    this.dragStart = null;
    this._pressBuf = null;
    this._releaseBuf = false;
    this._hand = false;
    this._move = (e) => this._at(e);
    this._down = (e) => {
      this._at(e);
      this.down = true;
      this._pressBuf = { x: this.x, y: this.y };
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or already-ended pointers cannot be captured; the press still counts.
      }
    };
    this._up = (e) => {
      this._at(e);
      this.down = false;
      this._releaseBuf = true;
    };
  }

  init(world) {
    world.globals.pointer = this;
    this.canvas.addEventListener('pointermove', this._move);
    this.canvas.addEventListener('pointerdown', this._down);
    this.canvas.addEventListener('pointerup', this._up);
    this.canvas.addEventListener('pointercancel', this._up);
  }

  _at(e) {
    const view = this.world?.globals.view;
    if (!view) return;
    const p = view.toDesign(e.clientX, e.clientY);
    this.x = p.x;
    this.y = p.y;
  }

  /** True when the pointer is over `rect`; also asks for the hand cursor this frame. */
  over(rect) {
    const hit = hitRect(rect, this);
    if (hit) this._hand = true;
    return hit;
  }

  /** True on the frame a press starts inside `rect`. */
  clicked(rect) {
    return this.pressed && !!this.dragStart && hitRect(rect, this.dragStart);
  }

  update() {
    const cursor = this._hand ? 'pointer' : 'default';
    if (this.canvas.style.cursor !== cursor) this.canvas.style.cursor = cursor;
    this._hand = false;
    this.pressed = !!this._pressBuf;
    if (this._pressBuf) this.dragStart = this._pressBuf;
    this.released = this._releaseBuf;
    this._pressBuf = null;
    this._releaseBuf = false;
    this.dragging = this.down && !!this.dragStart &&
      Math.hypot(this.x - this.dragStart.x, this.y - this.dragStart.y) > DRAG_START_PX;
  }
}
