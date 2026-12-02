/** rooms.js - the two halves: Mikkel's kitchen in Denmark and Stefy's dad's kitchen in Piedmont */
import { ROOM_DK, ROOM_IT, SHARED, ROOMS } from './palette.js';
import { fillRoundRect, fillEllipse, fillCircle, fillShape, glow, hexAlpha, roundRect } from './shapes.js';

export const FLOOR_Y = 640;
const COUNTER_Y = 470;

/** The moon both windows share. */
export function drawMoon(ctx, cx, cy, r) {
  glow(ctx, cx, cy, r * 3.2, SHARED.moonGlow, 0.28);
  fillCircle(ctx, cx, cy, r, SHARED.moon);
  fillCircle(ctx, cx - r * 0.3, cy - r * 0.15, r * 0.18, hexAlpha('#d9cfae', 0.6));
  fillCircle(ctx, cx + r * 0.25, cy + r * 0.3, r * 0.12, hexAlpha('#d9cfae', 0.6));
}

function windowFrame(ctx, x, y, w, h, frame, skyTop, skyBottom) {
  fillRoundRect(ctx, x - 10, y - 10, w + 20, h + 20, 8, frame);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, skyTop);
  g.addColorStop(1, skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function windowBars(ctx, x, y, w, h, frame) {
  ctx.fillStyle = frame;
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h * 0.45 - 4, w, 8);
}

/** A woven Danish paper heart (julehjerte) hanging from a thread. */
export function drawPaperHeart(ctx, cx, cy, size) {
  ctx.strokeStyle = hexAlpha('#ffffff', 0.7);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 1.6);
  ctx.lineTo(cx, cy - size * 0.55);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  const s = size * 0.8;
  ctx.fillStyle = SHARED.heartWhite;
  ctx.beginPath();
  ctx.arc(-s / 2, 0, s / 2, Math.PI / 2, Math.PI * 1.5);
  ctx.lineTo(0, -s / 2);
  ctx.lineTo(0, s / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SHARED.heartRed;
  ctx.beginPath();
  ctx.arc(0, -s / 2, s / 2, Math.PI, Math.PI * 2);
  ctx.lineTo(s / 2, 0);
  ctx.lineTo(-s / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SHARED.heartRed;
  ctx.fillRect(-s / 2, -s / 2, s / 4, s / 4);
  ctx.fillRect(-s / 4, -s / 4, s / 4, s / 4);
  ctx.fillStyle = SHARED.heartWhite;
  ctx.fillRect(-s / 4, -s / 2, s / 4, s / 4);
  ctx.fillRect(-s / 2, -s / 4, s / 4, s / 4);
  ctx.restore();
}

/**
 * Duckie, the plushie Stefy gave Mikkel: a little white crocheted round chick with a yellow crown. Feet tucked in
 * (barely showing). opts: tilt (radians, about the feet), silhouette (one colour, for shape checks).
 */
export function drawDuckie(ctx, x, y, scale = 1, opts = {}) {
  const { tilt = 0, silhouette = null } = opts;
  const paint = silhouette ? () => silhouette : (c) => c;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (tilt) ctx.rotate(tilt);
  fillEllipse(ctx, -6, -1.2, 4.5, 2.4, paint(SHARED.duckFeet));
  fillEllipse(ctx, 6, -1.2, 4.5, 2.4, paint(SHARED.duckFeet));
  fillEllipse(ctx, 0, -20, 17, 20, paint(SHARED.duckShade));
  fillEllipse(ctx, -1.5, -21, 15, 18.5, paint(SHARED.duck));
  fillEllipse(ctx, -15, -16, 4.5, 7, paint(SHARED.duckShade), 0.35);
  fillEllipse(ctx, 15, -16, 4.5, 7, paint(SHARED.duckShade), -0.35);
  fillShape(ctx, [[-7, -38], [-8, -47], [-3, -42], [0, -49], [3, -42], [8, -47], [7, -38]], paint(SHARED.duckCrown));
  if (!silhouette) {
    fillCircle(ctx, -8, -25, 2.4, SHARED.ink);
    fillCircle(ctx, 8, -25, 2.4, SHARED.ink);
    fillCircle(ctx, -7.3, -25.8, 0.8, SHARED.heartWhite);
    fillCircle(ctx, 8.7, -25.8, 0.8, SHARED.heartWhite);
    fillEllipse(ctx, 0, -19.5, 7, 2.6, SHARED.beak);
  }
  ctx.restore();
}

/** Peach, Stefy's tiny plant. */
export function drawPeach(ctx, x, y) {
  fillShape(ctx, [[x - 11, y - 18], [x + 11, y - 18], [x + 8, y], [x - 8, y]], ROOM_IT.pot);
  fillRoundRect(ctx, x - 13, y - 21, 26, 6, 2, '#b4532f');
  fillEllipse(ctx, x - 6, y - 27, 7, 4, ROOM_IT.leaf, -0.6);
  fillEllipse(ctx, x + 6, y - 29, 7, 4, ROOM_IT.leafShade, 0.6);
  fillEllipse(ctx, x, y - 33, 4, 6, ROOM_IT.leaf);
}

function laptop(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  fillShape(ctx, [[-30, 0], [34, 0], [30, -6], [-26, -6]], '#c9ccd3');
  fillShape(ctx, [[-26, -6], [-38, -58], [10, -58], [22, -6]], '#3a3f4a');
  fillShape(ctx, [[-23, -9], [-33, -54], [7, -54], [18, -9]], '#7fb2e5');
  fillCircle(ctx, -13, -56, 1.6, '#9be37d');
  ctx.restore();
}

/** A laptop on a table (door 5 places its own); opts.lost = the call dropped: a grey screen with a red dot. */
export function drawLaptop(ctx, x, y, facing = 1, opts = {}) {
  laptop(ctx, x, y, facing);
  if (!opts.lost) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  fillShape(ctx, [[-23, -9], [-33, -54], [7, -54], [18, -9]], '#5a5f6b');
  fillCircle(ctx, -7, -31, 6, '#e5484d');
  ctx.fillStyle = '#5a5f6b';
  ctx.fillRect(-10, -32, 6, 2);
  ctx.restore();
}

/**
 * Door 5: the right curtain of the train window pulled across the part of the window his webcam sees, with
 * folds; (x, y) top-left, w x h.
 */
export function drawTrainCurtain(ctx, x, y, w, h) {
  fillShape(ctx, [[x, y], [x + w, y], [x + w - 4, y + h * 0.5], [x + w + 4, y + h], [x - 2, y + h], [x + 4, y + h * 0.5]],
    ROOMS.trainSeat, true);
  ctx.fillStyle = ROOMS.trainSeatShade;
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w * i) / 4 - 2, y + 10, 4, h - 20);
  ctx.fillStyle = ROOMS.trainBrass;
  ctx.fillRect(x - 6, y - 4, w + 12, 6);
}

function counter(ctx, x0, w, room) {
  ctx.fillStyle = room.cabinet;
  ctx.fillRect(x0, COUNTER_Y + 14, w, FLOOR_Y - COUNTER_Y - 14);
  const doors = Math.round(w / 130);
  const dw = w / doors;
  for (let i = 0; i < doors; i++) {
    fillRoundRect(ctx, x0 + i * dw + 8, COUNTER_Y + 28, dw - 16, FLOOR_Y - COUNTER_Y - 50, 6, room.cabinetShade);
    fillCircle(ctx, x0 + i * dw + dw / 2, COUNTER_Y + 44, 4, room.knob);
  }
  fillRoundRect(ctx, x0 - 4, COUNTER_Y, w + 8, 16, 4, room.counterTop);
  ctx.fillStyle = room.counterEdge;
  ctx.fillRect(x0 - 4, COUNTER_Y + 12, w + 8, 4);
}

function floor(ctx, x0, w, room) {
  ctx.fillStyle = room.floor;
  ctx.fillRect(x0, FLOOR_Y, w, 720 - FLOOR_Y);
  ctx.fillStyle = room.floorLine;
  for (let yy = FLOOR_Y + 24; yy < 720; yy += 26) ctx.fillRect(x0, yy, w, 2);
}

/** Mikkel's kitchen, Denmark: cool winter night, warm pendant lamp, snow, paper heart, Duckie (opts.duckie = false: elsewhere). */
export function drawKitchenDK(ctx, x0, w, t = 0, opts = {}) {
  ctx.save();
  roundRect(ctx, x0, 0, w, 720, 0);
  ctx.clip();
  ctx.fillStyle = ROOM_DK.wall;
  ctx.fillRect(x0, 0, w, 720);
  ctx.fillStyle = ROOM_DK.wallShade;
  ctx.fillRect(x0, 0, w, 36);
  const wx = x0 + 70;
  const wy = 120;
  const ww = 210;
  const wh = 200;
  windowFrame(ctx, wx, wy, ww, wh, ROOM_DK.windowFrame, ROOM_DK.skyTop, ROOM_DK.skyBottom);
  drawMoon(ctx, wx + 150, wy + 52, 22);
  for (let i = 0; i < 26; i++) {
    const sx = wx + ((i * 53 + t * 12 * (1 + (i % 3))) % ww);
    const sy = wy + ((i * 37 + t * 30 * (1 + (i % 2))) % wh);
    fillCircle(ctx, sx, sy, 1.4 + (i % 3) * 0.6, hexAlpha(ROOM_DK.snow, 0.85));
  }
  fillShape(ctx, [[wx, wy + wh], [wx, wy + wh - 26], [wx + 60, wy + wh - 34], [wx + 130, wy + wh - 22],
    [wx + ww, wy + wh - 30], [wx + ww, wy + wh]], ROOM_DK.snow, true);
  windowBars(ctx, wx, wy, ww, wh, ROOM_DK.windowFrame);
  drawPaperHeart(ctx, wx + 56, wy + 96, 26);
  fillRoundRect(ctx, wx - 18, wy + wh + 8, ww + 36, 10, 3, ROOM_DK.windowFrame);
  ctx.fillStyle = ROOM_DK.shelf;
  ctx.fillRect(x0 + 380, 210, 180, 10);
  const jars = ['#e3b04b', '#c95b4a', '#8fb07a', '#e8e2d4'];
  jars.forEach((c, i) => {
    fillRoundRect(ctx, x0 + 392 + i * 42, 166, 30, 44, 7, c);
    fillRoundRect(ctx, x0 + 390 + i * 42, 160, 34, 9, 3, '#6d5240');
  });
  const lx = x0 + 300;
  ctx.fillStyle = '#20283a';
  ctx.fillRect(lx - 1, 0, 2, 150);
  glow(ctx, lx, 190, 330, ROOM_DK.lampGlow, 0.32);
  fillShape(ctx, [[lx - 38, 182], [lx + 38, 182], [lx + 18, 146], [lx - 18, 146]], ROOM_DK.lampShade);
  fillEllipse(ctx, lx, 183, 26, 6, '#fff1c9');
  counter(ctx, x0, w, ROOM_DK);
  fillRoundRect(ctx, x0 + 400, COUNTER_Y + 26, 130, 120, 8, ROOM_DK.oven);
  fillRoundRect(ctx, x0 + 414, COUNTER_Y + 56, 102, 70, 6, ROOM_DK.ovenGlass);
  fillRoundRect(ctx, x0 + 420, COUNTER_Y + 36, 90, 8, 4, '#9aa3b0');
  if (opts.duckie !== false) drawDuckie(ctx, x0 + 120, COUNTER_Y + 2, 1);
  laptop(ctx, x0 + 560, COUNTER_Y, -1);
  floor(ctx, x0, w, ROOM_DK);
  ctx.restore();
}

/** Stefy's dad's kitchen, Piedmont: warm evening, tiles, hills and the same moon, Peach on the sill. */
export function drawKitchenIT(ctx, x0, w) {
  ctx.save();
  roundRect(ctx, x0, 0, w, 720, 0);
  ctx.clip();
  ctx.fillStyle = ROOM_IT.wall;
  ctx.fillRect(x0, 0, w, 720);
  ctx.fillStyle = ROOM_IT.tile;
  ctx.fillRect(x0, 360, w, COUNTER_Y - 360);
  ctx.fillStyle = ROOM_IT.tileLine;
  for (let xx = x0; xx < x0 + w; xx += 36) ctx.fillRect(xx, 360, 2, COUNTER_Y - 360);
  for (let yy = 360; yy < COUNTER_Y; yy += 36) ctx.fillRect(x0, yy, w, 2);
  const wx = x0 + w - 300;
  const wy = 110;
  const ww = 220;
  const wh = 200;
  windowFrame(ctx, wx, wy, ww, wh, ROOM_IT.windowFrame, ROOM_IT.skyTop, ROOM_IT.skyBottom);
  drawMoon(ctx, wx + 70, wy + 52, 22);
  fillShape(ctx, [[wx, wy + wh], [wx, wy + 150], [wx + 70, wy + 128], [wx + 150, wy + 150], [wx + ww, wy + 135],
    [wx + ww, wy + wh]], ROOM_IT.hillsFar, true);
  fillShape(ctx, [[wx, wy + wh], [wx, wy + 172], [wx + 90, wy + 160], [wx + 170, wy + 178], [wx + ww, wy + 168],
    [wx + ww, wy + wh]], ROOM_IT.hills, true);
  windowBars(ctx, wx, wy, ww, wh, ROOM_IT.windowFrame);
  fillRoundRect(ctx, wx - 18, wy + wh + 8, ww + 36, 10, 3, ROOM_IT.windowFrame);
  drawPeach(ctx, wx + 180, wy + wh + 8);
  glow(ctx, x0 + w / 2, 160, 360, ROOM_IT.lampGlow, 0.22);
  counter(ctx, x0, w, ROOM_IT);
  laptop(ctx, x0 + 80, COUNTER_Y, 1);
  floor(ctx, x0, w, ROOM_IT);
  ctx.restore();
}

/** The divider between the halves, with the km badge. */
export function drawDivider(ctx, km) {
  ctx.fillStyle = SHARED.divider;
  ctx.fillRect(632, 0, 16, 720);
  ctx.fillStyle = SHARED.dividerEdge;
  ctx.fillRect(632, 0, 2, 720);
  ctx.fillRect(646, 0, 2, 720);
  fillRoundRect(ctx, 590, 18, 100, 32, 16, SHARED.badge);
  ctx.fillStyle = SHARED.badgeText;
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${km} km`, 640, 35);
}

/** The webcam's view, as a dashed frame around what the other person can see. */
export function drawCameraFrame(ctx, x, y, w, h) {
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = hexAlpha(SHARED.camera, 0.75);
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.restore();
  // Tag it as the webcam (a bare dashed box read as a screenshot artifact; Mikkel, 2 Dec).
  ctx.save();
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  const label = 'webcam';
  const lw = ctx.measureText(label).width;
  fillRoundRect(ctx, x + 8, y + 7, lw + 34, 22, 11, 'rgba(32, 30, 44, 0.82)');
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 30, y + 18.5);
  ctx.restore();
  fillCircle(ctx, x + 18, y + 18, 5, '#e5484d');
}

/** A speech bubble with a name tag, anchored at the bottom of the screen. */
export function drawBubble(ctx, x, y, w, name, text) {
  fillRoundRect(ctx, x, y, w, 58, 16, hexAlpha(SHARED.bubble, 0.96));
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = SHARED.name;
  ctx.fillText(name, x + 18, y + 22);
  ctx.font = '500 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = SHARED.bubbleText;
  ctx.fillText(text, x + 18, y + 46);
}


// ---------- door plates (architecture and furniture only; scenes place props and people on top) ----------

/** Clips to a half and fills its wall; returns nothing, call ctx.restore() after drawing. */
function half(ctx, x0, w, wall) {
  ctx.save();
  roundRect(ctx, x0, 0, w, 720, 0);
  ctx.clip();
  ctx.fillStyle = wall;
  ctx.fillRect(x0, 0, w, 720);
}

function snowIn(ctx, x, y, w, h, t, count, slant = 0) {
  for (let i = 0; i < count; i++) {
    const k = (i * 37 + t * 34 * (1 + (i % 2))) % h;
    const sx = x + ((i * 53 + t * 12 * (1 + (i % 3)) + k * slant) % w);
    fillCircle(ctx, sx, y + k, 1.4 + (i % 3) * 0.6, hexAlpha(ROOM_DK.snow, 0.85));
  }
}

function table(ctx, x, y, w, top, legs) {
  fillRoundRect(ctx, x, y, w, 14, 4, top);
  ctx.fillStyle = legs;
  ctx.fillRect(x + 14, y + 14, 10, FLOOR_Y - y - 14);
  ctx.fillRect(x + w - 24, y + 14, 10, FLOOR_Y - y - 14);
}

/** Window geometry per door plate, so scenes can draw into or clip to it. */
export const PLATE_WINDOWS = {
  livingDK: { x: 60, y: 100, w: 250, h: 230 },
  sillIT: { x: 292, y: 96, w: 260, h: 220 },
  train: { x: 50, y: 110, w: 330, h: 230 },
  livingIT: { x: 380, y: 110, w: 190, h: 180 },
  diningIT: { x: 420, y: 100, w: 170, h: 190 },
};

/**
 * Door 3, his living room: a stormy window (the storm cuts his power), a table to weave hearts on, a shelf and a
 * floor lamp. opts.t (snow), opts.lamp (the lamp on: after the power comes back).
 */
export function drawLivingDK(ctx, x0, w, opts = {}) {
  const t = opts.t || 0;
  const win = PLATE_WINDOWS.livingDK;
  half(ctx, x0, w, ROOMS.dkLiving);
  ctx.fillStyle = ROOMS.dkLivingShade;
  ctx.fillRect(x0, 0, w, 36);
  const wx = x0 + win.x;
  windowFrame(ctx, wx, win.y, win.w, win.h, ROOM_DK.windowFrame, ROOMS.storm, ROOM_DK.skyBottom);
  drawMoon(ctx, wx + 180, win.y + 50, 20);
  fillEllipse(ctx, wx + 120, win.y + 60, 70, 20, hexAlpha(ROOMS.storm, 0.9));
  fillEllipse(ctx, wx + 50, win.y + 40, 60, 18, hexAlpha(ROOMS.storm, 0.9));
  snowIn(ctx, wx, win.y, win.w, win.h, t * 2, 40, 0.6);
  fillShape(ctx, [[wx, win.y + win.h], [wx, win.y + win.h - 24], [wx + 90, win.y + win.h - 34], [wx + 170, win.y + win.h - 20],
    [wx + win.w, win.y + win.h - 30], [wx + win.w, win.y + win.h]], ROOM_DK.snow, true);
  windowBars(ctx, wx, win.y, win.w, win.h, ROOM_DK.windowFrame);
  drawPaperHeart(ctx, wx + 60, win.y + 92, 22);
  fillRoundRect(ctx, wx - 18, win.y + win.h + 8, win.w + 36, 10, 3, ROOM_DK.windowFrame);
  ctx.fillStyle = ROOM_DK.shelf;
  ctx.fillRect(x0 + 400, 170, 180, 10);
  const books = ['#c95b4a', '#e3b04b', '#8fb07a', '#7fb2e5', '#e8e2d4', '#c95b4a'];
  books.forEach((c, i) => fillRoundRect(ctx, x0 + 410 + i * 24, 116 + (i % 2) * 8, 18, 54 - (i % 2) * 8, 3, c));
  const lx = x0 + 580;
  ctx.fillStyle = ROOM_DK.oven;
  ctx.fillRect(lx - 3, 300, 6, FLOOR_Y - 300);
  fillEllipse(ctx, lx, FLOOR_Y - 4, 26, 6, ROOM_DK.oven);
  if (opts.lamp) glow(ctx, lx, 290, 260, ROOM_DK.lampGlow, 0.35);
  fillShape(ctx, [[lx - 34, 300], [lx + 34, 300], [lx + 20, 248], [lx - 20, 248]], opts.lamp ? ROOM_DK.lampShade : ROOMS.dkSofaShade);
  table(ctx, x0 + 250, 500, 290, ROOM_DK.shelf, ROOM_DK.floorLine);
  floor(ctx, x0, w, ROOM_DK);
  ctx.restore();
}

/**
 * Door 3, her room: a deep windowsill (for the presepe and Peach) under a window with the hills and the moon,
 * an armchair, a rug. The dog's bed is a prop.
 */
export function drawSillIT(ctx, x0, w) {
  const win = PLATE_WINDOWS.sillIT;
  half(ctx, x0, w, ROOMS.itLiving);
  ctx.fillStyle = ROOMS.itLivingShade;
  ctx.fillRect(x0, 0, w, 36);
  const wx = x0 + win.x;
  windowFrame(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame, ROOM_IT.skyTop, ROOM_IT.skyBottom);
  drawMoon(ctx, wx + 70, win.y + 50, 20);
  fillShape(ctx, [[wx, win.y + win.h], [wx, win.y + 160], [wx + 90, win.y + 140], [wx + 180, win.y + 166],
    [wx + win.w, win.y + 150], [wx + win.w, win.y + win.h]], ROOM_IT.hills, true);
  windowBars(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame);
  fillRoundRect(ctx, wx - 40, win.y + win.h + 6, win.w + 80, 22, 4, ROOMS.sill);
  ctx.fillStyle = ROOMS.sillShade;
  ctx.fillRect(wx - 40, win.y + win.h + 24, win.w + 80, 4);
  fillRoundRect(ctx, x0 + 50, 470, 150, 150, 26, ROOMS.armchairShade);
  fillRoundRect(ctx, x0 + 66, 420, 118, 120, 22, ROOMS.armchair);
  fillRoundRect(ctx, x0 + 40, 500, 40, 110, 18, ROOMS.armchair);
  fillRoundRect(ctx, x0 + 170, 500, 40, 110, 18, ROOMS.armchair);
  floor(ctx, x0, w, ROOM_IT);
  fillEllipse(ctx, x0 + 380, FLOOR_Y + 30, 200, 20, ROOMS.rug);
  ctx.restore();
}

/**
 * The darkness of the power cut (door 3): the half goes dark except a soft circle of light around (lx, ly).
 */
export function drawDarkness(ctx, x0, w, lx, ly, r = 230, alpha = 0.86) {
  const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
  g.addColorStop(0, hexAlpha(ROOMS.dark, 0));
  g.addColorStop(0.45, hexAlpha(ROOMS.dark, alpha * 0.35));
  g.addColorStop(1, hexAlpha(ROOMS.dark, alpha));
  ctx.save();
  roundRect(ctx, x0, 0, w, 720, 0);
  ctx.clip();
  ctx.fillStyle = g;
  ctx.fillRect(x0, 0, w, 720);
  ctx.restore();
}

/**
 * Door 5, his first-class compartment on the night train: a big window (night land, or the tunnel), curtains,
 * a luggage rack, a plush seat, a small table with a lamp. opts.t (the land moves), opts.tunnel,
 * opts.inWindow(ctx, x, y, w, h) draws into the window, clipped (station signs).
 */
export function drawTrain(ctx, x0, w, opts = {}) {
  const t = opts.t || 0;
  const win = PLATE_WINDOWS.train;
  half(ctx, x0, w, ROOMS.trainPanel);
  ctx.fillStyle = ROOMS.trainWall;
  ctx.fillRect(x0, 420, w, 300);
  ctx.fillStyle = ROOMS.trainBrass;
  ctx.fillRect(x0, 416, w, 6);
  const wx = x0 + win.x;
  fillRoundRect(ctx, wx - 12, win.y - 12, win.w + 24, win.h + 24, 26, ROOMS.trainWallShade);
  ctx.save();
  roundRect(ctx, wx, win.y, win.w, win.h, 18);
  ctx.clip();
  if (opts.tunnel) {
    ctx.fillStyle = ROOMS.tunnel;
    ctx.fillRect(wx, win.y, win.w, win.h);
    for (let i = 0; i < 3; i++) {
      const lxx = wx + ((i * 140 - t * 900) % (win.w + 200) + win.w + 200) % (win.w + 200) - 100;
      fillRoundRect(ctx, lxx, win.y + 40, 70, 5, 2.5, hexAlpha(ROOMS.tunnelLight, 0.8));
    }
  } else {
    const g = ctx.createLinearGradient(0, win.y, 0, win.y + win.h);
    g.addColorStop(0, ROOM_DK.skyTop);
    g.addColorStop(1, ROOM_DK.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(wx, win.y, win.w, win.h);
    drawMoon(ctx, wx + 250, win.y + 50, 20);
    const off = (t * 160) % 400;
    for (let i = -1; i < 3; i++) {
      const hx = wx + i * 400 - off;
      fillShape(ctx, [[hx, win.y + win.h], [hx, win.y + 170], [hx + 120, win.y + 140], [hx + 260, win.y + 175],
        [hx + 400, win.y + 160], [hx + 400, win.y + win.h]], ROOMS.nightHill, true);
      for (let j = 0; j < 4; j++) fillCircle(ctx, hx + 60 + j * 70, win.y + 186 + (j % 2) * 10, 2.4, ROOMS.townLight);
    }
    fillShape(ctx, [[wx, win.y + win.h], [wx, win.y + win.h - 16], [wx + win.w, win.y + win.h - 22], [wx + win.w, win.y + win.h]],
      ROOM_DK.snow);
    snowIn(ctx, wx, win.y, win.w, win.h, t, 24, -1.2);
    if (opts.inWindow) opts.inWindow(ctx, wx, win.y, win.w, win.h);
  }
  ctx.restore();
  for (const cx of [wx - 22, wx + win.w - 6]) {
    fillShape(ctx, [[cx, win.y - 20], [cx + 28, win.y - 20], [cx + 18, win.y + 120], [cx + 26, win.y + win.h + 20],
      [cx, win.y + win.h + 20]], ROOMS.trainSeat, true);
  }
  ctx.fillStyle = ROOMS.trainBrass;
  ctx.fillRect(x0 + 380, 56, w - 380, 5);
  ctx.fillRect(x0 + 380, 82, w - 380, 5);
  fillRoundRect(ctx, x0 + 420, 250, 180, 300, 34, ROOMS.trainSeatShade);
  fillRoundRect(ctx, x0 + 432, 262, 156, 280, 28, ROOMS.trainSeat);
  fillRoundRect(ctx, x0 + 456, 270, 108, 46, 12, ROOMS.trainHeadrest);
  fillRoundRect(ctx, x0 + 410, 540, 200, 60, 20, ROOMS.trainSeatShade);
  fillRoundRect(ctx, x0 + 200, 520, 220, 14, 4, ROOMS.trainTable);
  ctx.fillStyle = ROOMS.trainTable;
  ctx.fillRect(x0 + 300, 534, 16, FLOOR_Y - 534);
  ctx.fillStyle = ROOMS.trainBrass;
  ctx.fillRect(x0 + 244, 470, 4, 50);
  glow(ctx, x0 + 246, 470, 90, ROOM_DK.lampGlow, 0.35);
  fillShape(ctx, [[x0 + 226, 476], [x0 + 266, 476], [x0 + 256, 452], [x0 + 236, 452]], ROOMS.trainSeat);
  ctx.fillStyle = ROOMS.trainWallShade;
  ctx.fillRect(x0, FLOOR_Y, w, 720 - FLOOR_Y);
  ctx.fillStyle = ROOMS.rugShade;
  for (let yy = FLOOR_Y + 20; yy < 720; yy += 22) ctx.fillRect(x0, yy, w, 2);
  ctx.restore();
}

function garland(ctx, x0, w) {
  ctx.lineWidth = 9;
  ctx.strokeStyle = ROOMS.garland;
  ctx.beginPath();
  for (let i = 0; i < Math.ceil(w / 160); i++) {
    const ax = x0 + i * 160;
    ctx.moveTo(ax, 44);
    ctx.quadraticCurveTo(ax + 80, 84, ax + 160, 44);
  }
  ctx.stroke();
  for (let i = 0; i <= Math.ceil(w / 160); i++) fillCircle(ctx, x0 + i * 160, 46, 6, SHARED.heartRed);
}

/** Door 5, her dad's living room, where she wraps the family's presents: sofa, low table, window, garland. */
export function drawLivingIT(ctx, x0, w) {
  const win = PLATE_WINDOWS.livingIT;
  half(ctx, x0, w, ROOMS.itLiving);
  ctx.fillStyle = ROOMS.itLivingShade;
  ctx.fillRect(x0, 0, w, 36);
  garland(ctx, x0, w);
  const wx = x0 + win.x;
  windowFrame(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame, ROOM_IT.skyTop, ROOM_IT.skyBottom);
  drawMoon(ctx, wx + 120, win.y + 50, 18);
  fillShape(ctx, [[wx, win.y + win.h], [wx, win.y + 130], [wx + 100, win.y + 116], [wx + win.w, win.y + 134],
    [wx + win.w, win.y + win.h]], ROOM_IT.hills, true);
  windowBars(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame);
  fillRoundRect(ctx, x0 + 40, 420, 300, 130, 30, ROOMS.armchairShade);
  fillRoundRect(ctx, x0 + 60, 470, 260, 110, 20, ROOMS.armchair);
  fillRoundRect(ctx, x0 + 26, 470, 50, 130, 22, ROOMS.armchair);
  fillRoundRect(ctx, x0 + 304, 470, 50, 130, 22, ROOMS.armchair);
  floor(ctx, x0, w, ROOM_IT);
  fillEllipse(ctx, x0 + 330, FLOOR_Y + 34, 260, 22, ROOMS.rug);
  fillRoundRect(ctx, x0 + 150, 590, 300, 14, 4, ROOMS.tableWood);
  ctx.fillStyle = ROOMS.tableWood;
  ctx.fillRect(x0 + 166, 604, 10, 40);
  ctx.fillRect(x0 + 424, 604, 10, 40);
  ctx.restore();
}

/**
 * Door 6, his side: a dark, snowy street in Piedmont at night: far houses with warm windows, her dad's house
 * facade at the right edge (the front door is a prop), snow on the ground, the moon. opts.t (snow).
 */
export function drawStreetIT(ctx, x0, w, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  roundRect(ctx, x0, 0, w, 720, 0);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, ROOMS.streetSky);
  g.addColorStop(1, ROOMS.streetSkyLow);
  ctx.fillStyle = g;
  ctx.fillRect(x0, 0, w, 720);
  drawMoon(ctx, x0 + 150, 110, 30);
  const houses = [[0, 300, 140], [130, 340, 120], [240, 280, 130], [360, 330, 110]];
  for (const [hx, hy, hw] of houses) {
    fillShape(ctx, [[x0 + hx, 600], [x0 + hx, hy], [x0 + hx + hw / 2, hy - 50], [x0 + hx + hw, hy], [x0 + hx + hw, 600]],
      ROOMS.houseFar);
    for (let i = 0; i < 2; i++) fillRoundRect(ctx, x0 + hx + 24 + i * 50, hy + 40, 22, 28, 3, hexAlpha(ROOMS.townLight, 0.85));
  }
  const fx = x0 + w - 250;
  ctx.fillStyle = ROOMS.facade;
  ctx.fillRect(fx, 140, 260, 470);
  ctx.fillStyle = ROOMS.facadeShade;
  ctx.fillRect(fx, 140, 260, 16);
  fillShape(ctx, [[fx - 20, 150], [fx + 130, 60], [fx + 280, 150]], ROOMS.roof);
  fillRoundRect(ctx, fx + 40, 210, 70, 90, 4, ROOMS.townLight);
  fillRoundRect(ctx, fx + 14, 206, 22, 98, 3, ROOMS.shutter);
  fillRoundRect(ctx, fx + 114, 206, 22, 98, 3, ROOMS.shutter);
  glow(ctx, fx + 75, 255, 110, ROOMS.townLight, 0.25);
  fillRoundRect(ctx, fx + 160, 210, 70, 90, 4, ROOMS.townLight);
  fillShape(ctx, [[x0, 720], [x0, 604], [x0 + w * 0.3, 594], [x0 + w * 0.7, 606], [x0 + w, 598], [x0 + w, 720]],
    ROOMS.snowGround, true);
  fillShape(ctx, [[x0, 720], [x0, 650], [x0 + w * 0.5, 640], [x0 + w, 652], [x0 + w, 720]], ROOMS.snowShade, true);
  snowIn(ctx, x0, 0, w, 600, t, 50);
  ctx.restore();
}

/**
 * Door 6, her side: her dad's dining room on Christmas Eve: wainscot, a window with the moon, the table laid
 * with a cloth, a garland. The front door (left edge, toward him) and the tree are props.
 */
export function drawDiningIT(ctx, x0, w) {
  const win = PLATE_WINDOWS.diningIT;
  half(ctx, x0, w, ROOMS.dining);
  ctx.fillStyle = ROOMS.diningShade;
  ctx.fillRect(x0, 0, w, 36);
  ctx.fillStyle = ROOMS.wainscot;
  ctx.fillRect(x0, 430, w, FLOOR_Y - 430);
  garland(ctx, x0, w);
  const wx = x0 + win.x;
  windowFrame(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame, ROOM_IT.skyTop, ROOM_IT.skyBottom);
  drawMoon(ctx, wx + 110, win.y + 52, 18);
  snowIn(ctx, wx, win.y, win.w, win.h, 0, 14);
  windowBars(ctx, wx, win.y, win.w, win.h, ROOM_IT.windowFrame);
  ctx.fillStyle = ROOMS.tableWood;
  ctx.fillRect(x0 + 230, 520, 12, FLOOR_Y - 520);
  ctx.fillRect(x0 + 520, 520, 12, FLOOR_Y - 520);
  fillRoundRect(ctx, x0 + 200, 500, 360, 16, 4, ROOMS.tableWood);
  fillShape(ctx, [[x0 + 196, 498], [x0 + 564, 498], [x0 + 570, 552], [x0 + 190, 552]], ROOMS.tablecloth);
  ctx.fillStyle = ROOMS.tableclothShade;
  ctx.fillRect(x0 + 190, 546, 380, 6);
  floor(ctx, x0, w, ROOM_IT);
  ctx.restore();
}

/**
 * Door 6 after the divider slides away: one room for the first time. Her dad's dining room, now the whole width;
 * the left part keeps his cool palette (a big window onto the snowy street, the moon), the right part hers.
 */
export function drawMergedRoom(ctx, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 1280, 0);
  g.addColorStop(0, ROOM_DK.wall);
  g.addColorStop(0.45, ROOMS.dining);
  g.addColorStop(1, ROOMS.dining);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = ROOMS.wainscot;
  ctx.fillRect(0, 430, 1280, FLOOR_Y - 430);
  garland(ctx, 0, 1280);
  windowFrame(ctx, 80, 110, 300, 230, ROOM_DK.windowFrame, ROOM_DK.skyTop, ROOM_DK.skyBottom);
  drawMoon(ctx, 300, 160, 24);
  snowIn(ctx, 80, 110, 300, 230, t, 30);
  fillShape(ctx, [[80, 340], [80, 312], [200, 300], [380, 318], [380, 340]], ROOM_DK.snow, true);
  windowBars(ctx, 80, 110, 300, 230, ROOM_DK.windowFrame);
  drawPaperHeart(ctx, 150, 200, 22);
  drawMergedTable(ctx);
  floor(ctx, 0, 640, ROOM_DK);
  floor(ctx, 640, 640, ROOM_IT);
  ctx.restore();
}

/** The merged room's table (drawn again over the people who stand behind it). Its cloth hangs down to near the
 *  floor, so the people behind it are cut cleanly at the table: no hands or arms show under the top (M8). */
export function drawMergedTable(ctx) {
  fillShape(ctx, [[384, 548], [946, 548], [954, 624], [376, 624]], ROOMS.tablecloth);
  ctx.fillStyle = ROOMS.tableclothShade;
  for (const x of [470, 575, 665, 755, 850]) ctx.fillRect(x, 556, 3, 64);
  ctx.fillRect(376, 616, 578, 8);
  fillShape(ctx, [[386, 498], [944, 498], [950, 552], [380, 552]], ROOMS.tablecloth);
  ctx.fillStyle = ROOMS.tableclothShade;
  ctx.fillRect(380, 546, 570, 6);
}

/** Ring waves over her laptop while the call rings. */
export function drawRinging(ctx, at, t) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.4 + i / 3) % 1;
    ctx.strokeStyle = hexAlpha(SHARED.badge, 0.9 * (1 - k));
    ctx.beginPath();
    ctx.arc(at.x, at.y, 10 + k * 26, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
