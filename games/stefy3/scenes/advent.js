/** advent.js - the Advent calendar menu: six doors between his half and hers; doors unlock in order */
import { Scene } from '../../engine/index.js';
import { MENU, ROOM_DK, ROOM_IT, SHARED } from '../gfx/palette.js';
import { fillRoundRect, fillCircle, fillShape, glow, hexAlpha } from '../gfx/shapes.js';
import { drawFigure, MIKKEL, STEFY } from '../gfx/figures.js';
import { drawMoon, drawDuckie, drawPaperHeart } from '../gfx/rooms.js';
import { drawSunflower } from '../gfx/props.js';
import { bob, progress, squash, easeOutCubic } from '../gfx/tween.js';
import { ADVENT, DESIGN_W, DESIGN_H, font } from '../core/layout.js';
import { Bubbles, headAnchor } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { DOOR_COUNT } from '../core/progress.js';
import { HINT_NUDGE_S, HINT_ARROW_S, FADE_S, DOOR_OPEN_S } from '../data/pacing.js';
import { ADVENT_TEXT, DOORS } from '../data/script-menus.js';

const DOOR_COLORS = [MENU.doorCream, MENU.doorRed, MENU.doorGreen];
const PANEL_OPEN_W = 26;
// Each door's scene.
const SCENES = { 1: 'door1', 2: 'door2', 3: 'door3', 4: 'door4', 5: 'door5', 6: 'door6' };

export class AdventScene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('advent');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this._timers = new Timers();
    this._opening = null;
    this._pressed = new Map();
    this._t0 = 0;
  }

  enter(params = {}) {
    const g = this.world.globals;
    this._t0 = g.clock.now;
    this._opening = null;
    this._pressed.clear();
    this.bubbles.clearAll();
    this.hints.progress();
    this._timers.clear();
    this._game.music.scene = 'advent';
    this._game.music.play('advent');
    const prog = this._game.progress;
    const now = g.clock.now;
    if (prog.nextDoor() === null) {
      this._timers.at(now + 0.6, () => this._stefy(ADVENT_TEXT.allDone));
    } else if (params.from === 'title' && prog.data.done.length === 0) {
      const [a, b] = ADVENT_TEXT.first;
      this._timers.at(now + 0.6, () => this._stefy(a));
      this._timers.at(now + 0.6 + 3.2, () => this._mikkel(b));
    } else if (params.done) {
      const line = ADVENT_TEXT.back[(params.done - 1) % ADVENT_TEXT.back.length];
      this._timers.at(now + 0.6, () => this._stefy(line));
    }
  }

  exit() {
    this.bubbles.clearAll();
    this._timers.clear();
  }

  // On the menu only hints wait for a click; every other line leaves after its dwell.
  _stefy(line) {
    return this.bubbles.say({ needed: line.kind === 'hint', ...line }, ADVENT.bubbleStefy, headAnchor(STEFY, ADVENT.stefy));
  }

  _mikkel(line) {
    return this.bubbles.say({ needed: line.kind === 'hint', ...line }, ADVENT.bubbleMikkel,
      headAnchor(MIKKEL, ADVENT.mikkel));
  }

  /** The hint target: the next door to open (top centre of it), or null when all are done. */
  hintTarget() {
    const n = this._game.progress.nextDoor();
    if (!n) return null;
    const r = ADVENT.doors[n - 1];
    return { x: r.x + r.w / 2, y: r.y + 4 };
  }

  update(dt) {
    const g = this.world.globals;
    const now = g.clock.now;
    const pointer = g.pointer;
    const ctx = g.renderer.ctx;
    this._timers.update(now);
    this.bubbles.update(dt);
    if (this._opening) return;
    this.hints.update(dt);
    if (this.hints.takeNudge() && this.hintTarget()) this._stefy(ADVENT_TEXT.nudge);

    ADVENT.doors.forEach(r => pointer.over(r));
    pointer.over(ADVENT.ask);
    if (!pointer.pressed) return;
    if (this.bubbles.press(pointer, ctx)) return;
    if (pointer.clicked(ADVENT.ask)) {
      this._game.music.sfx('click');
      this._stefy(this.hintTarget() ? ADVENT_TEXT.hint : ADVENT_TEXT.allDone);
      return;
    }
    const i = ADVENT.doors.findIndex(r => pointer.clicked(r));
    if (i < 0) return;
    const n = i + 1;
    this._pressed.set(n, now);
    if (!this._game.progress.isUnlocked(n)) {
      this._game.music.sfx('click');
      this._stefy({ ...ADVENT_TEXT.locked, needed: false });
      return;
    }
    this.hints.progress();
    this.bubbles.clearAll();
    this._game.music.sfx('doorbell');
    this._opening = { n, t0: now };
    this._timers.at(now + DOOR_OPEN_S, () => this.manager.transitionTo(SCENES[n], { door: n }, FADE_S));
  }

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    const prog = this._game.progress;
    // Finished: every door open, the heading wishes them both a merry Christmas, her sunflower beside her.
    const finished = prog.nextDoor() === null;
    drawRoom(ctx, t);
    drawBoard(ctx, t, finished);
    const next = prog.nextDoor();
    DOORS.forEach((d, i) => {
      const r = ADVENT.doors[i];
      const opening = this._opening?.n === d.n ? progress(now, this._opening.t0, DOOR_OPEN_S, easeOutCubic) : 0;
      const sq = squash(now, this._pressed.get(d.n) ?? -10, 0.3, 0.06);
      drawDoor(ctx, r, d, i, {
        done: prog.isDone(d.n),
        unlocked: prog.isUnlocked(d.n),
        current: d.n === next,
        opening,
        sq,
        t,
      });
    });
    drawDuckie(ctx, ADVENT.duckie.x, ADVENT.duckie.y, 1.1);
    drawFigure(ctx, MIKKEL, ADVENT.mikkel.x, ADVENT.mikkel.y + bob(t, 2, 1.9), { facing: 1, expression: 'smile' });
    if (finished) drawSunflower(ctx, ADVENT.sunflower.x, ADVENT.sunflower.y, { scale: 0.9 });
    drawFigure(ctx, STEFY, ADVENT.stefy.x, ADVENT.stefy.y + bob(t, 2, 2.1, 0.3), {
      facing: -1, expression: finished ? 'happy' : 'mean',
    });
    const pointer = g.pointer;
    drawAskButton(ctx, ADVENT.ask, ADVENT_TEXT.ask, pointer.over(ADVENT.ask) && !this._opening);
    this.bubbles.draw(ctx, t);
    const target = this.hintTarget();
    if (this.hints.arrowOn && target && !this._opening) drawHintArrow(ctx, target, t);
  }
}

function drawRoom(ctx, t) {
  // His half of the wall is cool Danish blue, hers warm Piedmont amber; the calendar hangs where they meet.
  ctx.fillStyle = MENU.wallDK;
  ctx.fillRect(0, 0, DESIGN_W / 2, DESIGN_H);
  ctx.fillStyle = MENU.wallIT;
  ctx.fillRect(DESIGN_W / 2, 0, DESIGN_W / 2, DESIGN_H);
  glow(ctx, 160, 300, 300, ROOM_DK.lampGlow, 0.18);
  glow(ctx, 1120, 300, 300, ROOM_IT.lampGlow, 0.2);
  drawWindow(ctx, { x: 40, y: 40, w: 180, h: 140 }, ROOM_DK, t, true);
  drawWindow(ctx, ADVENT.window, ROOM_IT, t, false);
  ctx.fillStyle = MENU.floor;
  ctx.fillRect(0, 640, DESIGN_W, DESIGN_H - 640);
  ctx.fillStyle = MENU.floorLine;
  for (let y = 664; y < DESIGN_H; y += 26) ctx.fillRect(0, y, DESIGN_W, 2);
}

function drawWindow(ctx, r, room, t, snow) {
  fillRoundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 6, room.windowFrame);
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, room.skyTop);
  g.addColorStop(1, room.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  // The same moon in both windows.
  drawMoon(ctx, snow ? r.x + 120 : ADVENT.moon.x, snow ? r.y + 50 : ADVENT.moon.y, ADVENT.moon.r * 0.6);
  if (snow) {
    for (let i = 0; i < 16; i++) {
      const sx = r.x + ((i * 47 + t * 10 * (1 + (i % 3))) % r.w);
      const sy = r.y + ((i * 31 + t * 26 * (1 + (i % 2))) % r.h);
      fillCircle(ctx, sx, sy, 1.3 + (i % 3) * 0.5, hexAlpha(ROOM_DK.snow, 0.85));
    }
    fillShape(ctx, [[r.x, r.y + r.h], [r.x, r.y + r.h - 18], [r.x + 70, r.y + r.h - 26], [r.x + r.w, r.y + r.h - 16],
      [r.x + r.w, r.y + r.h]], ROOM_DK.snow, true);
  } else {
    fillShape(ctx, [[r.x, r.y + r.h], [r.x, r.y + r.h - 34], [r.x + 80, r.y + r.h - 48], [r.x + r.w, r.y + r.h - 30],
      [r.x + r.w, r.y + r.h]], ROOM_IT.hills, true);
  }
  ctx.restore();
  ctx.fillStyle = room.windowFrame;
  ctx.fillRect(r.x + r.w / 2 - 3, r.y, 6, r.h);
}

function drawBoard(ctx, t, finished) {
  const b = ADVENT.board;
  fillRoundRect(ctx, b.x + 6, b.y + 10, b.w, b.h, 18, hexAlpha(SHARED.ink, 0.3));
  fillRoundRect(ctx, b.x, b.y, b.w, b.h, 18, MENU.board);
  fillRoundRect(ctx, b.x + 16, b.y + 16, b.w - 32, b.h - 32, 12, MENU.felt);
  // Garland with twinkling lights along the top.
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push([b.x + 10 + i * (b.w - 20) / 12, b.y + 8 + (i % 2) * 8]);
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    fillCircle(ctx, x, y, 15, i % 2 ? MENU.garlandShade : MENU.garland);
  }
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const c = MENU.lights[i % MENU.lights.length];
    const on = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    glow(ctx, x, y + 12, 14, c, 0.5 * on);
    fillCircle(ctx, x, y + 12, 4, c);
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(30, 800);
  ctx.fillStyle = MENU.titleText;
  ctx.fillText(finished ? ADVENT_TEXT.headingDone : ADVENT_TEXT.heading, ADVENT.heading.x, ADVENT.heading.y + 16);
  ctx.restore();
}

/** One calendar door: closed (locked or open to play), opening, or opened (done). */
function drawDoor(ctx, r, d, i, { done, unlocked, current, opening, sq, t }) {
  const color = DOOR_COLORS[i % DOOR_COLORS.length];
  const light = color !== MENU.doorCream;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sq.sx, sq.sy);
  ctx.translate(-cx, -cy);
  if (current && !opening) glow(ctx, cx, cy, r.w * 0.95, MENU.glow, 0.32 + 0.12 * Math.sin(t * 3));
  const open = done ? 1 : opening;
  if (open > 0) {
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 10, MENU.doorInside);
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    drawMoon(ctx, r.x + r.w * 0.68, r.y + 46, 16);
    drawPaperHeart(ctx, r.x + r.w * 0.36, r.y + 98, 22);
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = font(15, 800);
    ctx.fillStyle = MENU.doorTextLight;
    ctx.fillText(d.name, cx, r.y + r.h - 18);
    ctx.restore();
  }
  if (open < 1) {
    // The closed panel narrows toward its hinge on the left as the door opens.
    const w = r.w - (r.w - PANEL_OPEN_W) * open;
    fillRoundRect(ctx, r.x, r.y, w, r.h, 10, color);
    if (open === 0) {
      fillRoundRect(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 8, hexAlpha(light ? MENU.doorTextLight : MENU.doorText,
        0.12));
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = font(64, 800);
      ctx.fillStyle = light ? MENU.doorTextLight : MENU.doorText;
      ctx.fillText(String(d.day), cx, r.y + r.h * 0.42);
      if (unlocked) {
        ctx.font = font(15, 800);
        ctx.fillText(d.name, cx, r.y + r.h - 30);
      }
      ctx.restore();
      fillCircle(ctx, r.x + r.w - 20, cy + 6, 5, MENU.boardShade);
      if (d.n === DOOR_COUNT) drawStar(ctx, cx, r.y + 18, 10, MENU.lights[0]);
      if (!unlocked) fillRoundRect(ctx, r.x, r.y, r.w, r.h, 10, hexAlpha(SHARED.divider, 0.32));
    }
  } else {
    fillShape(ctx, [[r.x, r.y], [r.x - PANEL_OPEN_W, r.y + 12], [r.x - PANEL_OPEN_W, r.y + r.h - 12], [r.x, r.y + r.h]],
      color);
  }
  ctx.restore();
}

function drawStar(ctx, x, y, r, color) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5;
    const rr = k % 2 ? r * 0.45 : r;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  fillShape(ctx, pts, color);
}
