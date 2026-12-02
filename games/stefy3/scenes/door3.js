/** door3.js - door 3, Lights and hearts: the power cut, weaving in the dark, pointing at a picture, the lights duet */
import { Scene } from '../../engine/index.js';
import { MENU, SHARED, CLOTHES, PROPS } from '../gfx/palette.js';
import { hexAlpha, fillCircle, fillRoundRect, fillTextCentered } from '../gfx/shapes.js';
import { MIKKEL, STEFY } from '../gfx/figures.js';
import { drawLivingDK, drawSillIT, drawDarkness, drawDivider, drawRinging } from '../gfx/rooms.js';
import {
  drawHeartStrips, drawWeaving, drawScissors, drawCandle, drawPresepe, drawDogBed, drawFairyLights,
  drawAdventStar, drawParcel, drawPeachCutting, drawPictureCard, drawPhone, drawPhoneNote,
} from '../gfx/props.js';
import { DOOR3, font } from '../core/layout.js';
import { Bubbles, ambientPool, headAnchor, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { hitRect, rectCenter } from '../core/pointer.js';
import { Split, Mishaps, drawBadge, halfOf } from '../core/split.js';
import { Actor } from '../core/actor.js';
import { Wheel } from '../core/talk.js';
import { NicknameMoment, collectNickname, textNickname } from '../core/nickname.js';
import { Duet } from '../core/duet.js';
import { drawRatingCard } from '../core/rating.js';
import { sendParcel } from '../core/parcels.js';
import { kmFor } from '../core/distance.js';
import {
  HINT_NUDGE_S, HINT_ARROW_S, FADE_S, MISHAP_DELAY_S, MISHAP_COOLDOWN_S, MISHAPS_AFTER, ASIDE_EVERY_S,
  DUET_WINDOW_S, DUET_WIDEN_S,
} from '../data/pacing.js';
import {
  DOOR3_TEXT, DOOR3_STEPS, DOOR3_MISHAPS, DOOR3_AMBIENT, DOOR3_IDLE_CLICKS, DOOR3_REDIRECT, DOOR3_NOT_THERE,
} from '../data/script-door3.js';
import { TRACKS } from '../data/tracks.js';

const DOOR = 3;
const BYE_S = 1.6;
const HALF_RECT = { L: { x: 0, y: 0, w: 632, h: 720 }, R: { x: 648, y: 0, w: 632, h: 720 } };
const ITEMS = DOOR3.items;
const IN_HALF = { L: ['candleNear', 'candle', 'strips', 'weave'], R: ['presepe', 'peach', 'dogBed', 'parcel', 'post'] };
const WEAVE_FLAGS = ['colours', 'sheep', 'opened', 'lights'];

export class Door3Scene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door3');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this.split = new Split();
    this.mishaps = new Mishaps(DOOR3_MISHAPS, { delay: MISHAP_DELAY_S, cooldown: MISHAP_COOLDOWN_S });
    this.wheel = new Wheel();
    this.mikkel = new Actor(MIKKEL, DOOR3.mikkel.x, DOOR3.mikkel.y, { facing: 1, minX: 70, maxX: 560 });
    this.stefy = new Actor(STEFY, DOOR3.stefy.x, DOOR3.stefy.y, { facing: -1, minX: 720, maxX: 1210 });
    this._timers = new Timers();
    this.steps = DOOR3_STEPS;
  }

  enter() {
    const g = this.world.globals;
    const now = g.clock.now;
    this._t0 = now;
    this.si = -1;
    this.step = null;
    this.phase = 'lines';
    this.taught = new Set(['side', 'click', 'camera', 'wheel', 'duet']);
    this.got = new Set();
    this.stats = { actions: [], taughtAt: {}, usedAt: {}, nothingMax: 0, mishaps: null, steps: [], redirects: 0 };
    this._nothing = 0;
    this._lines = [];
    this._lineId = 0;
    this._then = null;
    this._advanceWhenFixed = false;
    this._asideAt = now;
    this._aside = 0;
    this._ring = null;
    this._done = false;
    this.card = false;
    this.dark = false;
    this.lamp = false;
    this.nick = null;
    this.duet = null;
    this._duetMode = null;
    this._ratingAt = 0;
    this._flash = [];
    this._hits = { L: 0, R: 0 };
    this.bubbles.clearAll();
    this.split.reset();
    this.split.taught = true;
    this.mishaps.reset();
    this.wheel.close();
    this.mikkel.reset(DOOR3.mikkel.x, 1);
    this.stefy.reset(DOOR3.stefy.x, 1);
    this._timers.clear();
    this._game.music.scene = 'door3';
    this._game.music.play('door3');
    this._ring = this._game.music.sfx('ringtone');
    this._nextStep();
  }

  exit() {
    this._ring?.stop();
    this._ring = null;
    this.bubbles.clearAll();
    this._timers.clear();
    this.wheel.close();
  }

  // ---------- lines ----------

  _halfOfLine(line) {
    return line.at || (line.speaker === 'Mikkel' ? 'L' : 'R');
  }

  _anchor(line, half) {
    const own = (line.speaker === 'Mikkel' ? 'L' : 'R') === half;
    if (!own) return half === 'L' ? DOOR3.laptopDK : DOOR3.laptopIT;
    const a = line.speaker === 'Mikkel' ? this.mikkel : this.stefy;
    return headAnchor(a.spec, { x: a.x, y: a.y });
  }

  /** Shows a line where it belongs: asides and hints at once; needed lines wait in an inactive half. */
  _say(line) {
    if (line.kind === 'hint') {
      const h = this.split.active || 'R';
      return this.bubbles.say(line, h === 'L' ? DOOR3.hintL : DOOR3.hintR, h === 'L' ? DOOR3.laptopDK : DOOR3.laptopIT);
    }
    const half = this._halfOfLine(line);
    if (line.kind === 'ambient' || line.needed === false) {
      return this.bubbles.say({ ...line, needed: false }, half === 'L' ? DOOR3.asideL : DOOR3.asideR,
        this._anchor(line, half));
    }
    if (!this.split.route(line, half)) return 0;
    return this.bubbles.say(line, half === 'L' ? DOOR3.lineL : DOOR3.lineR, this._anchor(line, half));
  }

  /** Needed lines one at a time (each waits for a click), then `then()`. */
  _queue(lines, then) {
    this._lines = [...lines];
    this._then = then;
    this._nextLine();
  }

  _nextLine() {
    if (!this._lines.length) {
      this._lineId = 0;
      const then = this._then;
      this._then = null;
      if (then) then();
      return;
    }
    const line = this._lines.shift();
    this._lineId = this._say(line);
  }

  // ---------- steps ----------

  _nextStep() {
    if (this.step) this.stats.steps.push({ id: this.step.id, at: +this._clockNow().toFixed(3) });
    this.si++;
    this.step = this.steps[this.si];
    this.phase = 'lines';
    this.hints.progress();
    this.bubbles.items = this.bubbles.items.filter(b => b.line.kind !== 'hint');
    if (!this.step) return;
    if (this.step.power) this._power(this.step.power === 'on');
    if (this.step.teach) this._teach(this.step.teach);
    if (this.step.intro) this._say({ ...this.step.intro, needed: false });
    this._queue(this.step.lines, () => this._openGoal());
  }

  _power(on) {
    this.dark = !on;
    this.lamp = on;
    if (on) this._game.music.sfx('powerBack');
    else this._game.music.sfx('blackout');
  }

  _teach(control) {
    this.taught.add(control);
    this.stats.taughtAt[control] = this.si;
    this.stats.taughtTime = { ...this.stats.taughtTime, [control]: this._clockNow() };
    if (control === MISHAPS_AFTER[DOOR]) this.mishaps.allowed = true;
  }

  _used(control) {
    if (!(control in this.stats.usedAt)) this.stats.usedAt[control] = this.si;
  }

  _act(kind) {
    this.stats.actions.push({ t: +this._clockNow().toFixed(3), kind, step: this.step?.id });
    this.hints.progress();
  }

  _clockNow() {
    return this.world.globals.clock.now;
  }

  _openGoal() {
    this.phase = 'goal';
    const goal = this.step.goal;
    const now = this._clockNow();
    if (goal.type === 'talk') return this._advance();
    if (goal.type === 'wheel') this.wheel.open(goal.options, goal.half === 'L' ? DOOR3.wheelL : DOOR3.wheelR, now);
    if (goal.type === 'nickname') {
      this.nick = new NicknameMoment(goal.nickname);
      this.nick.open(this.wheel, DOOR3.wheelR, now);
    }
    if (goal.type === 'point') this.card = true;
    if (goal.type === 'duet') this._startDuet();
    if (goal.type === 'rating') this._ratingAt = now;
    return null;
  }

  /** The goal is met: asides, then the next step (after the open mishap, if any, is fixed: one click). */
  _advance() {
    if (this.mishaps.open) {
      this._advanceWhenFixed = true;
      this.phase = 'blocked';
      return;
    }
    this._advanceWhenFixed = false;
    if (this.step.sets) this.got.add(this.step.sets);
    for (const l of this.step.after || []) this._say({ ...l, needed: false });
    this._nextStep();
  }

  // ---------- the duet (on the music's beat when audio runs, else on the game clock) ----------

  _startDuet() {
    // Both step back to their own spots, so the beat prompts above the bowls/lights never sit on a face.
    this.mikkel.goTo(DOOR3.mikkel.x);
    this.stefy.goTo(DOOR3.stefy.x);
    const track = TRACKS.door3;
    this.duet = new Duet({ bpm: track.bpm, bars: this.step.goal.bars, window: DUET_WINDOW_S, widen: DUET_WIDEN_S });
    const bc = this._game.audio.beatClock();
    if (bc) {
      this._duetMode = { audio: true, anchor: Math.ceil(bc.beat / 4) * 4 + 4, latency: this._game.music.latency() };
    } else {
      this._duetMode = { audio: false, t0: this._clockNow() };
    }
    this.duet.start(0);
  }

  /** Music time of the duet (seconds from its start); with audio: the beat clock minus the output latency. */
  musicTime() {
    const m = this._duetMode;
    if (!m) return 0;
    if (m.audio) {
      const bc = this._game.audio.beatClock();
      if (bc) return (bc.beat - m.anchor) * 60 / bc.bpm - m.latency;
    }
    return this._clockNow() - (m.t0 ?? 0);
  }

  _duetUpdate(pointer) {
    const t = this.musicTime();
    if (pointer.pressed && this.taught.has('duet')) {
      const r = this.duet.click(t, halfOf(pointer.x));
      this._used('duet');
      if (r.hit) {
        const half = this.duet.halfOf(r.k);
        this._game.music.sfx('lightOn');
        this._hits[half]++;
        this._flash.push({ half, at: this._clockNow() });
      }
    }
    const ev = this.duet.update(t);
    if (!ev) return;
    if (ev === 'repeat') return;
    this._act('duet-bar');
    if (ev === 'assist' || ev === 'assist-done') this._say({ ...this.step.assist, needed: false });
    if (ev === 'done' || ev === 'assist-done') {
      this._game.music.sfx('ding');
      this._advance();
    }
  }

  // ---------- what the player should do now ----------

  /**
   * The current target: `{ kind: 'click' | 'hover' | 'duet', rect, half? }`, or null. The hint arrow and the
   * playtest's idle path use it; an open mishap comes first.
   */
  target() {
    const ctx = this.world.globals.renderer.ctx;
    if (this._done || !this.step) return null;
    if (this.mishaps.open) return { kind: 'click', rect: ITEMS[this.mishaps.open.item].rect };
    for (const h of this.split.badges) return { kind: 'hover', rect: this._badgeRect(h) };
    if (this._lineId) {
      const b = this.bubbles.items.find(x => x.id === this._lineId);
      if (b) return { kind: 'click', rect: this.bubbles.rectOf(b, ctx) };
    }
    if (this.phase !== 'goal') return null;
    const goal = this.step.goal;
    switch (goal.type) {
      case 'answer': return { kind: 'click', rect: DOOR3.answer };
      case 'wheel': return this.wheel.slots[0] ? { kind: 'click', rect: this.wheel.slots[0] } : null;
      case 'nickname': {
        const i = this.wheel.options ? this.wheel.options.findIndex(o => o.right) : -1;
        return i >= 0 ? { kind: 'click', rect: this.wheel.slots[i] } : null;
      }
      case 'point': return { kind: 'click', rect: DOOR3.sheep };
      case 'open': return { kind: 'click', rect: ITEMS[goal.item].rect };
      case 'duet': {
        const c = this.duet ? this.duet.current(this.musicTime()) : null;
        const half = c && c.k >= 0 ? this.duet.halfOf(c.k) : 'L';
        const at = half === 'L' ? DOOR3.duetL : DOOR3.duetR;
        return { kind: 'duet', rect: { x: at.x - 50, y: at.y - 50, w: 100, h: 100 }, half };
      }
      case 'parcel': return { kind: 'click', rect: ITEMS.post.rect };
      case 'rating': return { kind: 'click', rect: DOOR3.rating };
      case 'godnat': return { kind: 'click', rect: DOOR3.godnat };
      default: return null;
    }
  }

  _badgeRect(h) {
    const b = h === 'L' ? DOOR3.badgeL : DOOR3.badgeR;
    return { x: b.x - 24, y: b.y - 24, w: 48, h: 48 };
  }

  // ---------- update ----------

  update(dt) {
    const g = this.world.globals;
    const now = g.clock.now;
    const pointer = g.pointer;
    const ctx = g.renderer.ctx;
    this._timers.update(now);
    this.bubbles.update(dt);
    this.mikkel.update(dt, now);
    this.stefy.update(dt, now);
    if (this._done || !this.step) return;
    this.hints.update(dt);

    for (const line of this.split.update(pointer)) {
      this._lineId = this.bubbles.say(line, this._halfOfLine(line) === 'L' ? DOOR3.lineL : DOOR3.lineR,
        this._anchor(line, this._halfOfLine(line)));
      this._act('badge');
    }
    this._used('side');
    this._mishapUpdate(dt, now);
    this._asideUpdate(now);
    if (this.hints.takeNudge()) this._say(this.mishaps.open ? this.mishaps.open.hint : this.step.hint);

    const tgt = this.target();
    this._nothing = tgt ? 0 : this._nothing + dt;
    this.stats.nothingMax = Math.max(this.stats.nothingMax, this._nothing);
    if (tgt && tgt.kind === 'click') pointer.over(tgt.rect);
    pointer.over(DOOR3.ask);

    const goal = this.step.goal;
    if (this.phase === 'goal' && goal.type === 'duet' && this.duet) {
      this._duetUpdate(pointer);
      return;
    }
    if (!pointer.pressed) return;

    if (pointer.clicked(DOOR3.ask)) {
      this._game.music.sfx('click');
      this._say(this.mishaps.open ? this.mishaps.open.hint : this.step.hint);
      return;
    }
    if (this.wheel.isOpen && this.phase === 'goal') {
      const i = this.wheel.press(pointer);
      if (i >= 0) return this._wheelPick(i);
    }
    const b = this.bubbles.press(pointer, ctx);
    if (b) {
      if (b.id === this._lineId) {
        this._act('line');
        this._nextLine();
      }
      return;
    }
    if (this.mishaps.open) {
      const item = this._itemAt(pointer.dragStart);
      const fixed = item ? this.mishaps.fix(item, now) : null;
      if (fixed) {
        this._game.music.sfx('click');
        this.bubbles.clearHints();
        this._act('mishap');
        this.mikkel.goTo(ITEMS[item].x - 60);
        this.mikkel.expression = 'smile';
        this._say({ ...fixed.fixed, needed: false });
        if (this._advanceWhenFixed) this._advance();
        return;
      }
    }
    if (this.phase !== 'goal') return;
    this._goalClick(pointer, now);
  }

  /** The item under a point; only things that are on screen now. */
  _itemAt(p) {
    if (!p) return null;
    const half = halfOf(p.x);
    return IN_HALF[half].find(id => this._present(id) && hitRect(ITEMS[id].rect, p)) || null;
  }

  _present(id) {
    if (id === 'candleNear') return this.mishaps.isOpen('candle');
    if (id === 'candle') return !this.mishaps.isOpen('candle');
    if (id === 'parcel') return this.got.has('sheep');
    if (id === 'post') return this.step?.goal.type === 'parcel' && !this.got.has('posted');
    return true;
  }

  _goalClick(pointer, now) {
    const goal = this.step.goal;
    const p = pointer.dragStart;
    if (goal.type === 'answer' && pointer.clicked(DOOR3.answer)) {
      this._game.music.sfx('click');
      this._ring?.stop();
      this._ring = null;
      this.stefy.face(-1, now);
      this._act('answer');
      return this._advance();
    }
    if (goal.type === 'rating' && pointer.clicked(DOOR3.rating)) {
      this._game.music.sfx('click');
      this._act('rating');
      return this._advance();
    }
    if (goal.type === 'godnat' && pointer.clicked(DOOR3.godnat)) {
      this._game.music.sfx('click');
      this._act('godnat');
      this._game.progress.complete(DOOR);
      this._done = true;
      this.bubbles.items = this.bubbles.items.filter(b => !b.needed);
      // His goodnight thought goes in the top line box, clear of the "Godnat" text under his moon.
      for (const l of this.step.after || []) this.bubbles.say({ ...l, needed: false }, DOOR3.lineL, this._anchor(l, 'L'));
      this.mikkel.expression = 'happy';
      this._timers.at(now + BYE_S, () => this.manager.transitionTo('advent', { done: DOOR }, FADE_S));
      return null;
    }
    if (goal.type === 'point') return this._pointClick(p);
    const item = this._itemAt(p);
    if (!item) return null;
    if (goal.type === 'open' && item === goal.item) {
      this._game.music.sfx('click');
      this._walkTo(item);
      this.got.add('arrival');
      this._act('open');
      return this._advance();
    }
    if (goal.type === 'parcel' && item === 'post') {
      this._game.music.sfx('click');
      this._walkTo(item);
      sendParcel(this._game.progress, goal.parcel);
      this.got.add('posted');
      this._act('parcel');
      return this._advance();
    }
    const idle = DOOR3_IDLE_CLICKS[item];
    if (idle) this._say({ ...idle, needed: false });
    return null;
  }

  /** The picture shows the sheep on his half; she cannot see it, so a click on her half only gets a redirect. */
  _pointClick(p) {
    if (!p) return null;
    if (halfOf(p.x) === 'R') {
      this.stats.redirects++;
      this._act('redirect');
      this._say({ ...DOOR3_REDIRECT, needed: false });
      return null;
    }
    if (hitRect(DOOR3.sheep, p)) {
      this._game.music.sfx('click');
      this._used('point');
      this._act('point');
      this.card = false;
      return this._advance();
    }
    if (hitRect({ x: DOOR3.card.x - DOOR3.card.w / 2, y: DOOR3.card.y - DOOR3.card.h, w: DOOR3.card.w, h: DOOR3.card.h }, p)) this._say({ ...DOOR3_NOT_THERE, needed: false });
    return null;
  }

  _walkTo(item) {
    const a = ITEMS[item].x < 640 ? this.mikkel : this.stefy;
    a.goTo(ITEMS[item].x + (a === this.mikkel ? -60 : 60));
  }

  _wheelPick(i) {
    const goal = this.step.goal;
    this._game.music.sfx('click');
    this._used('wheel');
    this._act('wheel');
    if (goal.type === 'wheel') {
      const opt = this.wheel.options[i];
      this.wheel.close();
      this._queue([opt.reply], () => this._advance());
      return;
    }
    const r = this.nick.pick(this.wheel, i);
    if (r.right) {
      collectNickname(this._game.progress, this.nick.id);
      this.stefy.expression = 'smirk';
      this._queue(r.lines, () => this._advance());
      return;
    }
    const rest = this.wheel.options;
    this.wheel.close();
    this._queue(r.lines, () => this.wheel.open(rest, DOOR3.wheelR, this._clockNow()));
  }

  _mishapUpdate(dt, now) {
    // No mishap starts during the duet, the rating or the goodbye.
    if (['duet', 'rating', 'godnat'].includes(this.step.goal.type)) return;
    const started = this.mishaps.update(dt, now, this.split.active, need => this.got.has(need));
    if (!started) return;
    this._game.music.sfx('flop');
    this.mikkel.expression = 'shock';
    this._say({ ...started.alert, at: this.split.active || 'R', needed: false });
    this.stats.mishaps = this.mishaps.log;
  }

  _asideUpdate(now) {
    const s = this.split;
    const busy = ['duet', 'rating', 'godnat', 'answer', 'talk'].includes(this.step.goal.type);
    if (!s.taught || s.active !== 'L' || s.waiting.R || busy || now - this._asideAt < ASIDE_EVERY_S) return;
    this._asideAt = now;
    const pool = ambientPool(DOOR3_AMBIENT, this.steps, this.si);
    if (pool.length) this._say(pool[this._aside++ % pool.length]);
  }

  // ---------- render ----------

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    const pointer = g.pointer;
    const goal = this.step?.goal || { type: 'done' };
    drawLivingDK(ctx, 0, 632, { t, lamp: this.lamp });
    drawSillIT(ctx, 648, 632);
    fillCircle(ctx, DOOR3.moonDK.x, DOOR3.moonDK.y, DOOR3.moonDK.r, SHARED.moon);
    this._drawProps(ctx, t);
    this.mikkel.draw(ctx, now);
    this.stefy.draw(ctx, now);
    if (this.dark) {
      const c = DOOR3.candleLight;
      drawDarkness(ctx, 0, 632, c.x, c.y, c.r, 0.8);
      fillCircle(ctx, DOOR3.moonDK.x, DOOR3.moonDK.y, DOOR3.moonDK.r, SHARED.moon);
    }
    if (this.card) {
      const c = DOOR3.card;
      drawPictureCard(ctx, c.x, c.y, c.w, c.h, (cc, w, h) => {
        cc.fillStyle = MENU.wallIT;
        cc.fillRect(0, 0, w, h);
        drawDogBed(cc, 110, 128, { sheep: true });
      });
    }
    // The inactive half dims a little, so the active one reads at a glance.
    if (this.split.active && !this._done && goal.type !== 'duet') {
      const r = HALF_RECT[this.split.active === 'L' ? 'R' : 'L'];
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.12);
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    drawDivider(ctx, kmFor(DOOR));
    if (goal.type === 'answer') {
      drawRinging(ctx, DOOR3.ring, t);
      drawButton(ctx, DOOR3.answer, DOOR3_TEXT.answer, { hover: pointer.over(DOOR3.answer), color: MENU.answer });
    }
    if (goal.type === 'duet' && this.phase === 'goal' && this.duet) this._drawDuet(ctx, now);
    for (const h of this.split.badges) drawBadge(ctx, h === 'L' ? DOOR3.badgeL : DOOR3.badgeR, t, DOOR3_TEXT.badge);
    if (goal.type === 'rating' && this.phase === 'goal') {
      drawRatingCard(ctx, DOOR3.rating, { title: DOOR3_TEXT.ratingTitle, score: goal.score, verdict: goal.verdict },
        Math.min(1, (now - this._ratingAt) / 0.25));
    }
    if (goal.type === 'godnat' && this.phase === 'goal' && !this._done) {
      drawButton(ctx, DOOR3.godnat, DOOR3_TEXT.godnat, { hover: pointer.over(DOOR3.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    if (this._done) {
      const text = DOOR3_TEXT.godnatText(textNickname(this._game.progress, DOOR));
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(text, DOOR3.godnatText.x + 2, DOOR3.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(text, DOOR3.godnatText.x, DOOR3.godnatText.y);
      ctx.restore();
    } else {
      drawAskButton(ctx, DOOR3.ask, DOOR3_TEXT.ask, pointer.over(DOOR3.ask));
    }
    this.bubbles.draw(ctx, t);
    this.wheel.draw(ctx, pointer, now);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  _drawProps(ctx, t) {
    const at = id => ITEMS[id];
    const lit = this.lamp;
    const lights = this.got.has('lights');
    const lightsAt = [[DOOR3.lightsL, 'L'], [DOOR3.lightsR, 'R']];
    for (const [s, h] of lightsAt) {
      drawFairyLights(ctx, s.x0, s.y0, s.x1, s.y1, { on: lights || this._hits[h] > 0, t });
    }
    drawAdventStar(ctx, DOOR3.star.x, DOOR3.star.y, { on: true });
    drawHeartStrips(ctx, at('strips').x, at('strips').y, { dark: this.dark });
    drawScissors(ctx, at('strips').x + 70, at('strips').y - 4);
    const flags = WEAVE_FLAGS.filter(f => this.got.has(f)).length;
    drawWeaving(ctx, at('weave').x, at('weave').y, 0.25 + 0.25 * flags);
    if (this.mishaps.isOpen('candle')) drawCandle(ctx, at('candleNear').x, at('candleNear').y, { lit: true, t });
    else drawCandle(ctx, at('candle').x, at('candle').y, { lit: !lit, t });
    const sheepGone = this.step?.id === 'sheep';
    drawPresepe(ctx, at('presepe').x, at('presepe').y, { sheep: !sheepGone });
    drawPeachCutting(ctx, at('peach').x, at('peach').y, { scale: 1.6 });
    drawDogBed(ctx, at('dogBed').x, at('dogBed').y, { sheep: false });
    if (this.got.has('sheep')) {
      drawParcel(ctx, at('parcel').x, at('parcel').y, this.got.has('arrival') ? { open: true, contents: 'crumbs' } : {});
    }
    if (this._present('post')) drawParcel(ctx, at('post').x, at('post').y, { open: true, contents: 'peach' });
    const note = DOOR3_TEXT.phone(textNickname(this._game.progress, DOOR));
    drawPhone(ctx, DOOR3.phone.x, DOOR3.phone.y, { text: note, scale: 0.8 });
    if (this.si === 0) drawPhoneNote(ctx, DOOR3.phoneNote.x, DOOR3.phoneNote.y, note, t / 0.4);
  }

  _drawDuet(ctx, now) {
    const t = this.musicTime();
    const c = this.duet.current(t);
    for (const half of ['L', 'R']) {
      const at = half === 'L' ? DOOR3.duetL : DOOR3.duetR;
      const on = !c.counting && this.duet.halfOf(c.k) === half;
      const beatK = c.counting ? 0 : 1 - Math.min(1, Math.abs(c.beat - c.k) * 2);
      fillCircle(ctx, at.x, at.y, 46, hexAlpha(SHARED.bubble, on ? 0.35 + 0.5 * beatK : 0.18));
      const flash = this._flash.filter(f => f.half === half && now - f.at < 0.25).length;
      fillCircle(ctx, at.x, at.y, 14 + (flash ? 4 : 0), flash ? PROPS.bulbs[0] : PROPS.bulbOff);
    }
    this._flash = this._flash.filter(f => now - f.at < 0.25);
    const label = c.counting ? DOOR3_TEXT.duetReady : DOOR3_TEXT.duetGo;
    fillRoundRect(ctx, 560, 70, 160, 40, 20, hexAlpha(SHARED.ink, 0.55));
    fillTextCentered(ctx, label, 640, 91, 18, SHARED.badge, 800);
    const dots = this.duet.bars;
    for (let i = 0; i < dots; i++) {
      fillCircle(ctx, 640 - (dots - 1) * 12 + i * 24, 126, 7, i < this.duet.bar ? PROPS.bulbs[0] : hexAlpha(SHARED.bubble, 0.4));
    }
  }
}
