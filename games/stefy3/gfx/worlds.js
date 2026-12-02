/** worlds.js - the game-night worlds (D.E.L.I.V.E.R. mansion, P.E.A.K.Y. mountain) and the real-life strips below */
import { MANSION, PEAK, STRIP, ROOM_DK, ROOM_IT, SHARED, PROPS } from './palette.js';
import { fillRoundRect, fillEllipse, fillCircle, fillShape, glow, hexAlpha, roundRect, fillStar } from './shapes.js';
import { drawMoon, drawDuckie, drawPeach } from './rooms.js';
import {
  drawVan, drawFrontDoor, drawGameDesk, drawRadiator, drawTV, drawChristmasTree,
} from './props.js';

// Mansion floors (world space, y = the floor surface) and stairs, for the carry world (door 2).
export const MANSION_FLOORS = { attic: 170, first: 330, ground: 490 };
export const MANSION_STAIRS = [
  { x0: 120, y0: 170, x1: 300, y1: 330 },
  { x0: 760, y0: 330, x1: 580, y1: 490 },
];
const SUMMIT_TREE_H = 170;
// Mountain ledges (x0, x1, y = the snow surface), bottom to top; the last is the summit (door 4).
export const PEAK_LEDGES = [
  { x0: 40, x1: 250, y: 470 }, { x0: 290, x1: 450, y: 420 }, { x0: 490, x1: 640, y: 366 },
  { x0: 670, x1: 800, y: 316 }, { x0: 830, x1: 960, y: 270 }, { x0: 990, x1: 1220, y: 232 },
];

function sky(ctx, x0, y0, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
}

function stairs(ctx, s, steps = 8) {
  const dir = Math.sign(s.x1 - s.x0);
  const sw = Math.abs(s.x1 - s.x0) / steps;
  const sh = (s.y1 - s.y0) / steps;
  const pts = [[s.x0, s.y0]];
  for (let i = 0; i < steps; i++) {
    pts.push([s.x0 + dir * (i + 1) * sw, s.y0 + i * sh]);
    pts.push([s.x0 + dir * (i + 1) * sw, s.y0 + (i + 1) * sh]);
  }
  pts.push([s.x0 + dir * steps * sw - dir * 30, s.y1]);
  pts.push([s.x0, s.y0 + 26]);
  fillShape(ctx, pts, MANSION.stair);
  for (let i = 0; i < steps; i++) {
    ctx.fillStyle = MANSION.stairShade;
    const x = dir > 0 ? s.x0 + i * sw : s.x0 - (i + 1) * sw;
    ctx.fillRect(x, s.y0 + (i + 1) * sh - 3, sw, 3);
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = MANSION.rail;
  ctx.beginPath();
  ctx.moveTo(s.x0, s.y0 - 44);
  ctx.lineTo(s.x1, s.y1 - 44);
  ctx.stroke();
  for (let i = 1; i < steps; i += 2) {
    const x = s.x0 + dir * (i + 0.5) * sw;
    ctx.fillStyle = MANSION.rail;
    ctx.fillRect(x - 1.5, s.y0 + i * sh - 44, 3, 44);
  }
}

function portrait(ctx, x, y, t) {
  fillRoundRect(ctx, x - 30, y - 38, 60, 76, 4, MANSION.frame);
  fillRoundRect(ctx, x - 24, y - 32, 48, 64, 2, MANSION.portrait);
  fillShape(ctx, [[x - 18, y + 32], [x + 18, y + 32], [x + 14, y + 8], [x - 14, y + 8]], MANSION.wallShade);
  fillCircle(ctx, x, y - 6, 13, MANSION.portraitFace);
  // The eyes follow you (they drift with t).
  const ex = Math.sin(t * 0.8) * 2.5;
  fillCircle(ctx, x - 5 + ex, y - 7, 2, MANSION.rail);
  fillCircle(ctx, x + 5 + ex, y - 7, 2, MANSION.rail);
  fillRoundRect(ctx, x - 9, y + 1, 18, 3, 1.5, MANSION.rail);
}

function cobweb(ctx, x, y, s, flip) {
  ctx.strokeStyle = hexAlpha(MANSION.cobweb, 0.5);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    const a = (i / 4) * Math.PI / 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + flip * Math.cos(a) * s, y + Math.sin(a) * s);
  }
  for (const r of [0.4, 0.7, 1]) {
    ctx.moveTo(x + flip * s * r, y);
    for (let i = 1; i <= 4; i++) {
      const a = (i / 4) * Math.PI / 2;
      ctx.lineTo(x + flip * Math.cos(a) * s * r, y + Math.sin(a) * s * r);
    }
  }
  ctx.stroke();
}

/**
 * The D.E.L.I.V.E.R. haunted mansion, cut open like a doll's house: attic, first floor, ground floor, two
 * staircases, the front door open to the drive and the van, the moon in the sky. Drawn into (x0, y0, w, h);
 * world coordinates are 1280 x 500 scaled to fit.
 */
export function drawMansion(ctx, x0, y0, w, h, t = 0) {
  ctx.save();
  roundRect(ctx, x0, y0, w, h, 0);
  ctx.clip();
  ctx.translate(x0, y0);
  ctx.scale(w / 1280, h / 500);
  sky(ctx, 0, 0, 1280, 500, MANSION.skyTop, MANSION.skyBottom);
  for (let i = 0; i < 18; i++) fillCircle(ctx, 930 + (i * 67) % 340, 14 + (i * 41) % 180, 1.2 + (i % 3) * 0.5, PEAK.star);
  drawMoon(ctx, 1170, 70, 26);
  // Outside: bare tree, fence, ground, drive.
  fillShape(ctx, [[1000, 490], [1008, 360], [990, 320], [1006, 330], [1014, 300], [1020, 340], [1040, 310],
    [1026, 370], [1020, 490]], MANSION.tree);
  ctx.fillStyle = MANSION.fence;
  for (let fx = 930; fx < 1280; fx += 22) fillShape(ctx, [[fx, 490], [fx, 452], [fx + 5, 446], [fx + 10, 452], [fx + 10, 490]], MANSION.fence);
  ctx.fillRect(920, 462, 360, 5);
  ctx.fillStyle = MANSION.grass;
  ctx.fillRect(900, 488, 380, 12);
  ctx.fillStyle = MANSION.drive;
  ctx.fillRect(900, 490, 380, 10);
  drawVan(ctx, 1120, 492, { scale: 0.92 });
  // The house: roof band, attic, walls.
  fillShape(ctx, [[40, 76], [470, 24], [900, 76], [900, 490], [40, 490]], MANSION.wall);
  fillShape(ctx, [[40, 76], [470, 24], [900, 76], [900, 170], [40, 170]], MANSION.attic);
  ctx.fillStyle = MANSION.stripe;
  for (let sx = 60; sx < 900; sx += 40) {
    ctx.fillRect(sx, 184, 14, 146);
    ctx.fillRect(sx, 344, 14, 146);
  }
  fillShape(ctx, [[14, 74], [470, 6], [926, 74], [926, 92], [470, 26], [14, 92]], MANSION.roof);
  fillShape(ctx, [[14, 74], [470, 6], [926, 74], [920, 80], [470, 14], [20, 80]], MANSION.roofEdge);
  ctx.fillStyle = MANSION.roof;
  ctx.fillRect(28, 90, 12, 400);
  ctx.fillRect(900, 90, 12, 290);
  // Attic: boxes, round window, cobwebs.
  fillCircle(ctx, 470, 96, 26, MANSION.frame);
  fillCircle(ctx, 470, 96, 21, MANSION.skyBottom);
  fillCircle(ctx, 478, 90, 6, SHARED.moon);
  for (const [bx, bw, bh] of [[560, 60, 44], [626, 44, 30], [700, 70, 56], [380, 50, 36]]) {
    fillRoundRect(ctx, bx, 170 - bh, bw, bh, 3, MANSION.box);
    ctx.fillStyle = MANSION.boxShade;
    ctx.fillRect(bx, 170 - bh + 8, bw, 4);
  }
  cobweb(ctx, 120, 66, 46, 1);
  cobweb(ctx, 820, 66, 46, -1);
  // Floors (with the stair openings).
  ctx.fillStyle = MANSION.floor;
  ctx.fillRect(300, 170, 600, 14);
  ctx.fillRect(40, 170, 60, 14);
  ctx.fillRect(40, 330, 520, 14);
  ctx.fillRect(780, 330, 120, 14);
  ctx.fillStyle = MANSION.floorShade;
  ctx.fillRect(300, 182, 600, 2);
  ctx.fillRect(40, 342, 520, 2);
  ctx.fillRect(40, 488, 860, 4);
  for (const s of MANSION_STAIRS) stairs(ctx, s);
  // First floor: portraits, chandelier, window.
  portrait(ctx, 380, 250, t);
  portrait(ctx, 640, 250, t + 2);
  ctx.fillStyle = MANSION.rail;
  ctx.fillRect(509, 184, 2, 40);
  glow(ctx, 510, 236, 120, MANSION.candleGlow, 0.22);
  fillShape(ctx, [[470, 232], [550, 232], [530, 248], [490, 248]], MANSION.chandelier);
  for (const cx of [478, 496, 524, 542]) {
    fillRoundRect(ctx, cx - 2, 220, 4, 12, 1, PROPS.candle);
    fillEllipse(ctx, cx, 216, 2.5, 4.5, PROPS.flame);
  }
  fillRoundRect(ctx, 790, 214, 80, 86, 6, MANSION.frame);
  fillRoundRect(ctx, 796, 220, 68, 74, 4, MANSION.windowLit);
  ctx.fillStyle = MANSION.frame;
  ctx.fillRect(828, 220, 4, 74);
  // Ground floor: rug, grandfather clock, the open front door.
  fillEllipse(ctx, 300, 486, 140, 10, MANSION.rugRed);
  fillRoundRect(ctx, 80, 380, 40, 108, 6, MANSION.clock);
  fillCircle(ctx, 100, 404, 13, MANSION.clockFace);
  ctx.fillStyle = MANSION.rail;
  ctx.fillRect(99, 394, 2, 11);
  ctx.fillRect(99, 403, 8, 2);
  ctx.fillStyle = MANSION.skyBottom;
  ctx.fillRect(900, 380, 12, 110);
  fillShape(ctx, [[912, 380], [948, 372], [948, 498], [912, 490]], MANSION.stairShade);
  ctx.restore();
}

/** The giant Christmas tree on the summit, with a slot (or the star) on top; opts.star. */
export function drawSummitTree(ctx, x, y, opts = {}) {
  drawChristmasTree(ctx, x, y, { h: SUMMIT_TREE_H, lights: opts.star !== false, star: opts.star !== false });
  if (opts.star === false) {
    const top = -26 - 3 * SUMMIT_TREE_H * 0.2 - SUMMIT_TREE_H * 0.34;
    fillCircle(ctx, x, y + top - 6, 5, PROPS.gold);
  }
}

/**
 * The P.E.A.K.Y. mountain: a starry night, far peaks, a snowy face with ledges (PEAK_LEDGES) climbing to the
 * summit and its giant Christmas tree, the moon. Drawn into (x0, y0, w, h); world coordinates are 1280 x 500.
 * opts.star = the star is on the tree; opts.t = seconds (twinkle).
 */
export function drawPeak(ctx, x0, y0, w, h, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  roundRect(ctx, x0, y0, w, h, 0);
  ctx.clip();
  ctx.translate(x0, y0);
  ctx.scale(w / 1280, h / 500);
  sky(ctx, 0, 0, 1280, 500, PEAK.skyTop, PEAK.skyBottom);
  for (let i = 0; i < 40; i++) {
    const tw = 0.6 + Math.sin(t * 2 + i) * 0.4;
    fillCircle(ctx, (i * 97) % 1280, 10 + (i * 53) % 220, 1 + (i % 3) * 0.5, hexAlpha(PEAK.star, tw));
  }
  drawMoon(ctx, 170, 80, 28);
  fillShape(ctx, [[0, 360], [140, 250], [260, 320], [420, 200], [560, 300], [700, 230], [820, 300], [1280, 260],
    [1280, 500], [0, 500]], PEAK.far);
  fillShape(ctx, [[400, 216], [420, 200], [440, 214], [430, 222]], PEAK.farSnow);
  fillShape(ctx, [[684, 242], [700, 230], [716, 242]], PEAK.farSnow);
  // The climbing face.
  fillShape(ctx, [[0, 500], [0, 470], [250, 440], [450, 390], [640, 336], [800, 288], [960, 244], [1000, 232],
    [1220, 232], [1280, 300], [1280, 500]], PEAK.rock);
  fillShape(ctx, [[260, 500], [300, 450], [470, 410], [520, 500]], PEAK.rockShade);
  fillShape(ctx, [[660, 500], [700, 360], [820, 320], [880, 500]], PEAK.rockShade);
  fillShape(ctx, [[1040, 500], [1080, 300], [1200, 290], [1240, 500]], PEAK.rockShade);
  for (const l of PEAK_LEDGES) {
    fillRoundRect(ctx, l.x0, l.y, l.x1 - l.x0, 16, 8, PEAK.ledgeShade);
    fillShape(ctx, [[l.x0, l.y + 6], [l.x0 + 10, l.y - 6], [(l.x0 + l.x1) / 2, l.y - 9], [l.x1 - 10, l.y - 6],
      [l.x1, l.y + 6]], PEAK.ledge, true);
  }
  drawSummitTree(ctx, 1110, 232, { star: !!opts.star });
  ctx.restore();
}

/** Frames a strip (a real room shrunk along the bottom on game nights), clipped to (x0, y0, w, h). */
function strip(ctx, x0, y0, w, h, wall, floor, draw) {
  ctx.save();
  roundRect(ctx, x0, y0, w, h, 0);
  ctx.clip();
  ctx.fillStyle = wall;
  ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = floor;
  ctx.fillRect(x0, y0 + h - 26, w, 26);
  ctx.translate(x0, y0);
  draw();
  ctx.restore();
  ctx.fillStyle = STRIP.frame;
  ctx.fillRect(x0, y0, w, 4);
}

function stripWindow(ctx, x, y, w, h, frame, top, bottom, moonX) {
  fillRoundRect(ctx, x - 6, y - 6, w + 12, h + 12, 5, frame);
  sky(ctx, x, y, w, h, top, bottom);
  if (moonX !== null) drawMoon(ctx, x + moonX, y + 26, 12);
  ctx.fillStyle = frame;
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
}

/**
 * A real-life strip under a game night. kind: 'dkDesk' (door 2, his flat: desk, Duckie, front door),
 * 'itDesk' (door 2, her room: desk), 'dkCold' (door 4, his flat: the radiator, snow), 'itTV' (door 4, her
 * living room: the TV). opts: ringing (his doorbell), duckie (Duckie fallen on the keyboard), heat (radiator on),
 * tv (on). People are drawn by the scene on top.
 */
export function drawStrip(ctx, kind, x0, y0, w, h, opts = {}) {
  const floorY = h - 26;
  if (kind === 'dkDesk' || kind === 'dkCold') {
    strip(ctx, x0, y0, w, h, STRIP.dkWall, STRIP.dkFloor, () => {
      stripWindow(ctx, 40, 34, 120, 90, ROOM_DK.windowFrame, ROOM_DK.skyTop, ROOM_DK.skyBottom, 86);
      for (let i = 0; i < 10; i++) fillCircle(ctx, 46 + (i * 37) % 110, 40 + (i * 23) % 80, 1.6, ROOM_DK.snow);
      if (kind === 'dkDesk') {
        drawGameDesk(ctx, 300, floorY - 40, { duckie: opts.duckie });
        ctx.fillStyle = PROPS.woodShade;
        ctx.fillRect(220, floorY - 40, 8, 40);
        ctx.fillRect(372, floorY - 40, 8, 40);
        if (!opts.duckie) drawDuckie(ctx, 210, floorY - 52, 0.7);
        drawFrontDoor(ctx, w - 110, floorY, { style: 'dk', ringing: opts.ringing, scale: 0.8 });
      } else {
        drawRadiator(ctx, 330, floorY - 6, { on: opts.heat });
        if (!opts.heat) {
          for (let i = 0; i < 5; i++) fillStar(ctx, 220 + i * 60, 40 + (i % 2) * 20, 5, 2, 6, hexAlpha(STRIP.dkCold, 0.6));
        }
        drawDuckie(ctx, 500, floorY, 0.7);
      }
    });
  } else {
    strip(ctx, x0, y0, w, h, STRIP.itWall, STRIP.itFloor, () => {
      stripWindow(ctx, w - 160, 34, 120, 90, ROOM_IT.windowFrame, ROOM_IT.skyTop, ROOM_IT.skyBottom, 40);
      drawPeach(ctx, w - 70, 136);
      if (kind === 'itDesk') {
        ctx.fillStyle = PROPS.woodShade;
        ctx.fillRect(140, floorY - 40, 8, 40);
        ctx.fillRect(300, floorY - 40, 8, 40);
        fillRoundRect(ctx, 130, floorY - 48, 190, 10, 3, PROPS.wood);
        fillShape(ctx, [[180, floorY - 48], [168, floorY - 100], [258, floorY - 100], [262, floorY - 48]], PROPS.monitor);
        fillShape(ctx, [[184, floorY - 54], [174, floorY - 95], [254, floorY - 95], [256, floorY - 54]], PROPS.screenGame);
        fillRoundRect(ctx, 30, floorY - 150, 60, 150, 4, PROPS.doorIT);
        fillCircle(ctx, 80, floorY - 76, 4, PROPS.gold);
      } else {
        drawTV(ctx, 260, floorY, { on: opts.tv, scale: 0.85 });
      }
    });
  }
}

/** Snow falling over a rect (doors 2, 4 and 6), deterministic in t. */
export function drawSnowfall(ctx, x0, y0, w, h, t, count = 40) {
  for (let i = 0; i < count; i++) {
    const sx = x0 + ((i * 53 + t * 14 * (1 + (i % 3))) % w);
    const sy = y0 + ((i * 37 + t * 34 * (1 + (i % 2))) % h);
    fillCircle(ctx, sx, sy, 1.4 + (i % 3) * 0.6, hexAlpha(ROOM_DK.snow, 0.85));
  }
}
