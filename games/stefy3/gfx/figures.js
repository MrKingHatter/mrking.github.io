/** figures.js - the toy-figure rig: Stefy and Mikkel built from shapes, one facing drawn, the other mirrored */
import { SKIN, HAIR, CLOTHES, FACE } from './palette.js';
import {
  fillRoundRect, fillEllipse, fillCircle, fillCapsule, capsuleEnd, fillShape, strokeCurve, hexAlpha,
} from './shapes.js';

// Units are design pixels; the origin is the point between the feet on the ground, y grows downward.
export const MIKKEL = {
  name: 'mikkel',
  legH: 76, legW: 25, legX: 14,
  shoulderY: -184, bodyTopW: 72, bodyBottomW: 74,
  armLen: 86, armW: 22,
  headR: 46,
  skin: SKIN.mikkel, skinShade: SKIN.mikkelShade,
  sweater: CLOTHES.mikkelSweater, sweaterShade: CLOTHES.mikkelSweaterShade,
  legs: CLOTHES.mikkelLegs, shoes: CLOTHES.mikkelShoes,
  brow: FACE.browLight,
  hair: 'mikkel',
};

export const STEFY = {
  name: 'stefy',
  legH: 58, legW: 23, legX: 13,
  shoulderY: -146, bodyTopW: 62, bodyBottomW: 66,
  armLen: 70, armW: 20,
  headR: 45,
  skin: SKIN.stefy, skinShade: SKIN.stefyShade,
  sweater: CLOTHES.stefySweater, sweaterShade: CLOTHES.stefySweaterShade,
  legs: CLOTHES.stefyLegs, shoes: CLOTHES.stefyShoes,
  brow: FACE.brow,
  hair: 'stefy',
  freckles: true,
};

export const EXPRESSIONS = ['smile', 'smirk', 'mean', 'happy', 'shock'];
export const POSES = ['stand', 'wave', 'cross', 'walk'];

// Per pose, per arm (viewer's left, viewer's right): [shoulder angle, forearm angle], radians, 0 = hanging down,
// positive swings toward +x. The forearm angle is absolute, not relative to the upper arm. An optional third value
// stretches the forearm (folded arms must reach across the chest).
const ARM_POSES = {
  stand: [[-0.2, -0.12], [0.2, 0.12]],
  wave: [[-0.2, -0.12], [1.25, 2.9]],
  cross: [[-0.12, 1.66, 1.75], [0.12, -1.5, 1.75]],
  walk: [[-0.38, -0.2], [0.38, 0.2]],
};

/** Head centre in figure space (also used by layout code to place speech bubbles). */
export function headCenter(spec) {
  return { x: 0, y: spec.shoulderY - spec.headR + 12 };
}

/** Total height in design pixels, hair included. */
export function figureHeight(spec) {
  return -(headCenter(spec).y - spec.headR - 9);
}

/**
 * Draws a figure with its feet at (x, y).
 * @param {object} opts facing 1 (right) or -1 (left), expression, pose, t (seconds, for walk), scale,
 *   silhouette (draw every part in one colour, for shape checks).
 */
export function drawFigure(ctx, spec, x, y, opts = {}) {
  const { facing = 1, expression = 'smile', pose = 'stand', t = 0, scale = 1, silhouette = null } = opts;
  const paint = silhouette ? () => silhouette : (c) => c;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const bob = pose === 'walk' ? Math.abs(Math.sin(t * 8)) * -3 : 0;
  ctx.translate(0, bob);
  const head = headCenter(spec);

  if (spec.hair === 'stefy') drawStefyBackHair(ctx, spec, head, paint);
  drawLegs(ctx, spec, pose, t, paint);
  const [armL, armR] = ARM_POSES[pose] || ARM_POSES.stand;
  drawBody(ctx, spec, paint, silhouette !== null);
  if (spec.hair === 'stefy') drawStefyLocks(ctx, spec, head, paint);
  drawArm(ctx, spec, 1, armR, paint);
  drawArm(ctx, spec, -1, armL, paint);
  fillCircle(ctx, head.x, head.y, spec.headR, paint(spec.skin));
  if (!silhouette) drawFace(ctx, spec, head, expression);
  if (spec.hair === 'stefy') drawStefyFrontHair(ctx, spec, head, paint);
  else drawMikkelHair(ctx, spec, head, paint);
  ctx.restore();
}

function drawLegs(ctx, spec, pose, t, paint) {
  const top = -spec.legH - 4;
  for (const side of [-1, 1]) {
    const lift = pose === 'walk' ? Math.max(0, Math.sin(t * 8 + (side > 0 ? 0 : Math.PI))) * 7 : 0;
    const lx = side * spec.legX;
    fillRoundRect(ctx, lx - spec.legW / 2, top, spec.legW, spec.legH - 2 - lift, spec.legW * 0.42,
      paint(spec.legs));
    fillEllipse(ctx, lx + side * 4 + 3, -7 - lift, spec.legW * 0.7, 8.5, paint(spec.shoes));
  }
}

function bodyPath(ctx, spec) {
  const sy = spec.shoulderY;
  const hy = -spec.legH + 4;
  const tw = spec.bodyTopW / 2;
  const bw = spec.bodyBottomW / 2;
  const rt = 22;
  const rb = 9;
  ctx.beginPath();
  ctx.moveTo(-tw, sy + rt);
  ctx.quadraticCurveTo(-tw, sy, -tw + rt, sy);
  ctx.lineTo(tw - rt, sy);
  ctx.quadraticCurveTo(tw, sy, tw, sy + rt);
  ctx.lineTo(bw, hy - rb);
  ctx.quadraticCurveTo(bw, hy, bw - rb, hy);
  ctx.lineTo(-bw + rb, hy);
  ctx.quadraticCurveTo(-bw, hy, -bw, hy - rb);
  ctx.closePath();
}

function drawBody(ctx, spec, paint, isSilhouette) {
  bodyPath(ctx, spec);
  ctx.fillStyle = paint(spec.sweater);
  ctx.fill();
  if (isSilhouette) return;
  ctx.save();
  bodyPath(ctx, spec);
  ctx.clip();
  const sy = spec.shoulderY;
  const hy = -spec.legH + 4;
  // Soft shadow under the chin gives the head depth without outlines.
  fillEllipse(ctx, 0, sy + 2, spec.bodyTopW * 0.42, 12, hexAlpha(spec.sweaterShade, 0.9));
  if (spec.hair === 'stefy') {
    // Christmas-jumper band: a white zigzag and a row of dots across the chest.
    const y0 = sy + 34;
    const pts = [];
    const w = spec.bodyBottomW;
    for (let i = 0; i <= 12; i++) pts.push([-w / 2 - 4 + i * (w + 8) / 12, y0 + (i % 2 ? -6 : 0)]);
    for (let i = 12; i >= 0; i--) pts.push([-w / 2 - 4 + i * (w + 8) / 12, y0 + 7 + (i % 2 ? -6 : 0)]);
    fillShape(ctx, pts, CLOTHES.stefyKnit);
    for (let i = -2; i <= 2; i++) fillCircle(ctx, i * 12, y0 + 18, 2.2, CLOTHES.stefyKnit);
  } else {
    ctx.fillStyle = CLOTHES.mikkelRib;
    ctx.fillRect(-spec.bodyBottomW, hy - 11, spec.bodyBottomW * 2, 11);
  }
  ctx.restore();
}

function drawArm(ctx, spec, side, [upper, fore, reach = 1], paint) {
  // Sleeves are a shade darker than the body so the arms read as arms, not as a wider torso.
  const px = side * (spec.bodyTopW / 2 - spec.armW * 0.3);
  const py = spec.shoulderY + spec.armW * 0.6;
  const seg = (spec.armLen - spec.armW * 0.4) / 2;
  const color = paint(spec.sweaterShade);
  fillCapsule(ctx, px, py, seg, spec.armW, upper, color);
  const elbow = capsuleEnd(px, py, seg, upper);
  fillCapsule(ctx, elbow.x, elbow.y, seg * reach, spec.armW * 0.94, fore, color);
  const hand = capsuleEnd(elbow.x, elbow.y, seg * reach + spec.armW * 0.15, fore);
  fillCircle(ctx, hand.x, hand.y, spec.armW * 0.5, paint(spec.skin));
}

function drawFace(ctx, spec, head, expression) {
  const fx = head.x + 6;
  const hy = head.y;
  const eyeY = hy + 5;
  const happy = expression === 'happy';
  for (const s of [-1, 1]) {
    const ex = fx + s * 15;
    if (happy) {
      strokeCurve(ctx, [[ex - 5, eyeY + 2], [ex, eyeY - 5], [ex + 5, eyeY + 2]], FACE.eye, 3);
    } else {
      fillEllipse(ctx, ex, eyeY, 4.6, expression === 'shock' ? 7.2 : 6.4, FACE.eye);
      fillCircle(ctx, ex - 1.4, eyeY - 2.6, 1.6, FACE.eyeShine);
    }
    fillEllipse(ctx, fx + s * 25, hy + 18, 7.5, 4.2, hexAlpha(FACE.blush, 0.55));
  }
  if (spec.freckles) {
    for (const s of [-1, 1]) {
      for (const [dx, dy] of [[-3, 0], [2, -2], [3, 3]]) {
        fillCircle(ctx, fx + s * 23 + dx, hy + 12 + dy, 1.1, hexAlpha(FACE.freckle, 0.75));
      }
    }
  }
  const browY = hy - 9;
  if (expression === 'mean') {
    strokeCurve(ctx, [[fx - 22, browY - 4], [fx - 9, browY + 1]], spec.brow, 3.2);
    strokeCurve(ctx, [[fx + 9, browY + 1], [fx + 22, browY - 4]], spec.brow, 3.2);
  } else if (expression === 'shock') {
    strokeCurve(ctx, [[fx - 21, browY - 5], [fx - 15, browY - 9], [fx - 9, browY - 6]], spec.brow, 3);
    strokeCurve(ctx, [[fx + 9, browY - 6], [fx + 15, browY - 9], [fx + 21, browY - 5]], spec.brow, 3);
  }
  const my = hy + 21;
  if (expression === 'smile' || expression === 'happy') {
    strokeCurve(ctx, [[fx - 7, my - 1], [fx, my + 6], [fx + 7, my - 1]], FACE.mouth, 2.6);
  } else if (expression === 'smirk' || expression === 'mean') {
    strokeCurve(ctx, [[fx - 7, my + 2], [fx + 2, my + 4], [fx + 9, my - 3]], FACE.mouth, 2.6);
  } else if (expression === 'shock') {
    fillEllipse(ctx, fx, my + 2, 4.5, 5.5, FACE.mouth);
  }
}

function drawMikkelHair(ctx, spec, head, paint) {
  const r = spec.headR;
  const { x, y } = head;
  // Messy blonde top: a soft cap with a ragged fringe, plus three tufts.
  fillShape(ctx, [
    [x - r - 2, y + 4], [x - r - 3, y - r * 0.55], [x - r * 0.55, y - r - 7], [x + r * 0.05, y - r - 10],
    [x + r * 0.62, y - r - 6], [x + r + 3, y - r * 0.5], [x + r + 2, y + 2],
    [x + r * 0.8, y - r * 0.22], [x + r * 0.5, y - r * 0.44], [x + r * 0.2, y - r * 0.3],
    [x - r * 0.15, y - r * 0.48], [x - r * 0.5, y - r * 0.32], [x - r * 0.82, y - r * 0.12],
  ], paint(HAIR.mikkel), true);
  fillShape(ctx, [[x - r * 0.42, y - r - 2], [x - r * 0.3, y - r - 18], [x - r * 0.08, y - r - 4]],
    paint(HAIR.mikkel), true);
  fillShape(ctx, [[x - r * 0.05, y - r - 6], [x + r * 0.16, y - r - 21], [x + r * 0.34, y - r - 5]],
    paint(HAIR.mikkel), true);
  fillShape(ctx, [[x + r * 0.32, y - r - 4], [x + r * 0.6, y - r - 14], [x + r * 0.66, y - r * 0.82]],
    paint(HAIR.mikkel), true);
}

function stefyHairBottom(spec) {
  return spec.shoulderY + 58;
}

function drawStefyBackHair(ctx, spec, head, paint) {
  const r = spec.headR;
  const { x, y } = head;
  const sy = spec.shoulderY;
  const b = stefyHairBottom(spec);
  // Long wavy dark hair falling behind the shoulders to mid-back; scalloped ends.
  fillShape(ctx, [
    [x, y - r - 9], [x + r * 0.75, y - r * 0.85], [x + r + 9, y - r * 0.1], [x + r + 8, y + r * 0.6],
    [x + r + 1, sy + 8], [x + r + 6, sy + 30], [x + r + 2, b - 6],
    [x + r * 0.62, b + 4], [x + r * 0.3, b - 6], [x, b + 3], [x - r * 0.3, b - 6], [x - r * 0.62, b + 4],
    [x - r - 2, b - 6], [x - r - 6, sy + 30], [x - r - 1, sy + 8],
    [x - r - 8, y + r * 0.6], [x - r - 9, y - r * 0.1], [x - r * 0.75, y - r * 0.85],
  ], paint(HAIR.stefyShade), true);
}

function drawStefyFrontHair(ctx, spec, head, paint) {
  const r = spec.headR;
  const { x, y } = head;
  // Crown and a side-swept fringe, parted on her right (viewer's left).
  fillShape(ctx, [
    [x - r - 4, y + 8], [x - r - 5, y - r * 0.5], [x - r * 0.6, y - r - 8], [x - r * 0.1, y - r - 10],
    [x + r * 0.55, y - r - 7], [x + r + 5, y - r * 0.45], [x + r + 5, y + 10],
    [x + r * 0.86, y - r * 0.05], [x + r * 0.6, y - r * 0.3], [x + r * 0.2, y - r * 0.42],
    [x - r * 0.2, y - r * 0.5], [x - r * 0.48, y - r * 0.62], [x - r * 0.7, y - r * 0.3],
    [x - r * 0.86, y - r * 0.05],
  ], paint(HAIR.stefy), true);
}

function drawStefyLocks(ctx, spec, head, paint) {
  const r = spec.headR;
  const { x, y } = head;
  const sy = spec.shoulderY;
  // Two wavy locks falling in front of the shoulders.
  for (const s of [-1, 1]) {
    const x0 = x + s * (r - 1);
    fillShape(ctx, [
      [x0 - s * 10, y - 6], [x0 + s * 7, y - 10], [x0 + s * 12, y + r * 0.5], [x0 + s * 6, sy + 4],
      [x0 + s * 13, sy + 22], [x0 + s * 6, sy + 42], [x0 - s * 4, sy + 38], [x0 - s * 1, sy + 20],
      [x0 - s * 7, sy + 2], [x0 - s * 3, y + r * 0.55],
    ], paint(HAIR.stefy), true);
  }
}
