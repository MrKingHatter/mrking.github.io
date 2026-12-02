/** animals.js - her dog (unnamed), drawn facing right; the other facing is its exact mirror */
import { PROPS } from './palette.js';
import { fillRoundRect, fillEllipse, fillCircle, fillShape } from './shapes.js';
import { drawSheep } from './props.js';

export const DOG_POSES = ['stand', 'sit', 'carry', 'sleep'];

/** Declared box per pose, facing right, feet at the origin. */
export function dogBox(pose = 'stand') {
  if (pose === 'sleep') return { x0: -52, y0: -40, x1: 52, y1: 3 };
  return { x0: -64, y0: -92, x1: 70, y1: 3 };
}

/**
 * The dog with its feet at (x, y). opts: facing, pose ('stand' | 'sit' | 'carry' = the stolen sheep in its mouth |
 * 'sleep'), t (tail wag, seconds), scale, silhouette.
 */
export function drawDog(ctx, x, y, opts = {}) {
  const { facing = 1, pose = 'stand', t = 0, scale = 1, silhouette = null } = opts;
  const paint = silhouette ? () => silhouette : (c) => c;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (pose === 'sleep') {
    fillEllipse(ctx, 0, -18, 44, 18, paint(PROPS.dog));
    fillEllipse(ctx, 26, -20, 18, 15, paint(PROPS.dog));
    fillEllipse(ctx, 36, -14, 11, 8, paint(PROPS.dogLight));
    fillEllipse(ctx, 18, -26, 8, 12, paint(PROPS.dogShade), 0.5);
    fillEllipse(ctx, -36, -10, 16, 6, paint(PROPS.dogShade), -0.2);
    if (!silhouette) {
      fillShape(ctx, [[22, -22], [27, -19], [32, -22]], PROPS.dogNose);
      fillCircle(ctx, 46, -14, 3, PROPS.dogNose);
    }
    ctx.restore();
    return;
  }
  const wag = Math.sin(t * 14) * 0.35;
  const sit = pose === 'sit';
  // Tail, behind the body.
  ctx.save();
  ctx.translate(-30, sit ? -22 : -46);
  ctx.rotate(-0.9 + wag);
  fillRoundRect(ctx, -4, -30, 9, 32, 4.5, paint(PROPS.dogShade));
  ctx.restore();
  // Legs: four when standing; sitting folds the back legs under a haunch.
  if (sit) {
    fillEllipse(ctx, -16, -16, 22, 16, paint(PROPS.dogShade));
    fillRoundRect(ctx, -30, -10, 26, 10, 5, paint(PROPS.dog));
    for (const lx of [10, 22]) fillRoundRect(ctx, lx - 5, -42, 10, 42, 5, paint(lx === 10 ? PROPS.dogShade : PROPS.dog));
    fillEllipse(ctx, 0, -40, 26, 22, paint(PROPS.dog), -0.9);
  } else {
    for (const [lx, c] of [[-26, PROPS.dogShade], [16, PROPS.dogShade], [-16, PROPS.dog], [26, PROPS.dog]]) {
      fillRoundRect(ctx, lx - 5, -34, 10, 34, 5, paint(c));
    }
    fillEllipse(ctx, 0, -40, 38, 16, paint(PROPS.dog));
  }
  fillEllipse(ctx, sit ? 14 : 22, sit ? -46 : -40, 12, 13, paint(PROPS.dogLight));
  // Head with a snout and a floppy ear.
  const hx = sit ? 22 : 34;
  const hy = sit ? -72 : -60;
  fillCircle(ctx, hx, hy, 17, paint(PROPS.dog));
  fillEllipse(ctx, hx + 15, hy + 5, 12, 8.5, paint(PROPS.dogLight));
  fillEllipse(ctx, hx - 8, hy + 2, 7, 14, paint(PROPS.dogShade), 0.35);
  if (pose === 'carry') drawSheep(ctx, hx + 18, hy + 22, { scale: 0.5, silhouette });
  if (!silhouette) {
    fillCircle(ctx, hx + 26, hy + 2, 3.6, PROPS.dogNose);
    fillCircle(ctx, hx + 6, hy - 4, 2.8, PROPS.dogNose);
    fillCircle(ctx, hx + 5.2, hy - 4.9, 0.9, PROPS.sheep);
  }
  ctx.restore();
}
