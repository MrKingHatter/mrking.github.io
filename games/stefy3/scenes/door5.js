/** door5.js - door 5, The moving flat: he calls from the night train; keep it out of his webcam while she wraps presents */
import { Scene } from '../../engine/index.js';
import { MENU, SHARED, CLOTHES, PROPS } from '../gfx/palette.js';
import { hexAlpha, strokeCurve } from '../gfx/shapes.js';
import { MIKKEL_COAT, STEFY, CONDUCTOR } from '../gfx/figures.js';
import {
  drawTrain, drawLivingIT, drawKitchenDK, drawDivider, drawRinging, drawCameraFrame, drawDuckie, drawLaptop,
  drawTrainCurtain,
} from '../gfx/rooms.js';
import {
  drawPoster, drawStationSign, drawChampagne, drawBag, drawPresent, drawGiftBox, drawWrapping, drawPhone, drawPhoneNote,
} from '../gfx/props.js';
import { drawDog } from '../gfx/animals.js';
import { DOOR5, font } from '../core/layout.js';
import { Bubbles, headAnchor, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { hitRect, rectCenter } from '../core/pointer.js';
import { Split, Mishaps, drawBadge, halfOf } from '../core/split.js';
import { Actor } from '../core/actor.js';
import { Wheel } from '../core/talk.js';
import { NicknameMoment, collectNickname, textNickname } from '../core/nickname.js';
import { drawRatingCard } from '../core/rating.js';
import { kmFor } from '../core/distance.js';
import { CameraHide } from '../core/hide.js';
import {
  HINT_NUDGE_S, HINT_ARROW_S, FADE_S, MISHAP_DELAY_S, MISHAP_COOLDOWN_S, MISHAPS_AFTER, ASIDE_EVERY_S, HIDE_CREEP_S,
} from '../data/pacing.js';
import {
  DOOR5_TEXT, DOOR5_STEPS, DOOR5_SLIPS, DOOR5_MISHAPS, DOOR5_AMBIENT, DOOR5_IDLE_CLICKS,
} from '../data/script-door5.js';

const DOOR = 5;
const BYE_S = 1.6;
const KM_EASE = 1.5;
const HALF_RECT = { L: { x: 0, y: 0, w: 632, h: 720 }, R: { x: 648, y: 0, w: 632, h: 720 } };
const ITEMS = DOOR5.items;
const IN_HALF = { L: ['bag', 'window', 'poster', 'champagne'], R: ['gift1', 'gift2', 'dog'] };
// The thing to click to hide each threat (the conductor's rect follows him).
const THREAT_ITEM = { duckie: 'bag', sign: 'window', poster: 'poster', conductor: 'conductor' };

/** The poster's picture: his real kitchen, shrunk. */
function posterKitchen(ctx, w, h) {
  ctx.save();
  ctx.scale(w / 380, h / 300);
  ctx.translate(-260, -100);
  drawKitchenDK(ctx, 0, 632, 0, { duckie: false });
  ctx.restore();
}

export class Door5Scene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door5');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this.split = new Split();
    this.mishaps = new Mishaps(DOOR5_MISHAPS, { delay: MISHAP_DELAY_S, cooldown: MISHAP_COOLDOWN_S });
    this.hide = new CameraHide({ creep: HIDE_CREEP_S });
    this.wheel = new Wheel();
    this.mikkel = new Actor(MIKKEL_COAT, DOOR5.mikkel.x, DOOR5.mikkel.y, { facing: -1, minX: 440, maxX: 590 });
    this.stefy = new Actor(STEFY, DOOR5.stefy.x, DOOR5.stefy.y, { facing: -1, minX: 1000, maxX: 1210 });
    this.conductor = new Actor(CONDUCTOR, DOOR5.conductorFrom, DOOR5.mikkel.y, { minX: -160, maxX: 400 });
    this._timers = new Timers();
    this.steps = DOOR5_STEPS;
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
    this.stats = {
      actions: [], taughtAt: {}, usedAt: {}, nothingMax: 0, mishaps: null, steps: [], slips: [], km: [], susLines: [],
    };
    this._nothing = 0;
    this._lines = [];
    this._lineId = 0;
    this._then = null;
    this._advanceWhenFixed = false;
    this._asideAt = now;
    this._aside = 0;
    this._ring = null;
    this._done = false;
    this.nick = null;
    this.kmK = 0;
    this.kmShown = 0;
    this.tunnel = false;
    this.dropped = false;
    this.wrapped = {};
    this.giftColor = { gift1: 'giftRed', gift2: 'giftGreen' };
    this.conductorOn = false;
    this._signs = 0;
    this._verdict = '';
    this._ratingAt = 0;
    this.bubbles.clearAll();
    this.split.reset();
    this.split.taught = true;
    this.mishaps.reset();
    this.hide.reset();
    this.wheel.close();
    this.mikkel.reset(DOOR5.mikkel.x, -1);
    this.stefy.reset(DOOR5.stefy.x, 1);
    this.conductor.reset(DOOR5.conductorFrom, 1);
    this._timers.clear();
    this._game.music.scene = 'door5';
    this._game.music.play('door5');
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

  /** The km the divider shows now (eases down with the train). */
  km() {
    return kmFor(DOOR, this.kmShown);
  }

  // ---------- lines ----------

  _halfOfLine(line) {
    return line.at || (line.speaker === 'Stefy' ? 'R' : 'L');
  }

  _anchor(line, half) {
    const own = (line.speaker === 'Stefy' ? 'R' : 'L') === half;
    if (!own) return half === 'L' ? DOOR5.laptopDK : DOOR5.laptopIT;
    const a = { Mikkel: this.mikkel, Stefy: this.stefy, Conductor: this.conductor }[line.speaker] || this.mikkel;
    return headAnchor(a.spec, { x: a.x, y: a.y });
  }

  /** Shows a line where it belongs: asides and hints at once; needed lines wait in an inactive half. */
  _say(line) {
    if (line.kind === 'hint') {
      const h = this.split.active || 'R';
      return this.bubbles.say(line, h === 'L' ? DOOR5.hintL : DOOR5.hintR, h === 'L' ? DOOR5.laptopDK : DOOR5.laptopIT);
    }
    const half = this._halfOfLine(line);
    if (line.kind === 'ambient' || line.needed === false) {
      return this.bubbles.say({ ...line, needed: false }, half === 'L' ? DOOR5.asideL : DOOR5.asideR,
        this._anchor(line, half));
    }
    if (!this.split.route(line, half)) return 0;
    return this.bubbles.say(line, half === 'L' ? DOOR5.lineL : DOOR5.lineR, this._anchor(line, half));
  }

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
    this._lineId = this._say(this._lines.shift());
  }

  // ---------- steps ----------

  _nextStep() {
    const now = this._clockNow();
    if (this.step) this.stats.steps.push({ id: this.step.id, at: +now.toFixed(3) });
    this.si++;
    this.step = this.steps[this.si];
    this.phase = 'lines';
    this.hints.progress();
    this.bubbles.items = this.bubbles.items.filter(b => b.line.kind !== 'hint');
    if (!this.step) return;
    const s = this.step;
    if (s.km !== undefined) this.kmK = s.km;
    if (s.tunnel !== undefined) this.tunnel = s.tunnel;
    // Literal SFX names, so the data check sees each one used.
    if (s.sound === 'cork') this._game.music.sfx('cork');
    if (s.sound === 'whistle') this._game.music.sfx('whistle');
    if (s.conductor === 'in') {
      this.conductorOn = true;
      this.conductor.reset(DOOR5.conductorFrom, 1);
    }
    if (s.conductor === 'out') this.conductor.goTo(DOOR5.conductorFrom - 50);
    if (s.teach) this._teach(s.teach);
    if (s.intro) this._say({ ...s.intro, needed: false });
    const lines = [...s.lines];
    if (s.sus) {
      // Suspicion picks this line, nothing else.
      const line = s.sus[this.hide.level];
      this.stats.susLines.push({ step: s.id, level: this.hide.level, text: line.text });
      lines.push(line);
    }
    lines.push(...(s.tail || []));
    this._queue(lines, () => this._openGoal());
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
    if (goal.type === 'wheel') this.wheel.open(goal.options, goal.half === 'L' ? DOOR5.wheelL : DOOR5.wheelR, now);
    if (goal.type === 'nickname') {
      this.nick = new NicknameMoment(goal.nickname);
      this.nick.open(this.wheel, DOOR5.wheelR, now);
    }
    if (goal.type === 'hide') {
      for (const id of goal.threats) {
        if (id === 'sign') this._signs++;
        this.hide.start(id, now);
      }
    }
    if (goal.type === 'rating') {
      this._ratingAt = now;
      this._verdict = goal.verdicts[this.hide.level];
    }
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
    if (this.step.drop) {
      this.dropped = true;
      this._game.music.sfx('callDrop');
    }
    for (const l of this.step.after || []) this._say({ ...l, needed: false });
    this._nextStep();
  }

  // ---------- the hide ----------

  /** The click target of a threat (the conductor's follows him). */
  _threatRect(id) {
    if (id === 'conductor') {
      const c = this.conductor;
      return { x: c.x - 50, y: c.y - 290, w: 100, h: 290 };
    }
    return ITEMS[THREAT_ITEM[id]].rect;
  }

  /** The threats in sight now (open in the goal, or the poster's mishap), in order. */
  _activeThreats() {
    const goal = this.step?.goal;
    const ids = goal?.type === 'hide' ? goal.threats.filter(id => this.hide.isActive(id)) : [];
    return ids;
  }

  _hideThreat(id, now) {
    if (!this.hide.hide(id, now)) return false;
    this._game.music.sfx('swish');
    this._used('hide');
    if (id === 'conductor') this.conductor.goTo(Math.min(this.conductor.x, DOOR5.conductorStop));
    if (id === 'duckie' || id === 'poster') this.mikkel.expression = 'smile';
    return true;
  }

  _hideUpdate(now) {
    for (const id of this.hide.update(now)) {
      this._game.music.sfx('hmm');
      this.stefy.expression = 'sus';
      this.stats.slips.push({ id, at: +now.toFixed(3), step: this.step?.id });
      const [hers, his] = DOOR5_SLIPS[id];
      this._say({ ...hers, needed: false });
      this._say({ ...his, needed: false });
    }
    // The conductor walks in while his threat creeps; hidden, he stops out of the frame.
    if (this.hide.isActive('conductor')) {
      const x = DOOR5.conductorFrom + (DOOR5.conductorIn - DOOR5.conductorFrom) * this.hide.k('conductor');
      this.conductor.x = x;
      this.conductor.targetX = x + 10;
    }
    if (this.conductorOn && this.step?.conductor !== 'in' && this.step?.id !== 'cover' &&
      this.conductor.x <= DOOR5.conductorFrom - 40) this.conductorOn = false;
  }

  /** The station sign's centre x in the window, or null once it has passed. */
  _signX(now) {
    if (!this.hide.state.sign) return null;
    const s = DOOR5.sign;
    const x = s.from + (s.to - s.from) * this.hide.age('sign', now) / HIDE_CREEP_S;
    return x < s.gone ? x : null;
  }

  // ---------- what the player should do now ----------

  /**
   * The current target: `{ kind: 'click' | 'hover', rect }`, or null. The hint arrow and the playtest's idle path
   * use it; an open mishap comes first.
   */
  target() {
    const ctx = this.world.globals.renderer.ctx;
    if (this._done || !this.step) return null;
    if (this.mishaps.open) return { kind: 'click', rect: this._mishapRect(this.mishaps.open) };
    for (const h of this.split.badges) return { kind: 'hover', rect: this._badgeRect(h) };
    if (this._lineId) {
      const b = this.bubbles.items.find(x => x.id === this._lineId);
      if (b) return { kind: 'click', rect: this.bubbles.rectOf(b, ctx) };
    }
    if (this.phase !== 'goal') return null;
    const goal = this.step.goal;
    switch (goal.type) {
      case 'answer': return { kind: 'click', rect: DOOR5.answer };
      case 'wheel': return this.wheel.slots[0] ? { kind: 'click', rect: this.wheel.slots[0] } : null;
      case 'nickname': {
        const i = this.wheel.options ? this.wheel.options.findIndex(o => o.right) : -1;
        return i >= 0 ? { kind: 'click', rect: this.wheel.slots[i] } : null;
      }
      case 'wrap': return { kind: 'click', rect: ITEMS[goal.item].rect };
      case 'hide': {
        const id = this._activeThreats()[0];
        return id ? { kind: 'click', rect: this._threatRect(id) } : null;
      }
      case 'rating': return { kind: 'click', rect: DOOR5.rating };
      case 'godnat': return { kind: 'click', rect: DOOR5.godnat };
      default: return null;
    }
  }

  _mishapRect(m) {
    return ITEMS[m.item].rect;
  }

  _badgeRect(h) {
    const b = h === 'L' ? DOOR5.badgeL : DOOR5.badgeR;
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
    this.conductor.update(dt, now);
    const dk = this.kmK - this.kmShown;
    this.kmShown = Math.abs(dk) < 0.002 ? this.kmK : this.kmShown + dk * Math.min(1, dt * KM_EASE);
    if (this._done || !this.step) return;
    this.hints.update(dt);
    this._hideUpdate(now);

    for (const line of this.split.update(pointer)) {
      this._lineId = this.bubbles.say(line, this._halfOfLine(line) === 'L' ? DOOR5.lineL : DOOR5.lineR,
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
    pointer.over(DOOR5.ask);
    if (!pointer.pressed) return;

    if (pointer.clicked(DOOR5.ask)) {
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
    if (this.mishaps.open && pointer.dragStart && hitRect(this._mishapRect(this.mishaps.open), pointer.dragStart)) {
      const m = this.mishaps.open;
      this.mishaps.fix(m.item, now);
      if (m.threat) this._hideThreat(m.threat, now);
      else this._game.music.sfx('click');
      this.bubbles.clearHints();
      this._act('mishap');
      this._say({ ...m.fixed, needed: false });
      if (this._advanceWhenFixed) this._advance();
      return;
    }
    if (this.phase !== 'goal') return;
    this._goalClick(pointer, now);
  }

  /** The item under a point; only things that are on screen now. */
  _itemAt(p) {
    if (!p) return null;
    return IN_HALF[halfOf(p.x)].find(id => hitRect(ITEMS[id].rect, p)) || null;
  }

  _goalClick(pointer, now) {
    const goal = this.step.goal;
    const p = pointer.dragStart;
    if (goal.type === 'answer' && pointer.clicked(DOOR5.answer)) {
      this._game.music.sfx('click');
      this._ring?.stop();
      this._ring = null;
      this.stefy.face(-1, now);
      this._act('answer');
      return this._advance();
    }
    if (goal.type === 'rating' && pointer.clicked(DOOR5.rating)) {
      this._game.music.sfx('click');
      this._act('rating');
      return this._advance();
    }
    if (goal.type === 'godnat' && pointer.clicked(DOOR5.godnat)) {
      this._game.music.sfx('click');
      this._act('godnat');
      this._game.progress.complete(DOOR);
      this._done = true;
      this.bubbles.items = this.bubbles.items.filter(b => !b.needed);
      for (const l of this.step.after || []) this._say({ ...l, needed: false });
      this.mikkel.expression = 'happy';
      this._timers.at(now + BYE_S, () => this.manager.transitionTo('advent', { done: DOOR }, FADE_S));
      return null;
    }
    if (goal.type === 'hide') {
      const id = p ? this._activeThreats().find(t => hitRect(this._threatRect(t), p)) : null;
      if (id) {
        this._hideThreat(id, now);
        this._act('hide');
        if (this._activeThreats().length === 0) this._advance();
        return null;
      }
    }
    const item = this._itemAt(p);
    if (!item) return null;
    if (goal.type === 'wrap' && item === goal.item) {
      this._game.music.sfx('swish');
      this.wrapped[item] = goal.color || this.giftColor[item];
      this.stefy.goTo(ITEMS.gift2.x + 85);
      this.stefy.pose = 'roll';
      this.stefy.expression = this.hide.level ? 'sus' : 'happy';
      this._timers.at(now + 1.2, () => { this.stefy.pose = 'stand'; });
      this._act('wrap');
      return this._advance();
    }
    const idle = DOOR5_IDLE_CLICKS[item];
    if (idle) this._say({ ...idle, needed: false });
    return null;
  }

  _wheelPick(i) {
    const goal = this.step.goal;
    this._game.music.sfx('click');
    this._used('wheel');
    if (goal.type === 'wheel') {
      const opt = this.wheel.options[i];
      if (opt.color) this.giftColor.gift2 = opt.color;
      if (this.taught.has('cover') && goal.half === 'L' && this.step.id !== 'ribbon') this._used('cover');
      this._act('wheel');
      this.wheel.close();
      this._queue([opt.reply], () => this._advance());
      return;
    }
    this._act('wheel');
    const r = this.nick.pick(this.wheel, i);
    if (r.right) {
      collectNickname(this._game.progress, this.nick.id);
      this.stefy.expression = 'smirk';
      this._queue(r.lines, () => this._advance());
      return;
    }
    const rest = this.wheel.options;
    this.wheel.close();
    this._queue(r.lines, () => this.wheel.open(rest, DOOR5.wheelR, this._clockNow()));
  }

  _mishapUpdate(dt, now) {
    // No mishap starts during the call's start, the tunnel, the rating or the goodbye.
    if (['answer', 'rating', 'godnat'].includes(this.step.goal.type) || this.tunnel || this.dropped) return;
    const started = this.mishaps.update(dt, now, this.split.active, need => this.got.has(need));
    if (!started) return;
    if (started.threat) this.hide.start(started.threat, now);
    if (started.threat) this._game.music.sfx('hmm');
    else this._game.music.sfx('flop');
    if (started.half === 'L') this.mikkel.expression = 'shock';
    this._say({ ...started.alert, at: this.split.active || 'R', needed: false });
    this.stats.mishaps = this.mishaps.log;
  }

  _asideUpdate(now) {
    const s = this.split;
    const busy = ['rating', 'godnat', 'answer', 'talk'].includes(this.step.goal.type) || this.dropped;
    if (!s.taught || s.active !== 'L' || s.waiting.R || busy || now - this._asideAt < ASIDE_EVERY_S) return;
    this._asideAt = now;
    const pool = DOOR5_AMBIENT[this.hide.level];
    this._say(pool[this._aside++ % pool.length]);
  }

  // ---------- render ----------

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    const pointer = g.pointer;
    const goal = this.step?.goal || { type: 'done' };
    this._drawTrainHalf(ctx, now, t);
    this._drawHerHalf(ctx, now, t);
    // The inactive half dims a little, so the active one reads at a glance.
    if (this.split.active && !this._done) {
      const r = HALF_RECT[this.split.active === 'L' ? 'R' : 'L'];
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.12);
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    drawDivider(ctx, this.km());
    if (goal.type === 'answer') {
      drawRinging(ctx, DOOR5.ring, t);
      drawButton(ctx, DOOR5.answer, DOOR5_TEXT.answer, { hover: pointer.over(DOOR5.answer), color: MENU.answer });
    }
    for (const h of this.split.badges) drawBadge(ctx, h === 'L' ? DOOR5.badgeL : DOOR5.badgeR, t, DOOR5_TEXT.badge);
    if (goal.type === 'rating' && this.phase === 'goal') {
      drawRatingCard(ctx, DOOR5.rating, { title: DOOR5_TEXT.ratingTitle, score: goal.score, verdict: this._verdict },
        Math.min(1, (now - this._ratingAt) / 0.25));
    }
    if (goal.type === 'godnat' && this.phase === 'goal' && !this._done) {
      drawButton(ctx, DOOR5.godnat, DOOR5_TEXT.godnat, { hover: pointer.over(DOOR5.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    if (this._done) {
      const text = DOOR5_TEXT.godnatText(textNickname(this._game.progress, DOOR));
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(text, DOOR5.godnatText.x + 2, DOOR5.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(text, DOOR5.godnatText.x, DOOR5.godnatText.y);
      ctx.restore();
    } else {
      drawAskButton(ctx, DOOR5.ask, DOOR5_TEXT.ask, pointer.over(DOOR5.ask));
    }
    this.bubbles.draw(ctx, t);
    this.wheel.draw(ctx, pointer, now);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  _drawTrainHalf(ctx, now, t) {
    const signX = this._signX(now);
    const signName = this._signs > 1 ? DOOR5_TEXT.sign2 : DOOR5_TEXT.sign;
    drawTrain(ctx, 0, 632, {
      t, tunnel: this.tunnel,
      inWindow: signX === null ? null : (c, x, y) => drawStationSign(c, signX, DOOR5.sign.y, signName),
    });
    if (this.hide.isHidden('sign') && signX !== null && !this.tunnel) {
      const cu = DOOR5.curtain;
      drawTrainCurtain(ctx, cu.x, cu.y, cu.w, cu.h);
    }
    // The poster of his kitchen behind his head: it slides while its mishap is open, and falls in the tunnel.
    const p = DOOR5.poster;
    let slide = 0;
    if (this.hide.isActive('poster')) slide = this.hide.k('poster');
    if (this.tunnel || this.dropped) slide = 1;
    drawPoster(ctx, p.x, p.y, p.w, p.h, { slide }, posterKitchen);
    // Duckie in the bag on the rack: he rises while his threat creeps, and sinks when hidden.
    const bag = DOOR5.bag;
    let rise = 0;
    const d = this.hide.state.duckie;
    // He is fully out by 60% of the creep, so the threat reads before it becomes a slip.
    if (d) rise = Math.min(1, 1.6 * (d.hiddenAt === null ? d.k : d.hiddenK * Math.max(0, 1 - (now - d.hiddenAt) / 0.3)));
    if (rise > 0) drawDuckie(ctx, bag.x + 3.2, bag.y - 28.8 + (1 - rise) * 34, 0.68, { tilt: -0.15 });
    drawBag(ctx, bag.x, bag.y, { scale: bag.scale });
    const ch = ITEMS.champagne;
    drawChampagne(ctx, ch.x, ch.y);
    const lap = DOOR5.laptopAt.L;
    drawLaptop(ctx, lap.x, lap.y, 1, { lost: this.dropped });
    this.mikkel.draw(ctx, now);
    if (this.conductorOn) this.conductor.draw(ctx, now);
    if (!this.dropped) {
      const f = DOOR5.camL;
      drawCameraFrame(ctx, f.x, f.y, f.w, f.h);
    }
  }

  _drawHerHalf(ctx, now, t) {
    drawLivingIT(ctx, 648, 632);
    drawWrapping(ctx, 900, 664, { scale: 0.9 });
    const lap = DOOR5.laptopAt.R;
    drawLaptop(ctx, lap.x, lap.y, 1, { lost: this.dropped });
    for (const id of ['gift1', 'gift2']) {
      const it = ITEMS[id];
      if (this.wrapped[id]) drawPresent(ctx, it.x, it.y, { color: PROPS[this.wrapped[id]] });
      else drawGiftBox(ctx, it.x, it.y);
    }
    const ph = DOOR5.phone;
    const note = DOOR5_TEXT.phone(textNickname(this._game.progress, DOOR));
    drawPhone(ctx, ph.x, ph.y, { text: note, scale: 0.8 });
    if (this.si === 0) drawPhoneNote(ctx, DOOR5.phoneNote.x, DOOR5.phoneNote.y, note, t / 0.4);
    const dog = ITEMS.dog;
    if (this.mishaps.isOpen('dog')) {
      drawDog(ctx, dog.x, dog.y, { pose: 'stand', t });
      strokeCurve(ctx, [[dog.x + 56, dog.y - 58], [dog.x + 74, dog.y - 34], [dog.x + 66, dog.y - 6]], PROPS.ribbon, 5);
    } else {
      drawDog(ctx, dog.x, dog.y, { pose: 'sleep', t });
    }
    this.stefy.draw(ctx, now);
  }
}
