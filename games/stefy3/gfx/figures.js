/** figures.js - the toy-figure rig: Stefy, Mikkel and her family built from shapes, one facing drawn, the other mirrored */
import { SKIN, HAIR, CLOTHES, FACE } from './palette.js';
import {
  fillRoundRect, fillEllipse, fillCircle, fillCapsule, capsuleEnd, fillShape, strokeCurve, hexAlpha, traceShape,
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

// Mikkel dressed for the night train and the snowy street (doors 5 and 6): coat and his blue scarf.
export const MIKKEL_COAT = {
  ...MIKKEL,
  name: 'mikkel-coat',
  sweater: CLOTHES.mikkelCoat, sweaterShade: CLOTHES.mikkelCoatShade,
  pattern: 'coat', scarf: CLOTHES.mikkelScarf,
};

// Her family (door 6) and the conductor (door 5): the same rig, simpler, told apart by height, hair and clothes.
export const DAD = {
  name: 'dad',
  legH: 68, legW: 25, legX: 14,
  shoulderY: -166, bodyTopW: 76, bodyBottomW: 80,
  armLen: 80, armW: 22,
  headR: 44,
  skin: SKIN.dad, skinShade: SKIN.dad,
  sweater: CLOTHES.dadCardigan, sweaterShade: CLOTHES.dadCardiganShade,
  legs: CLOTHES.dadLegs, shoes: CLOTHES.dadShoes,
  brow: HAIR.dadShade,
  hair: 'dad', pattern: 'collar', glasses: true, moustache: true,
};

export const BROTHER = {
  name: 'brother',
  legH: 78, legW: 26, legX: 15,
  shoulderY: -190, bodyTopW: 80, bodyBottomW: 80,
  armLen: 88, armW: 23,
  headR: 45,
  skin: SKIN.brother, skinShade: SKIN.brother,
  sweater: CLOTHES.brotherHoodie, sweaterShade: CLOTHES.brotherHoodieShade,
  legs: CLOTHES.brotherLegs, shoes: CLOTHES.brotherShoes,
  brow: HAIR.brother,
  hair: 'brother', pattern: 'hoodie', beard: true,
};

export const NONNA = {
  name: 'nonna',
  legH: 46, legW: 21, legX: 12,
  shoulderY: -128, bodyTopW: 62, bodyBottomW: 68,
  armLen: 62, armW: 19,
  headR: 42,
  skin: SKIN.nonna, skinShade: SKIN.nonna,
  sweater: CLOTHES.nonnaCardigan, sweaterShade: CLOTHES.nonnaCardiganShade,
  legs: CLOTHES.nonnaLegs, shoes: CLOTHES.nonnaShoes,
  brow: HAIR.nonnaShade,
  hair: 'nonna', pattern: 'cardigan', glasses: true, skirt: CLOTHES.nonnaSkirt,
};

export const CONDUCTOR = {
  name: 'conductor',
  legH: 72, legW: 25, legX: 14,
  shoulderY: -172, bodyTopW: 74, bodyBottomW: 74,
  armLen: 82, armW: 22,
  headR: 45,
  skin: SKIN.conductor, skinShade: SKIN.conductor,
  sweater: CLOTHES.conductorCoat, sweaterShade: CLOTHES.conductorCoatShade,
  legs: CLOTHES.conductorLegs, shoes: CLOTHES.conductorShoes,
  brow: HAIR.conductor,
  hair: 'conductor', pattern: 'uniform',
};

export const EXPRESSIONS = ['smile', 'smirk', 'mean', 'happy', 'shock'];
export const POSES = ['stand', 'wave', 'cross', 'walk'];
// Added at M1b for the doors: suspicious (door 5) and Nonna Rosa's knowing look (door 6).
export const NEW_EXPRESSIONS = ['sus', 'knowing'];
// hold = hands together in front (parcel, plate); roll = hands cupped at the chest (dough, wrapping, weaving);
// point = one arm out (door 3); cheer = both arms up (fireworks, the almond).
export const NEW_POSES = ['hold', 'roll', 'point', 'cheer'];
export const ALL_POSES = [...POSES, ...NEW_POSES];

// Per pose, per arm (viewer's left, viewer's right): [shoulder angle, forearm angle], radians, 0 = hanging down,
// positive swings toward +x. The forearm angle is absolute, not relative to the upper arm. An optional third value
// stretches the forearm (folded arms must reach across the chest).
const ARM_POSES = {
  stand: [[-0.2, -0.12], [0.2, 0.12]],
  wave: [[-0.2, -0.12], [1.25, 2.9]],
  cross: [[-0.12, 1.66, 1.75], [0.12, -1.5, 1.75]],
  walk: [[-0.38, -0.2], [0.38, 0.2]],
  hold: [[-0.1, 1.05], [0.1, -1.05]],
  roll: [[-0.25, 1.85], [0.25, -1.85]],
  point: [[-0.2, -0.12], [1.35, 1.25]],
  cheer: [[-2.5, -2.85], [2.5, 2.85]],
};

/** Arm angles for a pose at time t, blended from another pose by k (0 = from, 1 = pose) for in-between frames. */
function armsFor(pose, t, from, k) {
  const arms = (name) => {
    const a = (ARM_POSES[name] || ARM_POSES.stand).map(arm => [...arm]);
    if (name === 'roll') {
      const w = Math.sin(t * 10) * 0.14;
      a[0][1] += w;
      a[1][1] += w;
    }
    return a;
  };
  const to = arms(pose);
  if (!from || k >= 1) return to;
  const a = arms(from);
  return to.map((arm, i) => arm.map((v, j) => a[i][j] + (v - a[i][j]) * k));
}

/**
 * Declared box per figure and pose, in figure space facing right: { x0, y0, x1, y1 }. The bounds check in the
 * gallery harness requires every drawn pixel inside it (wide poses declare wider boxes).
 */
export function figureBox(spec, pose = 'stand') {
  const half = Math.max(spec.headR + 14, spec.bodyBottomW / 2 + spec.armW + 10);
  const top = headCenter(spec).y - spec.headR - 26;
  const box = { x0: -half, y0: top, x1: half, y1: 4 };
  if (pose === 'wave') box.x1 = half + spec.armLen * 0.55;
  if (pose === 'point') box.x1 = spec.bodyTopW / 2 + spec.armLen + 12;
  if (pose === 'cheer') {
    box.x0 = -spec.bodyTopW / 2 - spec.armLen - 12;
    box.x1 = -box.x0;
    box.y0 = Math.min(top, spec.shoulderY - spec.armLen - 12);
  }
  return box;
}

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
 *   silhouette (draw every part in one colour, for shape checks), from + k (blend the arms from another pose,
 *   0..1, for in-between frames), rim (Stefy's stefyShine hair rim, for dark plates).
 */
export function drawFigure(ctx, spec, x, y, opts = {}) {
  const {
    facing = 1, expression = 'smile', pose = 'stand', t = 0, scale = 1, silhouette = null, from = null, k = 1,
    rim = false,
  } = opts;
  const paint = silhouette ? () => silhouette : (c) => c;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const bob = pose === 'walk' ? Math.abs(Math.sin(t * 8)) * -3 : 0;
  ctx.translate(0, bob);
  const head = headCenter(spec);

  if (spec.hair === 'stefy' && rim && !silhouette) drawStefyRim(ctx, spec, head);
  if (spec.hair === 'stefy') drawStefyBackHair(ctx, spec, head, paint);
  drawLegs(ctx, spec, pose, t, paint);
  const [armL, armR] = armsFor(pose, t, from, k);
  drawBody(ctx, spec, paint, silhouette !== null);
  if (spec.skirt) drawSkirt(ctx, spec, paint);
  if (spec.hair === 'stefy') drawStefyLocks(ctx, spec, head, paint);
  if (spec.scarf) drawScarf(ctx, spec, head, paint, silhouette !== null);
  drawArm(ctx, spec, 1, armR, paint);
  drawArm(ctx, spec, -1, armL, paint);
  fillCircle(ctx, head.x, head.y, spec.headR, paint(spec.skin));
  if (!silhouette) {
    if (spec.beard) drawBeard(ctx, spec, head);
    drawFace(ctx, spec, head, expression);
  }
  if (spec.hair === 'stefy') drawStefyFrontHair(ctx, spec, head, paint);
  else if (spec.hair === 'mikkel') drawMikkelHair(ctx, spec, head, paint);
  else HAIR_STYLES[spec.hair](ctx, spec, head, paint);
  if (!silhouette && spec.glasses) drawGlasses(ctx, head);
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
  if (spec.pattern) {
    drawPattern(ctx, spec, sy, hy);
  } else if (spec.hair === 'stefy') {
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
    } else if (expression === 'sus') {
      // Half-lidded: the eye's upper half is covered by a flat lid.
      fillEllipse(ctx, ex, eyeY + 1, 4.6, 5.4, FACE.eye);
      ctx.fillStyle = spec.skin;
      ctx.fillRect(ex - 6, eyeY - 7, 12, 7.5);
      strokeCurve(ctx, [[ex - 6, eyeY + 0.5], [ex + 6, eyeY + 0.5]], FACE.eye, 2.4);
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
  } else if (expression === 'sus') {
    strokeCurve(ctx, [[fx - 21, browY + 1], [fx - 9, browY + 2]], spec.brow, 3);
    strokeCurve(ctx, [[fx + 9, browY - 2], [fx + 21, browY - 5]], spec.brow, 3);
  } else if (expression === 'knowing') {
    strokeCurve(ctx, [[fx - 21, browY], [fx - 9, browY + 1]], spec.brow, 3);
    strokeCurve(ctx, [[fx + 9, browY - 5], [fx + 15, browY - 10], [fx + 21, browY - 6]], spec.brow, 3);
  }
  const my = hy + 21;
  if (expression === 'smile' || expression === 'happy') {
    strokeCurve(ctx, [[fx - 7, my - 1], [fx, my + 6], [fx + 7, my - 1]], FACE.mouth, 2.6);
  } else if (expression === 'smirk' || expression === 'mean' || expression === 'knowing') {
    strokeCurve(ctx, [[fx - 7, my + 2], [fx + 2, my + 4], [fx + 9, my - 3]], FACE.mouth, 2.6);
  } else if (expression === 'shock') {
    fillEllipse(ctx, fx, my + 2, 4.5, 5.5, FACE.mouth);
  } else if (expression === 'sus') {
    strokeCurve(ctx, [[fx - 6, my + 2], [fx + 6, my + 1]], FACE.mouth, 2.6);
  }
  if (spec.moustache) {
    fillShape(ctx, [[fx - 13, my - 2], [fx - 7, my - 9], [fx, my - 7], [fx + 7, my - 9], [fx + 13, my - 2],
      [fx + 6, my - 4], [fx, my - 3], [fx - 6, my - 4]], HAIR.dadShade, true);
  }
}

function drawGlasses(ctx, head) {
  const fx = head.x + 6;
  const eyeY = head.y + 5;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = CLOTHES.glasses;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(fx + s * 15, eyeY, 9.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  strokeCurve(ctx, [[fx - 5.5, eyeY - 1], [fx, eyeY - 3], [fx + 5.5, eyeY - 1]], CLOTHES.glasses, 2.2);
}

function drawBeard(ctx, spec, head) {
  const r = spec.headR;
  const { x, y } = head;
  // A full, short beard joined to the hair at the ears, framing the cheeks; the mouth stays on bare skin.
  fillShape(ctx, [
    [x - r * 1.0, y - r * 0.1], [x - r * 1.02, y + r * 0.45], [x - r * 0.55, y + r * 0.95], [x + 6, y + r + 4],
    [x + r * 0.62, y + r * 0.95], [x + r * 1.02, y + r * 0.45], [x + r * 1.0, y - r * 0.1],
    [x + r * 0.84, y + r * 0.2], [x + r * 0.62, y + r * 0.66], [x + 6, y + r * 0.78], [x - r * 0.52, y + r * 0.66],
    [x - r * 0.8, y + r * 0.2],
  ], HAIR.brother, true);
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

function stefyBackHairPoints(spec, head) {
  const r = spec.headR;
  const { x, y } = head;
  const sy = spec.shoulderY;
  const b = stefyHairBottom(spec);
  return [
    [x, y - r - 9], [x + r * 0.75, y - r * 0.85], [x + r + 9, y - r * 0.1], [x + r + 8, y + r * 0.6],
    [x + r + 1, sy + 8], [x + r + 6, sy + 30], [x + r + 2, b - 6],
    [x + r * 0.62, b + 4], [x + r * 0.3, b - 6], [x, b + 3], [x - r * 0.3, b - 6], [x - r * 0.62, b + 4],
    [x - r - 2, b - 6], [x - r - 6, sy + 30], [x - r - 1, sy + 8],
    [x - r - 8, y + r * 0.6], [x - r - 9, y - r * 0.1], [x - r * 0.75, y - r * 0.85],
  ];
}

function stefyFrontHairPoints(spec, head) {
  const r = spec.headR;
  const { x, y } = head;
  return [
    [x - r - 4, y + 8], [x - r - 5, y - r * 0.5], [x - r * 0.6, y - r - 8], [x - r * 0.1, y - r - 10],
    [x + r * 0.55, y - r - 7], [x + r + 5, y - r * 0.45], [x + r + 5, y + 10],
    [x + r * 0.86, y - r * 0.05], [x + r * 0.6, y - r * 0.3], [x + r * 0.2, y - r * 0.42],
    [x - r * 0.2, y - r * 0.5], [x - r * 0.48, y - r * 0.62], [x - r * 0.7, y - r * 0.3],
    [x - r * 0.86, y - r * 0.05],
  ];
}

function stefyLockPoints(spec, head, s) {
  const r = spec.headR;
  const { x, y } = head;
  const sy = spec.shoulderY;
  const x0 = x + s * (r - 1);
  return [
    [x0 - s * 10, y - 6], [x0 + s * 7, y - 10], [x0 + s * 12, y + r * 0.5], [x0 + s * 6, sy + 4],
    [x0 + s * 13, sy + 22], [x0 + s * 6, sy + 42], [x0 - s * 4, sy + 38], [x0 - s * 1, sy + 20],
    [x0 - s * 7, sy + 2], [x0 - s * 3, y + r * 0.55],
  ];
}

function drawStefyBackHair(ctx, spec, head, paint) {
  // Long wavy dark hair falling behind the shoulders to mid-back; scalloped ends.
  fillShape(ctx, stefyBackHairPoints(spec, head), paint(HAIR.stefyShade), true);
}

function drawStefyFrontHair(ctx, spec, head, paint) {
  // Crown and a side-swept fringe, parted on her right (viewer's left).
  fillShape(ctx, stefyFrontHairPoints(spec, head), paint(HAIR.stefy), true);
}

function drawStefyLocks(ctx, spec, head, paint) {
  // Two wavy locks falling in front of the shoulders.
  for (const s of [-1, 1]) fillShape(ctx, stefyLockPoints(spec, head, s), paint(HAIR.stefy), true);
}

/**
 * The stefyShine rim: every hair shape stroked before anything else is drawn, so the later fills cover the inner
 * half of the stroke and only a thin moonlit edge stays on the outside of her silhouette.
 */
function drawStefyRim(ctx, spec, head) {
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = HAIR.stefyShine;
  for (const pts of [stefyBackHairPoints(spec, head), stefyFrontHairPoints(spec, head),
    stefyLockPoints(spec, head, -1), stefyLockPoints(spec, head, 1)]) {
    traceShape(ctx, pts, true);
    ctx.stroke();
  }
}

function drawPattern(ctx, spec, sy, hy) {
  const tw = spec.bodyTopW / 2;
  if (spec.pattern === 'coat') {
    ctx.fillStyle = spec.sweaterShade;
    ctx.fillRect(3, sy, 4, hy - sy);
    for (let i = 0; i < 3; i++) fillCircle(ctx, -3, sy + 48 + i * 26, 3.4, CLOTHES.mikkelCoatShade);
    fillRoundRect(ctx, -tw + 8, hy - 34, 22, 6, 2, spec.sweaterShade);
    fillRoundRect(ctx, tw - 30, hy - 34, 22, 6, 2, spec.sweaterShade);
  } else if (spec.pattern === 'collar') {
    fillShape(ctx, [[-16, sy - 2], [16, sy - 2], [0, sy + 30]], CLOTHES.dadShirt);
    fillShape(ctx, [[-16, sy - 2], [-2, sy + 8], [-12, sy + 16]], CLOTHES.dadShirt);
    fillShape(ctx, [[16, sy - 2], [2, sy + 8], [12, sy + 16]], CLOTHES.dadShirt);
    for (let i = 0; i < 3; i++) fillCircle(ctx, 0, sy + 44 + i * 22, 3.2, spec.sweaterShade);
    fillRoundRect(ctx, tw - 26, sy + 30, 16, 4, 2, spec.sweaterShade);
  } else if (spec.pattern === 'hoodie') {
    fillEllipse(ctx, 0, sy + 4, tw * 0.62, 13, spec.sweaterShade);
    strokeCurve(ctx, [[-9, sy + 10], [-10, sy + 36]], CLOTHES.brotherString, 2.4);
    strokeCurve(ctx, [[9, sy + 10], [10, sy + 36]], CLOTHES.brotherString, 2.4);
    fillRoundRect(ctx, -24, hy - 42, 48, 28, 8, spec.sweaterShade);
  } else if (spec.pattern === 'cardigan') {
    fillShape(ctx, [[-13, sy - 2], [13, sy - 2], [0, sy + 26]], CLOTHES.nonnaBlouse);
    for (let i = 0; i < 3; i++) fillCircle(ctx, 0, sy + 36 + i * 18, 2.8, CLOTHES.nonnaBlouse);
  } else if (spec.pattern === 'uniform') {
    fillShape(ctx, [[-12, sy - 2], [12, sy - 2], [0, sy + 26]], CLOTHES.dadShirt);
    fillShape(ctx, [[-4, sy + 2], [4, sy + 2], [5, sy + 30], [0, sy + 36], [-5, sy + 30]], CLOTHES.conductorTie);
    for (let i = 0; i < 4; i++) {
      fillCircle(ctx, -16, sy + 40 + i * 20, 3, CLOTHES.conductorGold);
      fillCircle(ctx, 16, sy + 40 + i * 20, 3, CLOTHES.conductorGold);
    }
    fillRoundRect(ctx, tw - 26, sy + 22, 14, 9, 2, CLOTHES.conductorGold);
  }
}

function drawSkirt(ctx, spec, paint) {
  const hy = -spec.legH + 4;
  const hem = -spec.legH * 0.62;
  const bw = spec.bodyBottomW / 2;
  fillShape(ctx, [[-bw + 2, hy - 20], [bw - 2, hy - 20], [bw + 8, hem], [-bw - 8, hem]], paint(spec.skirt));
}

function drawScarf(ctx, spec, head, paint, isSilhouette) {
  const sy = spec.shoulderY;
  const c = paint(spec.scarf);
  // A chunky wrap under the chin and one short end over the chest, striped at the tip.
  fillRoundRect(ctx, -spec.bodyTopW * 0.42, sy + 2, spec.bodyTopW * 0.84, 22, 11, c);
  fillShape(ctx, [[4, sy + 14], [24, sy + 14], [27, sy + 52], [9, sy + 56]], c, true);
  if (isSilhouette) return;
  ctx.fillStyle = CLOTHES.mikkelScarfStripe;
  ctx.fillRect(-spec.bodyTopW * 0.3, sy + 16, spec.bodyTopW * 0.6, 3);
  fillShape(ctx, [[8, sy + 40], [25, sy + 38], [26, sy + 42], [8.5, sy + 44]], CLOTHES.mikkelScarfStripe);
}

// Hair for the new figures, each one shape family on the same head.
const HAIR_STYLES = {
  dad(ctx, spec, head, paint) {
    const r = spec.headR;
    const { x, y } = head;
    // Short salt-and-pepper hair with a high, receding fringe.
    fillShape(ctx, [
      [x - r - 2, y + 4], [x - r - 3, y - r * 0.5], [x - r * 0.6, y - r - 5], [x, y - r - 7],
      [x + r * 0.6, y - r - 5], [x + r + 3, y - r * 0.5], [x + r + 2, y + 4],
      [x + r * 0.84, y - r * 0.3], [x + r * 0.5, y - r * 0.64], [x, y - r * 0.74],
      [x - r * 0.5, y - r * 0.64], [x - r * 0.84, y - r * 0.3],
    ], paint(HAIR.dad), true);
  },
  brother(ctx, spec, head, paint) {
    const r = spec.headR;
    const { x, y } = head;
    // Short dark hair with a quiff swept to the front side.
    fillShape(ctx, [
      [x - r - 2, y + 2], [x - r - 3, y - r * 0.55], [x - r * 0.55, y - r - 6], [x + r * 0.1, y - r - 9],
      [x + r * 0.6, y - r - 16], [x + r + 4, y - r * 0.62], [x + r + 2, y],
      [x + r * 0.8, y - r * 0.32], [x + r * 0.4, y - r * 0.5], [x, y - r * 0.44],
      [x - r * 0.45, y - r * 0.4], [x - r * 0.84, y - r * 0.18],
    ], paint(HAIR.brother), true);
  },
  nonna(ctx, spec, head, paint) {
    const r = spec.headR;
    const { x, y } = head;
    // Soft grey-white hair in a round bun on top.
    fillCircle(ctx, x - r * 0.08, y - r - 6, r * 0.4, paint(HAIR.nonnaShade));
    fillShape(ctx, [
      [x - r - 4, y + 12], [x - r - 5, y - r * 0.45], [x - r * 0.55, y - r - 6], [x + r * 0.1, y - r - 7],
      [x + r * 0.65, y - r - 4], [x + r + 5, y - r * 0.4], [x + r + 4, y + 12],
      [x + r * 0.86, y - r * 0.1], [x + r * 0.55, y - r * 0.42], [x + r * 0.1, y - r * 0.56],
      [x - r * 0.35, y - r * 0.5], [x - r * 0.75, y - r * 0.22],
    ], paint(HAIR.nonna), true);
  },
  conductor(ctx, spec, head, paint) {
    const r = spec.headR;
    const { x, y } = head;
    // Short hair at the sides under a uniform cap with a gold band and a visor on the front side.
    fillShape(ctx, [[x - r - 2, y + 4], [x - r - 1, y - r * 0.6], [x - r * 0.7, y - r * 0.45], [x - r * 0.84, y]],
      paint(HAIR.conductor), true);
    fillShape(ctx, [[x + r + 2, y + 4], [x + r + 1, y - r * 0.6], [x + r * 0.7, y - r * 0.45], [x + r * 0.84, y]],
      paint(HAIR.conductor), true);
    fillShape(ctx, [
      [x - r - 4, y - r * 0.42], [x - r * 0.95, y - r - 10], [x - r * 0.2, y - r - 18], [x + r * 0.5, y - r - 16],
      [x + r + 4, y - r * 0.9], [x + r + 4, y - r * 0.42],
    ], paint(CLOTHES.conductorCoat), true);
    ctx.fillStyle = paint(CLOTHES.conductorGold);
    ctx.fillRect(x - r - 2, y - r * 0.62, r * 2 + 4, 6);
    fillEllipse(ctx, x + r * 0.62, y - r * 0.4, r * 0.62, 6, paint(CLOTHES.conductorCoatShade), 0.08);
  },
};
