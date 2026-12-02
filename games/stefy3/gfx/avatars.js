/** avatars.js - game-night avatars: D.E.L.I.V.E.R. robots and P.E.A.K.Y. climbers, one facing drawn, the other mirrored */
import { AVATAR } from './palette.js';
import { fillRoundRect, fillEllipse, fillCircle, fillCapsule, capsuleEnd, fillShape, hexAlpha } from './shapes.js';
import { font } from '../core/layout.js';

// The six players, in the order they stand in the group shots. `rich` = Mikkel's most expensive robot skin.
export const PLAYERS = [
  { id: 'mikkel', name: 'Mikkel', rich: true },
  { id: 'stefy', name: 'Stefy' },
  { id: 'emma', name: 'Emma' },
  { id: 'pumpkin', name: 'Pumpkin' },
  { id: 'andri', name: 'Andri' },
  { id: 'joel', name: 'Joel', shorts: true },
];

export const ROBOT_POSES = ['stand', 'walk', 'carry', 'scared', 'run', 'fallen'];
export const CLIMBER_POSES = ['stand', 'walk', 'climb', 'hang', 'wave', 'eat', 'carried'];

const colours = (id) => ({ main: AVATAR[id], shade: AVATAR[id + 'Shade'], light: AVATAR[id + 'Light'] });

/** The rect a name tag takes when drawn centred above (x, y). */
export function tagRect(ctx, x, y, name) {
  ctx.save();
  ctx.font = font(14, 800);
  const w = Math.max(48, ctx.measureText(name).width + 20);
  ctx.restore();
  return { x: x - w / 2, y: y - 24, w, h: 22 };
}

/** A name tag in the player's colour, centred above (x, y). */
export function drawNameTag(ctx, x, y, name, id) {
  const c = colours(id);
  const r = tagRect(ctx, x, y, name);
  const w = r.w;
  ctx.font = font(14, 800);
  fillRoundRect(ctx, x - w / 2, y - 24, w, 22, 11, hexAlpha(AVATAR.tag, 0.95));
  fillCircle(ctx, x - w / 2 + 10, y - 13, 4, c.main);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = c.shade;
  ctx.fillText(name, x + 4, y - 12);
}

function arm(ctx, px, py, len, w, angle, color, handColor) {
  fillCapsule(ctx, px, py, len, w, angle, color);
  const h = capsuleEnd(px, py, len + w * 0.1, angle);
  fillCircle(ctx, h.x, h.y, w * 0.62, handColor);
}

// ---------- robots ----------

/** Declared box of a robot pose, facing right, feet at the origin. */
export function robotBox(pose = 'stand') {
  if (pose === 'fallen') return { x0: -96, y0: -92, x1: 84, y1: 4 };
  return { x0: -70, y0: -162, x1: 76, y1: 4 };
}

/**
 * A chunky delivery robot with its feet at (x, y). opts: facing, pose, t, scale, silhouette.
 * player.rich = the gold skin with a top hat (Mikkel's most expensive skin).
 */
export function drawRobot(ctx, player, x, y, opts = {}) {
  const { facing = 1, pose = 'stand', t = 0, scale = 1, silhouette = null } = opts;
  const paint = silhouette ? () => silhouette : (c) => c;
  const c = colours(player.id);
  const rich = !!player.rich;
  const bodyC = rich ? AVATAR.gold : c.main;
  const bodyShade = rich ? AVATAR.goldShade : c.shade;
  const headC = rich ? AVATAR.gold : AVATAR.metal;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (pose === 'fallen') {
    ctx.translate(70, -42);
    ctx.rotate(-Math.PI / 2);
  } else if (pose === 'run') {
    ctx.rotate(0.18);
  } else if (pose === 'scared') {
    ctx.translate(Math.sin(t * 40) * 1.5, 0);
  }
  const step = (pose === 'walk' || pose === 'run') ? Math.sin(t * 10) : 0;
  // Legs and feet.
  for (const s of [-1, 1]) {
    const lift = Math.max(0, step * s) * 6;
    fillRoundRect(ctx, s * 13 - 7, -30 - lift, 14, 24, 5, paint(AVATAR.metalDark));
    fillRoundRect(ctx, s * 13 - 10 + 3, -10 - lift, 20, 10, 5, paint(bodyShade));
  }
  // Arms behind the body for carry; in front otherwise.
  const A = {
    stand: [-0.18, 0.18], walk: [-0.3 * step - 0.1, 0.3 * step + 0.1], carry: [1.45, 1.7], scared: [-2.6, 2.6],
    run: [-0.9, 1.1], fallen: [-0.2, 0.2],
  }[pose] || [-0.18, 0.18];
  const shoulderY = -64;
  // Neck: joins the head to the body.
  fillRoundRect(ctx, -11, -84, 22, 12, 4, paint(AVATAR.metalDark));
  // The far arm goes behind the body when both reach forward.
  const farBehind = pose === 'carry' || pose === 'run';
  if (farBehind) arm(ctx, -26, shoulderY, 26, 13, A[0], paint(bodyShade), paint(AVATAR.metalDark));
  // Body.
  fillRoundRect(ctx, -29, -76, 58, 50, 12, paint(bodyShade));
  fillRoundRect(ctx, -26, -76, 52, 44, 11, paint(bodyC));
  if (!silhouette) {
    fillRoundRect(ctx, -14, -64, 28, 20, 5, rich ? AVATAR.goldShine : hexAlpha('#ffffff', 0.25));
    fillCircle(ctx, 0, -54, 5, rich ? AVATAR.mikkel : c.light);
  }
  if (!farBehind) arm(ctx, -26, shoulderY, 26, 13, A[0], paint(bodyShade), paint(AVATAR.metalDark));
  arm(ctx, 26, shoulderY, 26, 13, A[1], paint(bodyShade), paint(AVATAR.metalDark));
  // Head with a visor and glowing eyes on the facing side.
  fillRoundRect(ctx, -26, -120, 52, 42, 12, paint(headC));
  fillRoundRect(ctx, -26, -88, 52, 10, 5, paint(rich ? AVATAR.goldShade : AVATAR.metalShade));
  fillRoundRect(ctx, -18, -112, 42, 22, 9, paint(AVATAR.visor));
  if (!silhouette) {
    const wide = pose === 'scared';
    const eye = rich ? AVATAR.mikkelLight : c.light;
    if (pose === 'fallen') {
      for (const ex of [-2, 14]) {
        ctx.strokeStyle = eye;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ex - 4, -105);
        ctx.lineTo(ex + 4, -97);
        ctx.moveTo(ex + 4, -105);
        ctx.lineTo(ex - 4, -97);
        ctx.stroke();
      }
    } else {
      for (const ex of [-2, 14]) fillRoundRect(ctx, ex - 3.5, wide ? -108 : -106, 7, wide ? 14 : 10, 3.5, eye);
    }
  }
  if (rich) {
    // A top hat (and a monocle) instead of an antenna.
    fillRoundRect(ctx, -22, -126, 44, 7, 3, paint(AVATAR.hat));
    fillRoundRect(ctx, -15, -156, 30, 32, 4, paint(AVATAR.hat));
    if (!silhouette) {
      ctx.fillStyle = AVATAR.mikkel;
      ctx.fillRect(-15, -134, 30, 5);
      ctx.strokeStyle = AVATAR.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14, -101, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = paint(AVATAR.metalDark);
    ctx.fillRect(-2, -136, 4, 18);
    fillCircle(ctx, 0, -138, 6, paint(c.main));
  }
  ctx.restore();
}

// ---------- climbers ----------

/** Declared box of a climber pose, facing right, feet at the origin. */
export function climberBox(pose = 'stand') {
  if (pose === 'carried') return { x0: -96, y0: -112, x1: 96, y1: 4 };
  return { x0: -68, y0: -196, x1: 76, y1: 4 };
}

/**
 * A puffy climber with goggles and a gaiter (no face shown) with its feet at (x, y). opts: facing, pose, t,
 * scale, silhouette. player.shorts = Joel, in shorts in the snow.
 */
export function drawClimber(ctx, player, x, y, opts = {}) {
  const { facing = 1, pose = 'stand', t = 0, scale = 1, silhouette = null } = opts;
  const paint = silhouette ? () => silhouette : (col) => col;
  const c = colours(player.id);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (pose === 'carried') {
    // Held up on Andri's arms: a small bounce, as if she is being carried along.
    ctx.translate(85, -54 + Math.sin(t * 2.4) * 2.5);
    ctx.rotate(-Math.PI / 2);
  }
  const step = pose === 'walk' ? Math.sin(t * 9) : 0;
  // Backpack behind.
  fillRoundRect(ctx, -36, -104, 22, 50, 8, paint(AVATAR.pack));
  // Legs: snow pants, or Joel's bare legs in shorts.
  for (const s of [-1, 1]) {
    const lift = Math.max(0, step * s) * 6;
    fillRoundRect(ctx, s * 12 - 9, -46 - lift, 18, 40, 8, paint(player.shorts ? AVATAR.skin : AVATAR.pants));
    fillRoundRect(ctx, s * 12 - 10 + 3, -14 - lift, 22, 14, 6, paint(AVATAR.boots));
  }
  if (player.shorts) fillRoundRect(ctx, -24, -52, 48, 20, 6, paint(c.shade));
  // Puffy jacket: three soft rolls.
  for (let i = 0; i < 3; i++) fillRoundRect(ctx, -30 + i, -96 + i * 16, 60 - i * 2, 22, 11, paint(i % 2 ? c.shade : c.main));
  const sy = -88;
  const climbArm = Math.sin(t * 6) > 0;
  const A = {
    stand: [-0.2, 0.2], walk: [-0.3 * step - 0.1, 0.3 * step + 0.1], climb: climbArm ? [-0.3, 2.9] : [-2.9, 0.3],
    hang: [-2.85, 2.85], wave: [-0.2, 2.5], eat: [-0.2, 2.6], carried: [-0.4, 0.4],
  }[pose] || [-0.2, 0.2];
  arm(ctx, -28, sy, 34, 17, A[0], paint(c.main), paint(c.shade));
  if (pose !== 'eat') arm(ctx, 28, sy, 34, 17, A[1], paint(c.main), paint(c.shade));
  // Head: beanie with a pompom, goggles, gaiter.
  fillCircle(ctx, 0, -126, 27, paint(AVATAR.skin));
  fillRoundRect(ctx, -26, -116, 52, 24, 10, paint(c.light));
  fillShape(ctx, [[-29, -130], [-26, -150], [0, -160], [26, -150], [29, -130]], paint(c.shade), true);
  fillCircle(ctx, 0, -162, 9, paint(c.light));
  fillRoundRect(ctx, -29, -136, 58, 18, 9, paint(AVATAR.goggles));
  if (!silhouette) {
    for (const ex of [-4, 14]) {
      fillRoundRect(ctx, ex - 9, -133, 18, 12, 6, AVATAR.lens);
      fillRoundRect(ctx, ex - 5, -131, 6, 3, 1.5, AVATAR.lensShine);
    }
  }
  if (pose === 'eat') {
    // The right arm brings a sandwich to the gaiter.
    arm(ctx, 28, sy, 30, 17, 2.75, paint(c.main), paint(c.shade));
    const h = capsuleEnd(28, sy, 33, 2.75);
    fillShape(ctx, [[h.x - 10, h.y - 6], [h.x + 12, h.y - 6], [h.x + 1, h.y - 22]], paint(AVATAR.pumpkinLight));
  }
  ctx.restore();
}

/** A rope from (ax, ay) to (bx, by) with a sag (P.E.A.K.Y.: the two of them roped together). */
export function drawRope(ctx, ax, ay, bx, by, sag = 30, color = AVATAR.pumpkinShade) {
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo((ax + bx) / 2, Math.max(ay, by) + sag, bx, by);
  ctx.stroke();
}

/** Small elliptical shadow under an avatar (keeps feet grounded on the world plates). */
export function drawShadow(ctx, x, y, w = 34) {
  fillEllipse(ctx, x, y - 1, w, 6, hexAlpha('#000000', 0.22));
}
