/** hints.js - idle nudge and pointer arrow (idle = time since the last step progress) and the "ask Stefy" button */
import { SHARED } from '../gfx/palette.js';
import { hexAlpha } from '../gfx/shapes.js';
import { drawButton } from './bubbles.js';

/**
 * Idle tracking for one step at a time. `progress()` is called only when a step moves on; clicks that change
 * nothing do not reset it. The nudge is due once per idle stretch; the arrow shows from `arrowAt`.
 */
export class Hints {
  constructor({ nudgeAt, arrowAt }) {
    this.nudgeAt = nudgeAt;
    this.arrowAt = arrowAt;
    this.idle = 0;
    this._nudged = false;
  }

  progress() {
    this.idle = 0;
    this._nudged = false;
  }

  update(dt) {
    this.idle += dt;
  }

  /** True once per idle stretch when the nudge line should be said. */
  takeNudge() {
    if (this._nudged || this.idle < this.nudgeAt) return false;
    this._nudged = true;
    return true;
  }

  get arrowOn() {
    return this.idle >= this.arrowAt;
  }
}

/** A bouncing arrow pointing down at `target` ({ x, y }, the tip). */
export function drawHintArrow(ctx, target, t) {
  const bounce = Math.abs(Math.sin(t * 4)) * 10;
  const x = target.x;
  const y = target.y - 8 - bounce;
  ctx.save();
  ctx.fillStyle = hexAlpha(SHARED.ink, 0.35);
  arrowPath(ctx, x + 2, y + 3);
  ctx.fill();
  ctx.fillStyle = SHARED.duckCrown;
  arrowPath(ctx, x, y);
  ctx.fill();
  ctx.restore();
}

function arrowPath(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 18, y - 22);
  ctx.lineTo(x - 7, y - 22);
  ctx.lineTo(x - 7, y - 46);
  ctx.lineTo(x + 7, y - 46);
  ctx.lineTo(x + 7, y - 22);
  ctx.lineTo(x + 18, y - 22);
  ctx.closePath();
}

/** The "ask Stefy" button. */
export function drawAskButton(ctx, rect, label, hover) {
  drawButton(ctx, rect, label, { hover, color: SHARED.badge, textColor: SHARED.name });
}
