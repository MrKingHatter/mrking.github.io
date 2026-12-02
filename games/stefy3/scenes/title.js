/** title.js - title scene: one night sky over both halves, the same moon, his snowy house and her Piedmont house */
import { Scene } from '../../engine/index.js';
import { MENU, ROOM_DK, ROOM_IT } from '../gfx/palette.js';
import { fillRoundRect, fillCircle, fillShape, glow, hexAlpha } from '../gfx/shapes.js';
import { drawFigure, MIKKEL, STEFY } from '../gfx/figures.js';
import { drawMoon, drawDuckie, drawPeach } from '../gfx/rooms.js';
import { bob } from '../gfx/tween.js';
import { TITLE, DESIGN_W, DESIGN_H, font } from '../core/layout.js';
import { FADE_S } from '../data/pacing.js';
import { TITLE_TEXT } from '../data/script-menus.js';

const STAR_COUNT = 46;

export class TitleScene extends Scene {
  /** @param {{ music: import('../core/music.js').Music }} game */
  constructor(game) {
    super('title');
    this._game = game;
    this._leaving = false;
    this._t0 = 0;
  }

  enter() {
    const g = this.world.globals;
    this._t0 = g.clock.now;
    this._leaving = false;
    this._game.music.scene = 'title';
    this._game.music.play('title');
  }

  update() {
    const pointer = this.world.globals.pointer;
    pointer.over(TITLE.start);
    if (!this._leaving && pointer.clicked(TITLE.start)) {
      this._leaving = true;
      this._game.music.sfx('click');
      this.manager.transitionTo('advent', { from: 'title' }, FADE_S);
    }
  }

  render() {
    const ctx = this.world.globals.renderer.ctx;
    const t = this.world.globals.clock.now - this._t0;
    drawSky(ctx, t);
    const m = TITLE.moon;
    drawMoon(ctx, m.x, m.y, m.r);
    drawLand(ctx, t);
    drawHouseDK(ctx, TITLE.houseDK);
    drawHouseIT(ctx, TITLE.houseIT);
    drawFigure(ctx, MIKKEL, TITLE.mikkel.x, TITLE.mikkel.y + bob(t, 2.5, 1.8), { facing: 1, expression: 'smile' });
    drawFigure(ctx, STEFY, TITLE.stefy.x, TITLE.stefy.y + bob(t, 2.5, 1.8, 0.4), { facing: -1, expression: 'smirk' });
    drawSnow(ctx, t);
    drawTitleText(ctx, t);
  }
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
  g.addColorStop(0, MENU.sky);
  g.addColorStop(0.75, MENU.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  for (let i = 0; i < STAR_COUNT; i++) {
    const x = (i * 211 + 37) % DESIGN_W;
    const y = 20 + ((i * 97) % 380);
    const tw = 0.45 + 0.4 * Math.sin(t * (0.8 + (i % 5) * 0.3) + i);
    fillCircle(ctx, x, y, 1 + (i % 3) * 0.5, hexAlpha(MENU.star, tw));
  }
}

function drawLand(ctx, t) {
  // Her side: Piedmont hills; his side: snow.
  fillShape(ctx, [[640, DESIGN_H], [640, 520], [760, 488], [900, 512], [1040, 470], [1180, 500], [DESIGN_W, 480],
    [DESIGN_W, DESIGN_H]], ROOM_IT.hillsFar, true);
  fillShape(ctx, [[600, DESIGN_H], [600, 590], [720, 560], [880, 586], [1040, 556], [1200, 580], [DESIGN_W, 566],
    [DESIGN_W, DESIGN_H]], MENU.hillsIT, true);
  ctx.fillStyle = MENU.groundIT;
  ctx.fillRect(640, 640, 640, 80);
  fillShape(ctx, [[0, DESIGN_H], [0, 560], [140, 540], [300, 566], [460, 548], [640, 572], [660, DESIGN_H]],
    MENU.snowShade, true);
  fillShape(ctx, [[0, DESIGN_H], [0, 630], [200, 620], [420, 636], [600, 626], [660, 640], [680, DESIGN_H]],
    MENU.snowGround, true);
}

function drawHouseDK(ctx, h) {
  const top = h.y - h.h;
  ctx.fillStyle = MENU.houseDK;
  ctx.fillRect(h.x, top, h.w, h.h);
  fillShape(ctx, [[h.x - 20, top + 4], [h.x + h.w / 2, top - 96], [h.x + h.w + 20, top + 4]], MENU.roofDK);
  fillShape(ctx, [[h.x - 22, top + 6], [h.x - 14, top - 4], [h.x + h.w / 2, top - 100], [h.x + h.w + 14, top - 4],
    [h.x + h.w + 22, top + 6], [h.x + h.w / 2, top - 86]], ROOM_DK.snow);
  const wx = h.x + 26;
  const wy = top + 50;
  glow(ctx, wx + 40, wy + 40, 90, MENU.windowLit, 0.25);
  fillRoundRect(ctx, wx - 6, wy - 6, 92, 92, 4, MENU.houseDKTrim);
  ctx.fillStyle = MENU.windowLit;
  ctx.fillRect(wx, wy, 80, 80);
  drawDuckie(ctx, wx + 40, wy + 78, 0.9);
  ctx.fillStyle = MENU.houseDKTrim;
  ctx.fillRect(wx + 38, wy, 4, 80);
  ctx.fillRect(wx, wy + 36, 80, 4);
}

function drawHouseIT(ctx, h) {
  const top = h.y - h.h;
  ctx.fillStyle = MENU.houseIT;
  ctx.fillRect(h.x, top, h.w, h.h);
  fillShape(ctx, [[h.x - 18, top + 2], [h.x + 30, top - 52], [h.x + h.w - 30, top - 52], [h.x + h.w + 18, top + 2]],
    MENU.roofIT);
  for (const wx of [h.x + 22, h.x + h.w - 74]) {
    const wy = top + 46;
    glow(ctx, wx + 26, wy + 40, 70, MENU.windowLit, 0.2);
    ctx.fillStyle = MENU.windowLit;
    ctx.fillRect(wx, wy, 52, 78);
    ctx.fillStyle = MENU.shutter;
    ctx.fillRect(wx - 14, wy, 12, 78);
    ctx.fillRect(wx + 54, wy, 12, 78);
  }
  drawPeach(ctx, h.x + h.w - 48, top + 124);
}

function drawSnow(ctx, t) {
  for (let i = 0; i < 40; i++) {
    const x = (i * 71 + Math.sin(t * 0.7 + i) * 14 + 6) % 620;
    const y = (i * 53 + t * (22 + (i % 4) * 8)) % DESIGN_H;
    fillCircle(ctx, x, y, 1.4 + (i % 3) * 0.7, hexAlpha(ROOM_DK.snow, 0.85));
  }
}

function drawTitleText(ctx, t) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(28, 700);
  ctx.fillStyle = MENU.subtitleText;
  ctx.fillText(TITLE_TEXT.subtitle, TITLE.subtitle.x, TITLE.subtitle.y);
  ctx.font = font(72, 800);
  ctx.fillStyle = hexAlpha(MENU.sky, 0.6);
  ctx.fillText(TITLE_TEXT.title, TITLE.title.x + 3, TITLE.title.y + 4);
  ctx.fillStyle = MENU.titleText;
  ctx.fillText(TITLE_TEXT.title, TITLE.title.x, TITLE.title.y);
  const a = 0.8 + 0.2 * Math.sin(t * 2.4);
  ctx.font = font(20, 700);
  const w = ctx.measureText(TITLE_TEXT.prompt).width + 40;
  ctx.globalAlpha = a;
  fillRoundRect(ctx, TITLE.prompt.x - w / 2, TITLE.prompt.y - 22, w, 34, 17, hexAlpha(MENU.titleText, 0.92));
  ctx.fillStyle = MENU.doorText;
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE_TEXT.prompt, TITLE.prompt.x, TITLE.prompt.y - 5);
  ctx.restore();
}
