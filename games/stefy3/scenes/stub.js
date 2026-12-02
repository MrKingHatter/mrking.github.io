/** stub.js - stand-in for an evening until its door is built: the call, three lines, Godnat, progress recorded */
import { Scene } from '../../engine/index.js';
import { MENU, SHARED, CLOTHES } from '../gfx/palette.js';
import { hexAlpha } from '../gfx/shapes.js';
import { drawFigure, MIKKEL, STEFY } from '../gfx/figures.js';
import { drawKitchenDK, drawKitchenIT, drawDivider } from '../gfx/rooms.js';
import { bob, turn } from '../gfx/tween.js';
import { STUB, font } from '../core/layout.js';
import { Bubbles, headAnchor, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { rectCenter } from '../core/pointer.js';
import { HINT_NUDGE_S, HINT_ARROW_S, FADE_S } from '../data/pacing.js';
import { STUB_TEXT } from '../data/script-menus.js';

const KM = 1500;
const BYE_S = 1.6;

export class StubDoorScene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this._timers = new Timers();
    this.door = 1;
    this.step = 'ring';
    this._talk = 0;
    this._talkId = 0;
    this._ring = null;
    this._turnAt = null;
    this._t0 = 0;
  }

  enter(params = {}) {
    const g = this.world.globals;
    this.door = params.door || 1;
    this.step = 'ring';
    this._talk = 0;
    this._talkId = 0;
    this._turnAt = null;
    this._t0 = g.clock.now;
    this.bubbles.clearAll();
    this.hints.progress();
    this._timers.clear();
    this._game.music.scene = 'door';
    this._ring = this._game.music.sfx('ringtone');
    this._timers.at(g.clock.now + 0.4, () => this._say(STUB_TEXT.ring));
  }

  exit() {
    this._ring?.stop();
    this._ring = null;
    this.bubbles.clearAll();
    this._timers.clear();
  }

  _say(line, box) {
    const mikkel = line.speaker === 'Mikkel';
    return this.bubbles.say(line, box || (mikkel ? STUB.bubbleMikkel : STUB.bubbleStefy),
      mikkel ? headAnchor(MIKKEL, STUB.mikkel) : headAnchor(STEFY, STUB.stefy));
  }

  _next(step) {
    this.step = step;
    this.hints.progress();
  }

  /** What the step waits for: its hit target (the needed bubble during the talk). */
  target() {
    const ctx = this.world.globals.renderer.ctx;
    if (this.step === 'ring') return STUB.answer;
    if (this.step === 'godnat') return STUB.godnat;
    if (this.step === 'talk') {
      const b = this.bubbles.items.find(x => x.id === this._talkId);
      return b ? this.bubbles.rectOf(b, ctx) : null;
    }
    return null;
  }

  update(dt) {
    const g = this.world.globals;
    const now = g.clock.now;
    const pointer = g.pointer;
    const ctx = g.renderer.ctx;
    this._timers.update(now);
    this.bubbles.update(dt);
    if (this.step === 'done') return;
    this.hints.update(dt);
    if (this.hints.takeNudge()) this._say(STUB_TEXT.hints[this.step], STUB.bubbleHint);

    const target = this.target();
    if (target) pointer.over(target);
    pointer.over(STUB.ask);
    if (!pointer.pressed) return;
    if (pointer.clicked(STUB.ask)) {
      this._game.music.sfx('click');
      this._say(STUB_TEXT.hints[this.step], STUB.bubbleHint);
      return;
    }
    if (this.step === 'ring' && pointer.clicked(STUB.answer)) {
      this._game.music.sfx('click');
      this._ring?.stop();
      this._ring = null;
      this._turnAt = now;
      this.bubbles.clearAll();
      this._next('talk');
      this._talkId = this._say(STUB_TEXT.talk[0]);
      return;
    }
    if (this.step === 'godnat' && pointer.clicked(STUB.godnat)) {
      this._game.music.sfx('click');
      this._game.progress.complete(this.door);
      this.bubbles.clearAll();
      this._next('done');
      this._timers.at(now + BYE_S, () => this.manager.transitionTo('advent', { done: this.door }, FADE_S));
      return;
    }
    const b = this.bubbles.press(pointer, ctx);
    if (this.step === 'talk' && b && b.id === this._talkId) {
      this._talk++;
      if (this._talk < STUB_TEXT.talk.length) {
        this._talkId = this._say(STUB_TEXT.talk[this._talk]);
        this.hints.progress();
      } else {
        this._say({ ...STUB_TEXT.bye, needed: false });
        this._next('godnat');
      }
    }
  }

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    drawKitchenDK(ctx, 0, 632, t);
    drawKitchenIT(ctx, 648, 632);
    const talking = this.step !== 'ring';
    drawFigure(ctx, MIKKEL, STUB.mikkel.x, STUB.mikkel.y + bob(t, 2, 1.8), {
      facing: 1, expression: this.step === 'done' ? 'happy' : 'smile',
    });
    // She turns to the camera when she answers (squash to 0.2, swap facing at the midpoint, unsquash).
    let facing = 1;
    let scaleX = 1;
    if (this._turnAt !== null) {
      const tw = turn(now, this._turnAt, 1);
      facing = tw.facing;
      scaleX = tw.scaleX;
    }
    ctx.save();
    ctx.translate(STUB.stefy.x, STUB.stefy.y);
    ctx.scale(scaleX, 1);
    drawFigure(ctx, STEFY, 0, 0, { facing, expression: talking ? 'mean' : 'smirk' });
    ctx.restore();
    drawDivider(ctx, KM);
    const pointer = g.pointer;
    if (this.step === 'ring') {
      drawRinging(ctx, STUB.ring, t);
      drawButton(ctx, STUB.answer, STUB_TEXT.answer, { hover: pointer.over(STUB.answer), color: MENU.answer });
    }
    if (this.step === 'godnat') {
      drawButton(ctx, STUB.godnat, STUB_TEXT.godnat, { hover: pointer.over(STUB.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    if (this.step === 'done') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(STUB_TEXT.godnatText, STUB.godnatText.x + 2, STUB.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(STUB_TEXT.godnatText, STUB.godnatText.x, STUB.godnatText.y);
      ctx.restore();
    } else {
      drawAskButton(ctx, STUB.ask, STUB_TEXT.ask, pointer.over(STUB.ask));
    }
    this.bubbles.draw(ctx, t);
    const target = this.target();
    if (this.hints.arrowOn && target) {
      const c = rectCenter(target);
      drawHintArrow(ctx, { x: c.x, y: target.y - 2 }, t);
    }
  }
}

/** Ring waves over her laptop while the call rings. */
function drawRinging(ctx, at, t) {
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
