/** ending.js - the ending: she recalls every nickname with a verdict, smukkeste last (he translates it), the end card */
import { Scene } from '../../engine/index.js';
import { SHARED, MENU, CLOTHES } from '../gfx/palette.js';
import { fillRoundRect, hexAlpha, fillTextCentered } from '../gfx/shapes.js';
import { drawFigure, MIKKEL_COAT, STEFY, DAD, BROTHER } from '../gfx/figures.js';
import { drawMergedRoom, drawMergedTable } from '../gfx/rooms.js';
import { drawSunflower, drawChristmasTree, drawPhone, drawPresent } from '../gfx/props.js';
import { bob } from '../gfx/tween.js';
import { ENDING, font } from '../core/layout.js';
import { Bubbles, headAnchor, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { rectCenter } from '../core/pointer.js';
import { collectNickname } from '../core/nickname.js';
import { NICKNAMES } from '../data/nicknames.js';
import { HINT_NUDGE_S, HINT_ARROW_S, FADE_S } from '../data/pacing.js';
import { ENDING_TEXT } from '../data/script-door6.js';

const BYE_S = 2.6;
const S = text => ({ speaker: 'Stefy', kind: 'say', text });

/** The nicknames she recalls, in the order she collected them; smukkeste (ending only) is not among them. */
export function recallOrder(progress) {
  return progress.data.nicknames.filter(n => NICKNAMES[n] && !NICKNAMES[n].endingOnly);
}

export class EndingScene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('ending');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this._timers = new Timers();
  }

  enter() {
    const g = this.world.globals;
    const now = g.clock.now;
    this._t0 = now;
    this.phase = 'recall';
    this.card = null;
    this.recalled = [];
    this._lines = [];
    this._lineId = 0;
    this._cardAt = 0;
    this._done = false;
    this.stats = { actions: [], recalled: this.recalled, lastWord: null, cardLines: ENDING_TEXT.card.length, godnat: false };
    this.bubbles.clearAll();
    this.hints.progress();
    this._timers.clear();
    this._game.music.scene = 'ending';
    this._game.music.play('ending');
    // Each recalled nickname: its card, then her verdict; then smukkeste, which he translates, last.
    const queue = [{ line: ENDING_TEXT.intro }];
    for (const id of recallOrder(this._game.progress)) {
      queue.push({ card: id, line: S(ENDING_TEXT.verdicts[id] || `${id[0].toUpperCase()}${id.slice(1)}. Noted.`) });
    }
    ENDING_TEXT.last.forEach((line, i) => queue.push({ card: 'smukkeste', line, collect: i === 2 }));
    this._lines = queue;
    this._timers.at(now + 0.8, () => this._next());
  }

  exit() {
    this.bubbles.clearAll();
    this._timers.clear();
  }

  _clockNow() {
    return this.world.globals.clock.now;
  }

  _say(line) {
    const mikkel = line.speaker === 'Mikkel';
    if (line.kind === 'hint') return this.bubbles.say(line, ENDING.hint, null);
    const at = mikkel ? ENDING.mikkel : ENDING.stefy;
    return this.bubbles.say(line, mikkel ? ENDING.lineL : ENDING.lineR, headAnchor(mikkel ? MIKKEL_COAT : STEFY, at));
  }

  _next() {
    const item = this._lines.shift();
    if (!item) {
      this._lineId = 0;
      this.phase = 'card';
      this._cardAt = this._clockNow();
      this.card = null;
      this.hints.progress();
      return;
    }
    if (item.card && item.card !== this.card) {
      this.card = item.card;
      this._cardAt = this._clockNow();
      if (item.card !== 'smukkeste') this.recalled.push(item.card);
      else this.stats.lastWord = 'smukkeste';
    }
    if (item.collect) collectNickname(this._game.progress, 'smukkeste');
    this._lineId = this._say(item.line);
    this.hints.progress();
  }

  _act(kind) {
    this.stats.actions.push({ t: +this._clockNow().toFixed(3), kind });
    this.hints.progress();
  }

  /** What the player should do now: the needed bubble, or the Godnat button on the end card. */
  target() {
    if (this._done) return null;
    if (this.phase === 'card') return { kind: 'click', rect: ENDING.godnat };
    const b = this.bubbles.items.find(x => x.id === this._lineId);
    return b ? { kind: 'click', rect: this.bubbles.rectOf(b, this.world.globals.renderer.ctx) } : null;
  }

  update(dt) {
    const g = this.world.globals;
    const now = g.clock.now;
    const pointer = g.pointer;
    const ctx = g.renderer.ctx;
    this._timers.update(now);
    this.bubbles.update(dt);
    if (this._done) return;
    this.hints.update(dt);
    const hint = this.phase === 'card' ? ENDING_TEXT.hints.card : ENDING_TEXT.hints.recall;
    if (this.hints.takeNudge()) this._say(hint);
    const tgt = this.target();
    if (tgt) pointer.over(tgt.rect);
    pointer.over(ENDING.ask);
    if (!pointer.pressed) return;
    if (pointer.clicked(ENDING.ask)) {
      this._game.music.sfx('click');
      this._say(hint);
      return;
    }
    if (this.phase === 'card') {
      if (pointer.clicked(ENDING.godnat)) {
        this._game.music.sfx('click');
        this._act('godnat');
        this.stats.godnat = true;
        this._done = true;
        this.bubbles.clearAll();
        this._timers.at(now + BYE_S, () => this.manager.transitionTo('advent', { done: 6, from: 'ending' }, FADE_S));
      }
      return;
    }
    const b = this.bubbles.press(pointer, ctx);
    if (b && b.id === this._lineId) {
      this._act('line');
      this._next();
    }
  }

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    const pointer = g.pointer;
    drawMergedRoom(ctx, { t });
    drawChristmasTree(ctx, 1215, 652, { h: 250 });
    drawPresent(ctx, 1110, 652);
    drawPresent(ctx, 1170, 652, { color: '#5c8f63' });
    drawFigure(ctx, DAD, ENDING.dad.x, ENDING.dad.y, { facing: -1, expression: 'happy' });
    const last = this.card === 'smukkeste' || this.phase !== 'recall';
    drawFigure(ctx, STEFY, ENDING.stefy.x, ENDING.stefy.y + bob(t, 2, 2.1, 0.3), {
      facing: -1, expression: last ? 'happy' : 'smirk',
    });
    drawMergedTable(ctx);
    drawSunflower(ctx, ENDING.sunflower.x, ENDING.sunflower.y, { scale: 0.8 });
    drawFigure(ctx, BROTHER, ENDING.brother.x, ENDING.brother.y, { facing: -1, pose: 'cross', expression: 'smirk' });
    drawFigure(ctx, MIKKEL_COAT, ENDING.mikkel.x, ENDING.mikkel.y + bob(t, 2, 1.9), { facing: 1, expression: 'happy' });
    if (this.card) this._drawRecallCard(ctx, now);
    if (!this._done) drawAskButton(ctx, ENDING.ask, ENDING_TEXT.ask, pointer.over(ENDING.ask));
    this.bubbles.draw(ctx, t);
    // The end card is the top layer: drawn after the room, the people, the sunflower and every bubble.
    if (this.phase === 'card') this._drawEndCard(ctx, now, pointer);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  /** The nickname, big, and what it means; the last one (smukkeste) shows its meaning once he has said it. */
  _drawRecallCard(ctx, now) {
    const r = ENDING.recall;
    const a = Math.min(1, (now - this._cardAt) / 0.25);
    ctx.save();
    ctx.globalAlpha = a;
    fillRoundRect(ctx, r.x + 4, r.y + 6, r.w, r.h, 18, hexAlpha(SHARED.ink, 0.35));
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 18, SHARED.bubble);
    const n = NICKNAMES[this.card];
    fillTextCentered(ctx, this.card, r.x + r.w / 2, r.y + 62, 44, SHARED.name, 800);
    const shown = this.card !== 'smukkeste' || this._game.progress.data.nicknames.includes('smukkeste');
    const meaning = shown ? `"${n.meaning}"` : '"..."';
    fillTextCentered(ctx, meaning, r.x + r.w / 2, r.y + 112, 22, SHARED.bubbleText, 700);
    ctx.restore();
  }

  _drawEndCard(ctx, now, pointer) {
    const r = ENDING.card;
    // The room dims in; the card itself is opaque from its first frame (a see-through card let the room show
    // through it, so the sunflower read as drawn on top) and grows in from 94% instead.
    const k = Math.min(1, (now - this._cardAt) / 0.4);
    const grow = 0.94 + 0.06 * (1 - (1 - Math.min(1, k * 1.6)) ** 2);
    ctx.save();
    fillRoundRect(ctx, 0, 0, 1280, 720, 0, hexAlpha(SHARED.ink, 0.45 * k));
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.scale(grow, grow);
    ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
    fillRoundRect(ctx, r.x + 6, r.y + 8, r.w, r.h, 24, hexAlpha(SHARED.ink, 0.4));
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 24, MENU.doorInside);
    ENDING_TEXT.card.forEach((line, i) => {
      fillTextCentered(ctx, line, r.x + r.w / 2, r.y + 70 + i * 66, i === 0 ? 34 : 28, MENU.titleText, 800);
    });
    if (this._done) {
      const p = ENDING.phone;
      drawPhone(ctx, p.x, p.y, { text: ENDING_TEXT.godnatText, scale: p.scale });
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(ENDING_TEXT.godnatText, ENDING.godnatText.x + 2, ENDING.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(ENDING_TEXT.godnatText, ENDING.godnatText.x, ENDING.godnatText.y);
    } else {
      drawButton(ctx, ENDING.godnat, ENDING_TEXT.godnat, { hover: pointer.over(ENDING.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    ctx.restore();
  }
}
