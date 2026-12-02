/** door4.js - door 4, The summit: a roped climb up the mountain (one climbs, one holds), real-life interrupts below */
import { Scene } from '../../engine/index.js';
import { MENU, SHARED, CLOTHES, PROPS } from '../gfx/palette.js';
import { hexAlpha, fillCircle, fillRoundRect, fillTextCentered } from '../gfx/shapes.js';
import { drawPeak, drawStrip, drawSnowfall, PEAK_LEDGES } from '../gfx/worlds.js';
import { PLAYERS, drawClimber, drawNameTag, drawShadow, drawRope } from '../gfx/avatars.js';
import { drawSupplies, drawFirework, drawGoldStar, drawPhone, drawPhoneNote } from '../gfx/props.js';
import { drawFigure, MIKKEL, STEFY, BROTHER } from '../gfx/figures.js';
import { drawDog } from '../gfx/animals.js';
import { drawRinging } from '../gfx/rooms.js';
import { DOOR4, font } from '../core/layout.js';
import { Bubbles, drawButton } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { rectCenter, hitRect } from '../core/pointer.js';
import { Split, Mishaps, drawBadge, halfOf } from '../core/split.js';
import { Rope, climbAt, ROPE } from '../core/rope.js';
import { Wheel } from '../core/talk.js';
import { NicknameMoment, collectNickname, textNickname } from '../core/nickname.js';
import { Duet } from '../core/duet.js';
import { drawRatingCard } from '../core/rating.js';
import { kmFor } from '../core/distance.js';
import {
  HINT_NUDGE_S, HINT_ARROW_S, FADE_S, MISHAP_DELAY_S, MISHAP_COOLDOWN_S, MISHAPS_AFTER, ASIDE_EVERY_S,
  DUET_WINDOW_S, DUET_WIDEN_S, INTERRUPT_REPEAT_S, SUBTITLE_LAG_S,
} from '../data/pacing.js';
import {
  DOOR4_TEXT, DOOR4_STEPS, DOOR4_MISHAPS, DOOR4_AMBIENT, DOOR4_SLIP, DOOR4_SLIDE,
} from '../data/script-door4.js';
import { TRACKS } from '../data/tracks.js';

const DOOR = 4;
const BYE_S = 1.6;
const HALF_RECT = { L: { x: 0, y: 0, w: 632, h: 720 }, R: { x: 648, y: 0, w: 632, h: 720 } };
const NO_INTERRUPT_GOALS = ['duet', 'rating', 'godnat', 'answer'];
const PLAYER = Object.fromEntries(PLAYERS.map(p => [p.id, p]));
const STRIP_SCALE = 0.55;
const REACHED = 3;
// Name tags sit this far above a climber's feet; Mikkel's one row higher, so the two never overlap.
const TAG_UP = 100;
const TAG_ROW_PX = 26;
const PAIR_GAP = 44;
const WORLD_H = 500;
const [L0, , , L3, L4] = PEAK_LEDGES;

/** The group on the mountain: pose, feet, facing and the name tag's anchor (Emma rides on Andri's arms). */
export function groupSpots() {
  return [
    { id: 'pumpkin', pose: 'eat', x: 58, y: L0.y, facing: 1, tagX: 58, tagY: L0.y - TAG_UP },
    { id: 'joel', pose: 'wave', x: 705, y: L3.y, facing: 1, tagX: 705, tagY: L3.y - TAG_UP },
    { id: 'andri', pose: 'hang', x: 852, y: L4.y, facing: -1, tagX: 768, tagY: L4.y - 108 },
    { id: 'emma', pose: 'carried', x: 852, y: L4.y - 72, facing: 1, tagX: 852, tagY: L4.y - 140 - TAG_ROW_PX },
  ];
}

/** Where the two climbers are drawn: route points, pulled apart (the one ahead in front) when they stand together. */
export function pairSpots(rope) {
  const a = climbAt(rope.s.L);
  const b = climbAt(rope.s.R);
  if (Math.abs(rope.s.L - rope.s.R) < PAIR_GAP && Math.abs(a.y - b.y) < 8) {
    const mid = (a.x + b.x) / 2;
    const k = rope.s.L > rope.s.R ? 1 : -1;
    return { L: { ...a, x: mid + k * PAIR_GAP / 2 }, R: { ...b, x: mid - k * PAIR_GAP / 2 } };
  }
  return { L: a, R: b };
}

/** Every name tag on the mountain: { id, x, y } (the group's, then Stefy's, then Mikkel's one row higher). */
export function tagSpots(rope) {
  const pair = pairSpots(rope);
  return [
    ...groupSpots().map(s => ({ id: s.id, x: s.tagX, y: s.tagY })),
    { id: 'stefy', x: pair.R.x, y: pair.R.y - TAG_UP },
    { id: 'mikkel', x: pair.L.x, y: pair.L.y - TAG_UP - TAG_ROW_PX },
  ];
}

export class Door4Scene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door4');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this.split = new Split();
    this.mishaps = new Mishaps(DOOR4_MISHAPS, { delay: MISHAP_DELAY_S, cooldown: MISHAP_COOLDOWN_S });
    this.rope = new Rope();
    this.wheel = new Wheel();
    this._timers = new Timers();
    this.steps = DOOR4_STEPS;
    this.interrupts = true;
  }

  enter() {
    const now = this.world.globals.clock.now;
    this._t0 = now;
    this.si = -1;
    this.step = null;
    this.phase = 'lines';
    // Side, click, the wheel and the duet were taught in door 1; door 4 teaches the rope.
    this.taught = new Set(['side', 'click', 'wheel', 'duet']);
    this.got = new Set();
    this.stats = {
      actions: [], taughtAt: {}, usedAt: {}, nothingMax: 0, mishaps: null, steps: [], repeats: 0, subtitles: [],
      fireworks: { L: 0, R: 0 },
    };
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
    this._plan = null;
    this._sub = null;
    this._slideN = 0;
    this.bubbles.clearAll();
    this.split.reset();
    this.split.taught = true;
    this.mishaps.reset();
    this.rope.reset();
    this.wheel.close();
    this._timers.clear();
    this._game.music.scene = 'door4';
    this._game.music.play('night-peaky');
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

  /** A line points at its speaker's head on the mountain (Andri on her ledge, the two of them on the rope). */
  _anchor(line) {
    if (line.speaker === 'Andri') {
      const a = groupSpots().find(g => g.id === 'andri');
      return { x: a.x, y: a.y - TAG_UP };
    }
    const e = pairSpots(this.rope)[line.speaker === 'Mikkel' ? 'L' : 'R'];
    return { x: e.x, y: e.y - TAG_UP };
  }

  _say(line) {
    if (line.kind === 'hint') {
      const h = this.split.active || 'R';
      return this.bubbles.say(line, h === 'L' ? DOOR4.hintL : DOOR4.hintR, this._anchor(line));
    }
    const half = this._halfOfLine(line);
    if (line.kind === 'ambient' || line.needed === false) {
      return this.bubbles.say({ ...line, needed: false }, half === 'L' ? DOOR4.asideL : DOOR4.asideR, this._anchor(line));
    }
    if (!this.split.route(line, half)) return 0;
    return this.bubbles.say(line, half === 'L' ? DOOR4.lineL : DOOR4.lineR, this._anchor(line));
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

  /** An Italian line on screen gets its English subtitle SUBTITLE_LAG_S later (a second too late, on purpose). */
  _subtitleUpdate(now) {
    const b = this._lineId ? this.bubbles.items.find(x => x.id === this._lineId) : null;
    const line = b && b.line.sub ? b.line : null;
    if (!line) {
      this._sub = null;
      return;
    }
    if (this._sub?.line === line) return;
    this._sub = { line, at: now + SUBTITLE_LAG_S };
    this.stats.subtitles.push({ text: line.text, sub: line.sub, shownAt: +now.toFixed(3), subAt: +(now + SUBTITLE_LAG_S).toFixed(3) });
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
    if (goal.type === 'climb' && this.rope.ledge >= goal.to) return this._advance();
    if (goal.type === 'nickname') {
      this.nick = new NicknameMoment(goal.nickname);
      this.nick.open(this.wheel, DOOR4.wheelR, now);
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

  // ---------- the duet: the star goes up, on the music's beat ----------

  _startDuet() {
    const track = TRACKS['night-peaky'];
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
        this._game.music.sfx('starOn');
        this._flash.push({ half: this.duet.halfOf(r.k), at: this._clockNow() });
      }
    }
    const ev = this.duet.update(t);
    if (!ev || ev === 'repeat') return;
    this._act('duet-bar');
    if (ev === 'assist' || ev === 'assist-done') this._say({ ...this.step.assist, needed: false });
    if (ev === 'done' || ev === 'assist-done') {
      this.got.add('star');
      this.got.add('fireworks');
      this._game.music.sfx('firework');
      const now = this._clockNow();
      this._timers.at(now + 1.3, () => this._game.music.sfx('firework'));
      this._advance();
    }
  }

  // ---------- the climb ----------

  /** The climber who should move now and where it rests next; kept until it gets there (or the rope says no). */
  _planClimb() {
    const r = this.rope;
    const p = this._plan;
    const other = p ? r.s[p.half === 'L' ? 'R' : 'L'] : 0;
    if (p && r.s[p.half] < p.goal - REACHED && p.goal <= other + ROPE + 1e-6) return p;
    const half = r.s.L <= r.s.R ? 'L' : 'R';
    this._plan = { half, goal: r.nextRest(half) };
    return this._plan;
  }

  _climbUpdate(dt, now, pointer) {
    if (this.phase !== 'goal' || this.step.goal.type !== 'climb') return;
    // Only the pointer over the mountain steers; the strips below are real life.
    const steer = pointer.y >= 0 && pointer.y < WORLD_H ? this.split.active : null;
    const out = this.rope.update(dt, now, steer, pointer.x, DOOR4);
    this._planClimb();
    if (this.rope.ledge >= 1) this.got.add('rope-a');
    if (this.rope.ledge >= 3) this.got.add('rope-b');
    if (out.milestone) this._act('climb');
    if (out.slip) {
      this.got.add('held');
      this._game.music.sfx('slip');
      for (const l of DOOR4_SLIP) this._say({ ...l, needed: false });
    }
    if (out.slide.length) {
      this._game.music.sfx('slide');
      if (this._slideN++ % 2 === 0) this._say({ ...DOOR4_SLIDE, needed: false });
    }
    if (this.rope.ledge >= this.step.goal.to) this._advance();
  }

  // ---------- what the player should do now ----------

  /**
   * The current target: `{ kind: 'click' | 'hover' | 'climb' | 'duet', rect, ... }`, or null. An open interrupt comes
   * first (except in the duet, the call and the ending); the climb target is where the planned climber rests next.
   */
  target() {
    const ctx = this.world.globals.renderer.ctx;
    if (this._done || !this.step) return null;
    const goal = this.step.goal;
    if (this.mishaps.open && !NO_INTERRUPT_GOALS.includes(goal.type)) {
      return { kind: 'click', rect: DOOR4.items[this.mishaps.open.item].rect };
    }
    for (const h of this.split.badges) return { kind: 'hover', rect: this._badgeRect(h) };
    if (this._lineId) {
      const b = this.bubbles.items.find(x => x.id === this._lineId);
      if (b) return { kind: 'click', rect: this.bubbles.rectOf(b, ctx) };
    }
    if (this.phase !== 'goal') return null;
    switch (goal.type) {
      case 'answer': return { kind: 'click', rect: DOOR4.answer };
      case 'climb': {
        const p = this._planClimb();
        const x = Rope.xFor(p.half, p.goal, DOOR4);
        const cr = DOOR4.climbRect;
        return { kind: 'climb', half: p.half, x, goal: p.goal, rect: { x: x - cr.w / 2, y: cr.y, w: cr.w, h: cr.h } };
      }
      case 'nickname': {
        const i = this.wheel.options ? this.wheel.options.findIndex(o => o.right) : -1;
        return i >= 0 ? { kind: 'click', rect: this.wheel.slots[i] } : null;
      }
      case 'duet': {
        const c = this.duet ? this.duet.current(this.musicTime()) : null;
        const half = c && c.k >= 0 ? this.duet.halfOf(c.k) : 'L';
        const at = half === 'L' ? DOOR4.duetL : DOOR4.duetR;
        return { kind: 'duet', rect: { x: at.x - 50, y: at.y - 50, w: 100, h: 100 }, half };
      }
      case 'rating': return { kind: 'click', rect: DOOR4.rating };
      case 'godnat': return { kind: 'click', rect: DOOR4.godnat };
      default: return null;
    }
  }

  _badgeRect(h) {
    const b = h === 'L' ? DOOR4.badgeL : DOOR4.badgeR;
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
      this._lineId = this.bubbles.say(line, this._halfOfLine(line) === 'L' ? DOOR4.lineL : DOOR4.lineR, this._anchor(line));
      this._act('badge');
    }
    this._subtitleUpdate(now);
    this._climbUpdate(dt, now, pointer);
    this._mishapUpdate(dt, now);
    this._asideUpdate(now);
    if (this.hints.takeNudge()) this._say(this.mishaps.open ? this.mishaps.open.hint : this.step.hint);

    const tgt = this.target();
    this._nothing = tgt ? 0 : this._nothing + dt;
    this.stats.nothingMax = Math.max(this.stats.nothingMax, this._nothing);
    if (tgt && tgt.kind === 'click') pointer.over(tgt.rect);
    pointer.over(DOOR4.ask);

    const goal = this.step.goal;
    if (this.phase === 'goal' && goal.type === 'duet' && this.duet) {
      this._duetUpdate(pointer);
      return;
    }
    if (!pointer.pressed) return;

    if (pointer.clicked(DOOR4.ask)) {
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
      const fixed = hitRect(DOOR4.items[open.item].rect, pointer.dragStart) ? this.mishaps.fix(open.item, now) : null;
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

  _goalClick(pointer, now) {
    const goal = this.step.goal;
    if (goal.type === 'answer' && pointer.clicked(DOOR4.answer)) {
      this._game.music.sfx('click');
      this._ring?.stop();
      this._ring = null;
      this._act('answer');
      return this._advance();
    }
    if (goal.type === 'rating' && pointer.clicked(DOOR4.rating)) {
      this._game.music.sfx('click');
      this._act('rating');
      return this._advance();
    }
    if (goal.type === 'godnat' && pointer.clicked(DOOR4.godnat)) {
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
      this._queue(r.lines, () => this._advance());
      return;
    }
    const rest = this.wheel.options;
    this.wheel.close();
    this._queue(r.lines, () => this.wheel.open(rest, DOOR4.wheelR, this._clockNow()));
  }

  _mishapUpdate(dt, now) {
    if (!this.interrupts || NO_INTERRUPT_GOALS.includes(this.step.goal.type)) return;
    const started = this.mishaps.update(dt, now, this.split.active, need => this.got.has(need));
    if (started) {
      this._alertAt = now;
      if (started.id === 'dog') this._game.music.sfx('bark');
      else if (started.id === 'radiator') this._game.music.sfx('blackout');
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
    this._say(DOOR4_AMBIENT[this._aside++ % DOOR4_AMBIENT.length]);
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
    drawPeak(ctx, 0, 0, 1280, 500, { t, star: this.got.has('star') });
    drawSnowfall(ctx, 260, 0, 1020, 500, t, 30);
    drawStrip(ctx, 'dkCold', 0, 500, 632, 220, { heat: !open('radiator') });
    drawStrip(ctx, 'itTV', 648, 500, 632, 220, { tv: true });
    this._drawStripExtras(ctx, t, open);
    this._drawWorld(ctx, t);
    if (this.split.taught && this.split.active && !this._done && goal.type !== 'duet') {
      const r = HALF_RECT[this.split.active === 'L' ? 'R' : 'L'];
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.12);
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    if (this.si === 0) {
      const note = DOOR4_TEXT.phone(textNickname(this._game.progress, DOOR));
      drawPhoneNote(ctx, DOOR4.phoneNote.x, DOOR4.phoneNote.y, note, t / 0.4);
    }
    fillRoundRect(ctx, DOOR4.km.x - 52, DOOR4.km.y - 16, 104, 32, 16, hexAlpha(SHARED.ink, 0.75));
    fillTextCentered(ctx, DOOR4_TEXT.km(kmFor(DOOR)), DOOR4.km.x, DOOR4.km.y + 1, 18, SHARED.badge, 800);
    if (goal.type === 'answer') {
      drawRinging(ctx, DOOR4.ring, t);
      drawButton(ctx, DOOR4.answer, DOOR4_TEXT.answer, { hover: pointer.over(DOOR4.answer), color: MENU.answer });
    }
    if (goal.type === 'duet' && this.phase === 'goal' && this.duet) this._drawDuet(ctx, now);
    for (const h of this.split.badges) drawBadge(ctx, h === 'L' ? DOOR4.badgeL : DOOR4.badgeR, t, DOOR4_TEXT.badge);
    if (goal.type === 'rating' && this.phase === 'goal') {
      drawRatingCard(ctx, DOOR4.rating, { title: DOOR4_TEXT.ratingTitle, score: goal.score, verdict: goal.verdict },
        Math.min(1, (now - this._ratingAt) / 0.25));
    }
    if (goal.type === 'godnat' && this.phase === 'goal' && !this._done) {
      drawButton(ctx, DOOR4.godnat, DOOR4_TEXT.godnat, { hover: pointer.over(DOOR4.godnat), color: SHARED.badge,
        textColor: CLOTHES.mikkelSweater });
    }
    if (this._done) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = font(28, 800);
      const text = DOOR4_TEXT.godnatText(textNickname(this._game.progress, DOOR));
      ctx.fillStyle = hexAlpha(SHARED.ink, 0.6);
      ctx.fillText(text, DOOR4.godnatText.x + 2, DOOR4.godnatText.y + 3);
      ctx.fillStyle = MENU.titleText;
      ctx.fillText(text, DOOR4.godnatText.x, DOOR4.godnatText.y);
      ctx.restore();
    } else {
      drawAskButton(ctx, DOOR4.ask, DOOR4_TEXT.ask, pointer.over(DOOR4.ask));
    }
    this.bubbles.draw(ctx, t);
    this._drawSubtitle(ctx, now);
    this.wheel.draw(ctx, pointer, now);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  _drawSubtitle(ctx, now) {
    if (!this._sub || now < this._sub.at) return;
    const r = DOOR4.subtitle;
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 10, hexAlpha(SHARED.ink, 0.72));
    fillTextCentered(ctx, this._sub.line.sub, r.x + r.w / 2, r.y + r.h / 2 + 1, r.size, SHARED.badge, 700);
  }

  _drawStripExtras(ctx, t, open) {
    const nick = textNickname(this._game.progress, DOOR);
    const party = this.got.has('fireworks');
    if (party) {
      DOOR4.fireworks.forEach((f, i) => {
        drawFirework(ctx, f.x, f.y, { t: (t * 0.7 + i * 0.29) % 1, color: PROPS.fireworks[i % PROPS.fireworks.length] });
        this.stats.fireworks[f.x < 640 ? 'L' : 'R']++;
      });
    }
    drawPhone(ctx, DOOR4.phone.x, DOOR4.phone.y, { text: DOOR4_TEXT.phone(nick), scale: 0.8 });
    const d = DOOR4.dogAt;
    drawDog(ctx, d.x, d.y, { pose: open('dog') ? 'stand' : 'sleep', facing: 1, t, scale: 0.55 });
    const m = DOOR4.mikkel;
    const cold = open('radiator');
    drawFigure(ctx, MIKKEL, m.x, m.y, { scale: STRIP_SCALE, facing: -1, t,
      pose: party ? 'cheer' : cold ? 'cross' : 'stand', expression: party ? 'happy' : cold ? 'shock' : 'smile' });
    if (open('brother')) {
      const b = DOOR4.brother;
      drawFigure(ctx, BROTHER, b.x, b.y, { scale: STRIP_SCALE, facing: -1, pose: 'point', expression: 'smirk', t });
    }
    const s = DOOR4.stefy;
    drawFigure(ctx, STEFY, s.x, s.y, { scale: STRIP_SCALE, facing: 1, t,
      pose: party ? 'cheer' : open('brother') ? 'cross' : 'stand', expression: party ? 'happy' : open('brother') ? 'mean' : 'smirk' });
  }

  _drawWorld(ctx, t) {
    const scale = DOOR4.scale;
    const group = groupSpots();
    drawSupplies(ctx, 105, L0.y, { scale: 0.8 });
    for (const s of group) {
      if (s.pose !== 'carried') drawShadow(ctx, s.x, s.y, 22);
      drawClimber(ctx, PLAYER[s.id], s.x, s.y, { pose: s.pose, facing: s.facing, t, scale });
    }
    const pair = pairSpots(this.rope);
    const moving = this.phase === 'goal' && this.step?.goal.type === 'climb' ? this.split.active : null;
    const summit = this.got.has('star');
    drawRope(ctx, pair.L.x, pair.L.y - 30, pair.R.x, pair.R.y - 30, 18);
    for (const [h, id] of [['L', 'mikkel'], ['R', 'stefy']]) {
      const e = pair[h];
      const pose = summit ? 'wave' : e.wall ? 'climb' : moving === h ? 'walk' : 'stand';
      drawShadow(ctx, e.x, e.y, 22);
      drawClimber(ctx, PLAYER[id], e.x, e.y, { pose, facing: e.facing, t, scale });
    }
    for (const s of tagSpots(this.rope)) drawNameTag(ctx, s.x, s.y, PLAYER[s.id].name, s.id);
    if (!summit && this.step?.goal.type === 'duet') {
      const done = this.duet ? this.duet.bar / this.duet.bars : 0;
      drawGoldStar(ctx, 1110, 220 - done * 150, 12);
    }
  }

  _drawDuet(ctx, now) {
    const t = this.musicTime();
    const c = this.duet.current(t);
    for (const half of ['L', 'R']) {
      const at = half === 'L' ? DOOR4.duetL : DOOR4.duetR;
      const on = !c.counting && this.duet.halfOf(c.k) === half;
      const beatK = c.counting ? 0 : 1 - Math.min(1, Math.abs(c.beat - c.k) * 2);
      fillCircle(ctx, at.x, at.y, 46, hexAlpha(SHARED.bubble, on ? 0.35 + 0.5 * beatK : 0.18));
      const flash = this._flash.filter(f => f.half === half && now - f.at < 0.25).length;
      drawGoldStar(ctx, at.x, at.y, flash ? 24 : 20, { glow: false });
    }
    this._flash = this._flash.filter(f => now - f.at < 0.25);
    const label = c.counting ? DOOR4_TEXT.duetReady : DOOR4_TEXT.duetGo;
    const r = DOOR4.duetLabel;
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 20, hexAlpha(SHARED.ink, 0.55));
    fillTextCentered(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, 18, SHARED.badge, 800);
    const dots = this.duet.bars;
    for (let i = 0; i < dots; i++) {
      fillCircle(ctx, 640 - (dots - 1) * 12 + i * 24, r.y + r.h + 16, 7, i < this.duet.bar ? SHARED.badge : hexAlpha(SHARED.bubble, 0.4));
    }
  }
}
