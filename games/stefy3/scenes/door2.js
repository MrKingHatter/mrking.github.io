/** door2.js - door 2, Haunted delivery: carry the angel through the mansion (two ends), real-life interrupts below */
import { Scene } from '../../engine/index.js';
import { MENU, SHARED, CLOTHES } from '../gfx/palette.js';
import { hexAlpha, fillCircle, fillRoundRect, fillTextCentered } from '../gfx/shapes.js';
import { drawMansion, drawStrip } from '../gfx/worlds.js';
import { PLAYERS, drawRobot, drawNameTag, drawShadow, tagRect } from '../gfx/avatars.js';
import { drawAngel, drawPriceTag, drawGhost, drawLoot, drawPizzaBox, drawPhone, drawPhoneNote } from '../gfx/props.js';
import { drawDog } from '../gfx/animals.js';
import { drawRinging } from '../gfx/rooms.js';
import { DOOR2, font } from '../core/layout.js';
import { Bubbles, ambientPool, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { rectCenter, hitRect } from '../core/pointer.js';
import { Split, Mishaps, drawBadge, halfOf } from '../core/split.js';
import { Carry, GHOST, routeAt } from '../core/carry.js';
import { Wheel } from '../core/talk.js';
import { NicknameMoment, collectNickname, textNickname } from '../core/nickname.js';
import { Duet } from '../core/duet.js';
import { drawRatingCard } from '../core/rating.js';
import { kmFor } from '../core/distance.js';
import {
  HINT_NUDGE_S, HINT_ARROW_S, FADE_S, MISHAP_DELAY_S, MISHAP_COOLDOWN_S, MISHAPS_AFTER, ASIDE_EVERY_S,
  DUET_WINDOW_S, DUET_WIDEN_S, INTERRUPT_REPEAT_S,
} from '../data/pacing.js';
import {
  DOOR2_TEXT, DOOR2_STEPS, DOOR2_MISHAPS, DOOR2_AMBIENT, DOOR2_SCARES, DOOR2_BUMP,
} from '../data/script-door2.js';
import { TRACKS } from '../data/tracks.js';

const DOOR = 2;
const BYE_S = 1.6;
const HALF_RECT = { L: { x: 0, y: 0, w: 632, h: 720 }, R: { x: 648, y: 0, w: 632, h: 720 } };
const NO_INTERRUPT_GOALS = ['duet', 'rating', 'godnat', 'answer'];
const PLAYER = Object.fromEntries(PLAYERS.map(p => [p.id, p]));
// id, rest x, tag row: neighbours sit in different rows so their name tags never overlap.
const NPCS = [['emma', 640, 1], ['pumpkin', 690, 0], ['andri', 730, 1], ['joel', 600, 0]];
const TAG_ROW_PX = 26;
const SCARE_S = 2.5;

/** The group's robots `k` s after the scare began (k < 0: at rest): pose, x and the name tag's anchor. */
export function npcSpots(k) {
  const scared = k >= 0 && k < SCARE_S;
  return NPCS.map(([id, x, row]) => {
    let pose = 'stand';
    let px = x;
    if (scared) {
      if (id === 'emma') {
        pose = k < 1 ? 'run' : 'scared';
        px = x - Math.min(k, 1) * 90;
      } else {
        pose = 'fallen';
      }
    }
    return { id, pose, x: px, tagY: GHOST.y - 66 - row * TAG_ROW_PX };
  });
}
const MIKKEL_ID = 'L';

/**
 * The angel's price tag rect (centred on the angel at cx, cy): above it, or below it when that would touch a
 * robot's name tag (the group stands where the route passes; `scareK` as in npcSpots).
 */
export function priceTagRect(ctx, cx, cy, scareK) {
  const tags = npcSpots(scareK).map(s => tagRect(ctx, s.x, s.tagY, PLAYER[s.id].name));
  const touches = r => tags.some(t => r.x < t.x + t.w && t.x < r.x + r.w && r.y < t.y + t.h && t.y < r.y + r.h);
  for (const dy of [-56, 52]) {
    const r = { x: cx - 36, y: cy + dy - 14, w: 76, h: 28 };
    if (!touches(r)) return r;
  }
  return { x: cx - 36, y: cy - 70, w: 76, h: 28 };
}

export class Door2Scene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door2');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this.split = new Split();
    this.mishaps = new Mishaps(DOOR2_MISHAPS, { delay: MISHAP_DELAY_S, cooldown: MISHAP_COOLDOWN_S });
    this.carry = new Carry();
    this.wheel = new Wheel();
    this._timers = new Timers();
    this.steps = DOOR2_STEPS;
    this.interrupts = true;
  }

  enter() {
    const now = this.world.globals.clock.now;
    this._t0 = now;
    this.si = -1;
    this.step = null;
    this.phase = 'lines';
    // Side, click, the wheel and the duet were taught in door 1; door 2 teaches the carry.
    this.taught = new Set(['side', 'click', 'wheel', 'duet']);
    this.got = new Set();
    this.stats = { actions: [], taughtAt: {}, usedAt: {}, nothingMax: 0, mishaps: null, steps: [], repeats: 0 };
    this._nothing = 0;
    this._lines = [];
    this._lineId = 0;
    this._then = null;
    this._asideAt = now;
    this._aside = 0;
    this._alertAt = 0;
    this._ring = null;
    this._done = false;
    this.nick = null;
    this.duet = null;
    this._duetMode = null;
    this._ratingAt = 0;
    this._flash = [];
    this._scareAt = -Infinity;
    this._scareN = 0;
    this._bumpN = 0;
    this.bubbles.clearAll();
    this.split.reset();
    this.split.taught = true;
    this.mishaps.reset();
    this.carry.reset();
    this.wheel.close();
    this._timers.clear();
    this._game.music.scene = 'door2';
    this._game.music.play('night-deliver');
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

  /** A line points at the head of its speaker's end of the angel (the other half's lines point at the near end). */
  _anchor(line) {
    const h = line.speaker === 'Mikkel' ? 'L' : 'R';
    const e = routeAt(this.carry.sOf(h));
    return { x: e.x, y: e.y - 70 };
  }

  _say(line) {
    if (line.kind === 'hint') {
      const h = this.split.active || 'R';
      return this.bubbles.say(line, h === 'L' ? DOOR2.hintL : DOOR2.hintR, this._anchor(line));
    }
    const half = this._halfOfLine(line);
    if (line.kind === 'ambient' || line.needed === false) {
      return this.bubbles.say({ ...line, needed: false }, half === 'L' ? DOOR2.asideL : DOOR2.asideR, this._anchor(line));
    }
    if (!this.split.route(line, half)) return 0;
    return this.bubbles.say(line, half === 'L' ? DOOR2.lineL : DOOR2.lineR, this._anchor(line));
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
    if (this.step) this.stats.steps.push({ id: this.step.id, at: +this._clockNow().toFixed(3) });
    this.si++;
    this.step = this.steps[this.si];
    this.phase = 'lines';
    this.hints.progress();
    this.bubbles.items = this.bubbles.items.filter(b => b.line.kind !== 'hint');
    if (!this.step) return;
    if (this.step.teach) this._teach(this.step.teach);
    if (this.step.intro) this._say({ ...this.step.intro, needed: false });
    this._queue(this.step.lines, () => this._openGoal());
  }

  _teach(control) {
    this.taught.add(control);
    this.stats.taughtAt[control] = this.si;
    this.stats.taughtTime = { ...this.stats.taughtTime, [control]: this._clockNow() };
    if (control === MISHAPS_AFTER[DOOR]) this.mishaps.allowed = true;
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
    if (goal.type === 'nickname') {
      this.nick = new NicknameMoment(goal.nickname);
      this.nick.open(this.wheel, DOOR2.wheelR, now);
    }
    if (goal.type === 'duet') this._startDuet();
    if (goal.type === 'rating') this._ratingAt = now;
    return null;
  }

  /** Interrupts never block a step: the goal is met, the next step starts. */
  _advance() {
    for (const l of this.step.after || []) this._say({ ...l, needed: false });
    this._nextStep();
  }

  // ---------- the duet: loading the van, on the music's beat ----------

  _startDuet() {
    const track = TRACKS['night-deliver'];
    this.duet = new Duet({ bpm: track.bpm, bars: this.step.goal.bars, window: DUET_WINDOW_S, widen: DUET_WIDEN_S });
    const bc = this._game.audio.beatClock();
    if (bc) {
      this._duetMode = { audio: true, anchor: Math.ceil(bc.beat / 4) * 4 + 4, latency: this._game.music.latency() };
    } else {
      this._duetMode = { audio: false, t0: this._clockNow() };
    }
    this.duet.start(0);
  }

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
    if (pointer.pressed) {
      const r = this.duet.click(t, halfOf(pointer.x));
      if (!(('duet') in this.stats.usedAt)) this.stats.usedAt.duet = this.si;
      if (r.hit) {
        this._game.music.sfx('roll');
        this._flash.push({ half: this.duet.halfOf(r.k), at: this._clockNow() });
      }
    }
    const ev = this.duet.update(t);
    if (!ev || ev === 'repeat') return;
    this._act('duet-bar');
    if (ev === 'assist' || ev === 'assist-done') this._say({ ...this.step.assist, needed: false });
    if (ev === 'done' || ev === 'assist-done') {
      this.got.add('loaded');
      this._game.music.sfx('ding');
      this._advance();
    }
  }

  // ---------- what the player should do now ----------

  /**
   * The current target: `{ kind: 'click' | 'hover' | 'carry' | 'duet', rect, ... }`, or null. An open interrupt comes
   * first (except in the duet, the call and the ending); the carry target is the end that is behind.
   */
  target() {
    const ctx = this.world.globals.renderer.ctx;
    if (this._done || !this.step) return null;
    const goal = this.step.goal;
    if (this.mishaps.open && !NO_INTERRUPT_GOALS.includes(goal.type)) {
      return { kind: 'click', rect: DOOR2.items[this.mishaps.open.item].rect };
    }
    for (const h of this.split.badges) return { kind: 'hover', rect: this._badgeRect(h) };
    if (this._lineId) {
      const b = this.bubbles.items.find(x => x.id === this._lineId);
      if (b) return { kind: 'click', rect: this.bubbles.rectOf(b, ctx) };
    }
    if (this.phase !== 'goal') return null;
    switch (goal.type) {
      case 'answer': return { kind: 'click', rect: DOOR2.answer };
      case 'carry': {
        const half = this.carry.p.L <= this.carry.p.R ? 'L' : 'R';
        const x = Carry.xFor(half, this.carry.p[half] + 0.12, DOOR2);
        return { kind: 'carry', half, x, rect: { x: x - DOOR2.carryRect.w / 2, y: DOOR2.carryRect.y, w: DOOR2.carryRect.w, h: DOOR2.carryRect.h } };
      }
      case 'nickname': {
        const i = this.wheel.options ? this.wheel.options.findIndex(o => o.right) : -1;
        return i >= 0 ? { kind: 'click', rect: this.wheel.slots[i] } : null;
      }
      case 'duet': {
        const c = this.duet ? this.duet.current(this.musicTime()) : null;
        const half = c && c.k >= 0 ? this.duet.halfOf(c.k) : 'L';
        const at = half === 'L' ? DOOR2.duetL : DOOR2.duetR;
        return { kind: 'duet', rect: { x: at.x - 50, y: at.y - 50, w: 100, h: 100 }, half };
      }
      case 'rating': return { kind: 'click', rect: DOOR2.rating };
      case 'godnat': return { kind: 'click', rect: DOOR2.godnat };
      default: return null;
    }
  }

  _badgeRect(h) {
    const b = h === 'L' ? DOOR2.badgeL : DOOR2.badgeR;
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
    if (this._done || !this.step) return;
    this.hints.update(dt);

    for (const line of this.split.update(pointer)) {
      this._lineId = this.bubbles.say(line, this._halfOfLine(line) === 'L' ? DOOR2.lineL : DOOR2.lineR, this._anchor(line));
      this._act('badge');
    }
    this._carryUpdate(dt, now, pointer);
    this._mishapUpdate(dt, now);
    this._asideUpdate(now);
    if (this.hints.takeNudge()) this._say(this.mishaps.open ? this.mishaps.open.hint : this.step.hint);

    const tgt = this.target();
    this._nothing = tgt ? 0 : this._nothing + dt;
    this.stats.nothingMax = Math.max(this.stats.nothingMax, this._nothing);
    if (tgt && tgt.kind === 'click') pointer.over(tgt.rect);
    pointer.over(DOOR2.ask);

    const goal = this.step.goal;
    if (this.phase === 'goal' && goal.type === 'duet' && this.duet) {
      this._duetUpdate(pointer);
      return;
    }
    if (!pointer.pressed) return;

    if (pointer.clicked(DOOR2.ask)) {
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
    if (this.mishaps.open && this.interrupts) {
      const open = this.mishaps.open;
      const fixed = hitRect(DOOR2.items[open.item].rect, pointer.dragStart) ? this.mishaps.fix(open.item, now) : null;
      if (fixed) {
        this._game.music.sfx('click');
        this.bubbles.clearHints();
        this._act('mishap');
        this._say({ ...fixed.fixed, needed: false });
        return;
      }
    }
    if (this.phase !== 'goal') return;
    this._goalClick(pointer, now);
  }

  _carryUpdate(dt, now, pointer) {
    if (this.phase !== 'goal' || this.step.goal.type !== 'carry') return;
    const out = this.carry.update(dt, now, this.split.active, pointer.x, DOOR2);
    if (this.carry.min >= 0.2) this.got.add('carry-a');
    if (this.carry.min >= 0.45) this.got.add('carry-b');
    if (out.milestone) this._act('carry');
    if (out.bump) {
      this._game.music.sfx('clink');
      if (this._bumpN++ % 4 === 0) this._say({ ...DOOR2_BUMP, needed: false });
    }
    if (out.scare) {
      this._scareAt = now;
      this._game.music.sfx('scare');
      this._timers.at(now + 0.6, () => this._game.music.sfx('thud'));
      this._say({ ...DOOR2_SCARES[this._scareN++ % DOOR2_SCARES.length], needed: false });
    }
    if (this.carry.min >= this.step.goal.to) this._advance();
  }

  _goalClick(pointer, now) {
    const goal = this.step.goal;
    if (goal.type === 'answer' && pointer.clicked(DOOR2.answer)) {
      this._game.music.sfx('click');
      this._ring?.stop();
      this._ring = null;
      this._act('answer');
      return this._advance();
    }
    if (goal.type === 'rating' && pointer.clicked(DOOR2.rating)) {
      this._game.music.sfx('click');
      this._act('rating');
      return this._advance();
    }
    if (goal.type === 'godnat' && pointer.clicked(DOOR2.godnat)) {
      this._game.music.sfx('click');
      this._act('godnat');
      this._game.progress.complete(DOOR);
      this._done = true;
      this.bubbles.items = this.bubbles.items.filter(b => !b.needed);
      for (const l of this.step.after || []) this._say({ ...l, needed: false });
      this._timers.at(now + BYE_S, () => this.manager.transitionTo('advent', { done: DOOR }, FADE_S));
    }
    return null;
  }

  _wheelPick(i) {
    this._game.music.sfx('click');
    if (!('wheel' in this.stats.usedAt)) this.stats.usedAt.wheel = this.si;
    this._act('wheel');
    const r = this.nick.pick(this.wheel, i);
    if (r.right) {
      collectNickname(this._game.progress, this.nick.id);
      if (this.nick.id === 'filur') this.got.add('loot');
      this._queue(r.lines, () => this._advance());
      return;
    }
    const rest = this.wheel.options;
    this.wheel.close();
    this._queue(r.lines, () => this.wheel.open(rest, DOOR2.wheelR, this._clockNow()));
  }

  _mishapUpdate(dt, now) {
    if (!this.interrupts || NO_INTERRUPT_GOALS.includes(this.step.goal.type)) return;
    const started = this.mishaps.update(dt, now, this.split.active, need => this.got.has(need));
    if (started) {
      this._alertAt = now;
      if (started.id === 'pizza') this._game.music.sfx('doorbell');
      else if (started.id === 'dog') this._game.music.sfx('bark');
      else if (started.id === 'keyboard') this._game.music.sfx('flop');
      else this._game.music.sfx('pop');
      this._say({ ...started.alert, at: this.split.active || 'R', needed: false });
      this.stats.mishaps = this.mishaps.log;
    } else if (this.mishaps.open && now - this._alertAt >= INTERRUPT_REPEAT_S) {
      this._alertAt = now;
      this.stats.repeats++;
      this._say({ ...this.mishaps.open.alert, at: this.split.active || 'R', needed: false });
    }
  }

  _asideUpdate(now) {
    const s = this.split;
    const busy = ['duet', 'rating', 'godnat', 'answer', 'talk'].includes(this.step.goal.type);
    if (s.active !== 'L' || s.waiting.R || busy || now - this._asideAt < ASIDE_EVERY_S) return;
    this._asideAt = now;
    const pool = ambientPool(DOOR2_AMBIENT, this.steps, this.si);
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
    const open = id => this.mishaps.isOpen(id);
    drawMansion(ctx, 0, 0, 1280, 500, t);
    drawStrip(ctx, 'dkDesk', 0, 500, 632, 220, { ringing: open('pizza'), duckie: open('keyboard') });
    drawStrip(ctx, 'itDesk', 648, 500, 632, 220);
    this._drawStripExtras(ctx, t, open);
    this._drawWorld(ctx, now, t);
    if (this.split.taught && this.split.active && !this._done && goal.type !== 'duet') {
      const r = HALF_RECT[this.split.active === 'L' ? 'R' : 'L'];
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.12);
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    if (this.si === 0) {
      const note = DOOR2_TEXT.phone(textNickname(this._game.progress, DOOR));
      drawPhoneNote(ctx, DOOR2.phoneNote.x, DOOR2.phoneNote.y, note, t / 0.4);
    }
    fillRoundRect(ctx, DOOR2.km.x - 52, DOOR2.km.y - 16, 104, 32, 16, hexAlpha(SHARED.ink, 0.75));
    fillTextCentered(ctx, DOOR2_TEXT.km(kmFor(DOOR)), DOOR2.km.x, DOOR2.km.y + 1, 18, SHARED.badge, 800);
    if (goal.type === 'answer') {
      drawRinging(ctx, DOOR2.ring, t);
      drawButton(ctx, DOOR2.answer, DOOR2_TEXT.answer, { hover: pointer.over(DOOR2.answer), color: MENU.answer });
    }
    if (goal.type === 'duet' && this.phase === 'goal' && this.duet) this._drawDuet(ctx, now);
    for (const h of this.split.badges) drawBadge(ctx, h === 'L' ? DOOR2.badgeL : DOOR2.badgeR, t, DOOR2_TEXT.badge);
    if (goal.type === 'rating' && this.phase === 'goal') {
      drawRatingCard(ctx, DOOR2.rating, { title: DOOR2_TEXT.ratingTitle, score: goal.score, verdict: goal.verdict },
        Math.min(1, (now - this._ratingAt) / 0.25));
    }
    if (goal.type === 'godnat' && this.phase === 'goal' && !this._done) {
      drawButton(ctx, DOOR2.godnat, DOOR2_TEXT.godnat, { hover: pointer.over(DOOR2.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    if (this._done) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      const text = DOOR2_TEXT.godnatText(textNickname(this._game.progress, DOOR));
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(text, DOOR2.godnatText.x + 2, DOOR2.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(text, DOOR2.godnatText.x, DOOR2.godnatText.y);
      ctx.restore();
    } else {
      drawAskButton(ctx, DOOR2.ask, DOOR2_TEXT.ask, pointer.over(DOOR2.ask));
    }
    this.bubbles.draw(ctx, t);
    this.wheel.draw(ctx, pointer, now);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  _drawStripExtras(ctx, t, open) {
    const nick = textNickname(this._game.progress, DOOR);
    drawPhone(ctx, DOOR2.phone.x, DOOR2.phone.y, { text: DOOR2_TEXT.phone(nick), scale: 0.8 });
    if (open('pizza')) drawPizzaBox(ctx, 540, 692);
    if (open('dad')) drawRinging(ctx, { x: 708, y: 600 }, t);
    drawDog(ctx, 1050, 694, { pose: open('dog') ? 'stand' : 'sleep', facing: -1, t, scale: 0.6 });
    if (this.got.has('loot')) drawLoot(ctx, 1160, 694);
  }

  _drawWorld(ctx, now, t) {
    const scale = DOOR2.scale;
    const k = now - this._scareAt;
    drawGhost(ctx, GHOST.x, GHOST.y - 30, { t, near: k < SCARE_S, scale: 0.8 });
    for (const s of npcSpots(k)) {
      drawShadow(ctx, s.x, GHOST.y, 26);
      drawRobot(ctx, PLAYER[s.id], s.x, GHOST.y, { pose: s.pose, facing: -1, t, scale });
      drawNameTag(ctx, s.x, s.tagY, PLAYER[s.id].name, s.id);
    }
    const c = this.carry;
    const c0 = c.centre();
    const headless = ['rating', 'godnat'].includes(this.step?.id) || this._done;
    for (const [h, id] of [[MIKKEL_ID, 'mikkel'], ['R', 'stefy']]) {
      const e = routeAt(c.sOf(h));
      drawShadow(ctx, e.x, e.y, 26);
      drawRobot(ctx, PLAYER[id], e.x, e.y, { pose: 'carry', facing: e.facing, t, scale });
    }
    drawAngel(ctx, c0.x, c0.y, { angle: c.tilt, head: !headless, scale: 0.6 });
    const tag = priceTagRect(ctx, c0.x, c0.y, k);
    drawPriceTag(ctx, tag.x + 36, tag.y + 14, Math.round(c.value));
  }

  _drawDuet(ctx, now) {
    const t = this.musicTime();
    const c = this.duet.current(t);
    for (const half of ['L', 'R']) {
      const at = half === 'L' ? DOOR2.duetL : DOOR2.duetR;
      const on = !c.counting && this.duet.halfOf(c.k) === half;
      const beatK = c.counting ? 0 : 1 - Math.min(1, Math.abs(c.beat - c.k) * 2);
      fillCircle(ctx, at.x, at.y, 46, hexAlpha(SHARED.bubble, on ? 0.35 + 0.5 * beatK : 0.18));
      const flash = this._flash.filter(f => f.half === half && now - f.at < 0.25).length;
      drawLoot(ctx, at.x, at.y + 18, { scale: flash ? 1.2 : 1 });
    }
    this._flash = this._flash.filter(f => now - f.at < 0.25);
    const label = c.counting ? DOOR2_TEXT.duetReady : DOOR2_TEXT.duetGo;
    const r = DOOR2.duetLabel;
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 20, hexAlpha(SHARED.ink, 0.55));
    fillTextCentered(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, 18, SHARED.badge, 800);
    const dots = this.duet.bars;
    for (let i = 0; i < dots; i++) {
      fillCircle(ctx, 640 - (dots - 1) * 12 + i * 24, 126, 7, i < this.duet.bar ? SHARED.badge : hexAlpha(SHARED.bubble, 0.4));
    }
  }
}
