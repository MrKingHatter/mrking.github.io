/** rooms.js - the two halves: Mikkel's kitchen in Denmark and Stefy's dad's kitchen in Piedmont */
import { ROOM_DK, ROOM_IT, SHARED } from './palette.js';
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

/** Duckie, the plushie Stefy gave Mikkel: a little white crocheted round chick with a yellow crown. */
export function drawDuckie(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  fillEllipse(ctx, -7, -1.5, 6, 3, SHARED.duckFeet);
  fillEllipse(ctx, 7, -1.5, 6, 3, SHARED.duckFeet);
  fillEllipse(ctx, 0, -20, 17, 20, SHARED.duckShade);
  fillEllipse(ctx, -1.5, -21, 15, 18.5, SHARED.duck);
  fillEllipse(ctx, -15, -16, 4.5, 7, SHARED.duckShade, 0.35);
  fillEllipse(ctx, 15, -16, 4.5, 7, SHARED.duckShade, -0.35);
  fillShape(ctx, [[-7, -38], [-8, -47], [-3, -42], [0, -49], [3, -42], [8, -47], [7, -38]], SHARED.duckCrown);
  fillCircle(ctx, -8, -25, 2.4, SHARED.ink);
  fillCircle(ctx, 8, -25, 2.4, SHARED.ink);
  fillCircle(ctx, -7.3, -25.8, 0.8, SHARED.heartWhite);
  fillCircle(ctx, 8.7, -25.8, 0.8, SHARED.heartWhite);
  fillEllipse(ctx, 0, -19.5, 7, 2.6, SHARED.beak);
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

/** Mikkel's kitchen, Denmark: cool winter night, warm pendant lamp, snow, paper heart, Duckie. */
export function drawKitchenDK(ctx, x0, w, t = 0) {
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
  drawDuckie(ctx, x0 + 120, COUNTER_Y + 2, 1);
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
