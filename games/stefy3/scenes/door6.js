/** door6.js - door 6, Christmas Eve: he rings at her dad's door, the divider slides away, one room, dinner, the almond */
import { Scene } from '../../engine/index.js';
import { SHARED, PROPS } from '../gfx/palette.js';
import { hexAlpha, fillCircle, fillRoundRect, fillTextCentered, roundRect } from '../gfx/shapes.js';
import { MIKKEL_COAT, STEFY, DAD, BROTHER, NONNA, drawFigure } from '../gfx/figures.js';
import { drawStreetIT, drawDiningIT, drawMergedRoom, drawMergedTable, drawDivider, drawDuckie } from '../gfx/rooms.js';
import {
  drawFrontDoor, drawStreetLamp, drawRisalamande, drawPlate, drawAlmond, drawSunflower, drawChristmasTree, drawPhone, drawPhoneNote,
  drawTray, drawAngel, drawCandle, drawPresent, drawGoldStar,
} from '../gfx/props.js';
import { drawSnowfall } from '../gfx/worlds.js';
import { drawDog } from '../gfx/animals.js';
import { easeInOut } from '../gfx/tween.js';
import { DOOR6 } from '../core/layout.js';
import { Bubbles, headAnchor } from '../core/bubbles.js';
import { Hints, drawHintArrow, drawAskButton } from '../core/hints.js';
import { Timers } from '../core/clock.js';
import { hitRect, rectCenter } from '../core/pointer.js';
import { Split, Mishaps, drawBadge, halfOf } from '../core/split.js';
import { Actor } from '../core/actor.js';
import { Wheel } from '../core/talk.js';
import { Duet } from '../core/duet.js';
import { NicknameMoment, collectNickname, textNickname } from '../core/nickname.js';
import { kmFor } from '../core/distance.js';
import { TRACKS } from '../data/tracks.js';
import {
  HINT_NUDGE_S, HINT_ARROW_S, FADE_S, MISHAP_DELAY_S, MISHAP_COOLDOWN_S, MISHAPS_AFTER, ASIDE_EVERY_S, DUET_WINDOW_S,
  DUET_WIDEN_S,
} from '../data/pacing.js';
import {
  DOOR6_TEXT, DOOR6_STEPS, DOOR6_NO_ALMOND, DOOR6_MISHAPS, DOOR6_AMBIENT, DOOR6_IDLE_CLICKS,
} from '../data/script-door6.js';

const DOOR = 6;
const BYE_S = 1.6;
const HALF_RECT = { L: { x: 0, y: 0, w: 632, h: 720 }, R: { x: 648, y: 0, w: 632, h: 720 } };
const MG = DOOR6.merged;
const ITEMS = MG.items;
// Who stands where: a speaker's half before the merge, and the needed-line box after it.
const SPEAKER_HALF = { Mikkel: 'L', 'Nonna Rosa': 'L', Stefy: 'R', Dad: 'R', Brother: 'R' };

export class Door6Scene extends Scene {
  /** @param {{ music: import('../core/music.js').Music, progress: import('../core/progress.js').Progress }} game */
  constructor(game) {
    super('door6');
    this._game = game;
    this.bubbles = new Bubbles({ onShow: () => game.music.sfx('pop') });
    this.hints = new Hints({ nudgeAt: HINT_NUDGE_S, arrowAt: HINT_ARROW_S });
    this.split = new Split();
    this.mishaps = new Mishaps(DOOR6_MISHAPS, { delay: MISHAP_DELAY_S, cooldown: MISHAP_COOLDOWN_S });
    this.wheel = new Wheel();
    this.mikkel = new Actor(MIKKEL_COAT, DOOR6.mikkel.x, DOOR6.mikkel.y, { minX: 200, maxX: 420 });
    this.stefy = new Actor(STEFY, DOOR6.stefy.x, DOOR6.stefy.y, { minX: 500, maxX: 1200 });
    this.dad = new Actor(DAD, DOOR6.dad.x, DOOR6.dad.y, { minX: 800, maxX: 1200 });
    this.brother = new Actor(BROTHER, DOOR6.brother.x, DOOR6.brother.y, { minX: 900, maxX: 1200 });
    this._timers = new Timers();
    this.steps = DOOR6_STEPS;
  }

  enter() {
    const g = this.world.globals;
    const now = g.clock.now;
    this._t0 = now;
    this.si = -1;
    this.step = null;
    this.phase = 'lines';
    this.taught = new Set(['side', 'click', 'camera', 'wheel', 'duet', 'hide', 'cover']);
    this.got = new Set();
    this.stats = {
      actions: [], nothingMax: 0, mishaps: null, steps: [], merges: 0, mergeAt: null, almondTries: [], bars: [],
    };
    this._nothing = 0;
    this._lines = [];
    this._lineId = 0;
    this._then = null;
    this._advanceWhenFixed = false;
    this._asideAt = now;
    this._aside = 0;
    this._done = false;
    this.nick = null;
    this.merged = false;
    this.mergeAt = null;
    this.ringing = false;
    this.inHands = true;
    this.served = new Set();
    this.searched = new Set();
    this.almond = false;
    this.sunflower = false;
    this.duet = null;
    this._duetMode = null;
    this._flash = [];
    this.recalled = 0;
    this.bubbles.clearAll();
    this.split.reset();
    this.split.taught = true;
    this.mishaps.reset();
    this.wheel.close();
    this.mikkel.reset(DOOR6.mikkel.x, 1);
    this.mikkel.pose = 'hold';
    this.mikkel.expression = 'happy';
    this.stefy.reset(DOOR6.stefy.x, -1);
    this.dad.reset(DOOR6.dad.x, -1);
    this.stefy.y = DOOR6.stefy.y;
    this.dad.y = DOOR6.dad.y;
    this.brother.reset(DOOR6.brother.x, -1);
    this.brother.pose = 'cross';
    this.brother.expression = 'smirk';
    this._timers.clear();
    this._game.music.scene = 'door6';
    this._game.music.play('door6');
    this._nextStep();
  }

  exit() {
    this.bubbles.clearAll();
    this._timers.clear();
    this.wheel.close();
  }

  /** The km the badge shows: 0 (it leaves with the divider). */
  km() {
    return kmFor(DOOR);
  }

  // ---------- lines ----------

  _halfOfLine(line) {
    return line.at || SPEAKER_HALF[line.speaker] || 'L';
  }

  _actorOf(speaker) {
    return { Mikkel: this.mikkel, Stefy: this.stefy, Dad: this.dad, Brother: this.brother }[speaker] || null;
  }

  _anchor(line) {
    if (line.speaker === 'Nonna Rosa') {
      const at = this.merged ? MG.nonna : DOOR6.nonna;
      return headAnchor(NONNA, at);
    }
    const a = this._actorOf(line.speaker) || this.mikkel;
    return headAnchor(a.spec, { x: a.x, y: a.y });
  }

  _boxes() {
    return this.merged ? MG : DOOR6;
  }

  /** The needed-line box: his (and Nonna's), hers, or her family's. */
  _lineBox(line) {
    const b = this._boxes();
    if (line.speaker === 'Dad' || line.speaker === 'Brother') return b.family;
    return SPEAKER_HALF[line.speaker] === 'R' ? b.lineR : b.lineL;
  }

  /** Shows a line: asides and hints at once; before the merge a needed line waits in an inactive half. */
  _say(line) {
    const b = this._boxes();
    if (line.kind === 'hint') {
      const h = this.split.active || 'R';
      return this.bubbles.say(line, h === 'L' ? b.hintL : b.hintR, null);
    }
    const half = SPEAKER_HALF[line.speaker] || 'L';
    if (line.kind === 'ambient' || line.needed === false) {
      return this.bubbles.say({ ...line, needed: false }, half === 'L' ? b.asideL : b.asideR, this._anchor(line));
    }
    if (!this.merged && !this.split.route(line, this._halfOfLine(line))) return 0;
    return this.bubbles.say(line, this._lineBox(line), this._anchor(line));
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
    if (s.id === 'sunflower') this.sunflower = true;
    if (s.intro) this._say({ ...s.intro, needed: false });
    this._queue(s.lines, () => this._openGoal());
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
    if (goal.type === 'end') return this._finish(now);
    if (goal.type === 'wheel') this.wheel.open(goal.options, MG.wheel, now);
    if (goal.type === 'nickname') {
      this.nick = new NicknameMoment(goal.nickname);
      this.nick.open(this.wheel, MG.wheel, now);
    }
    if (goal.type === 'duet') this._startDuet();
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

  /** The door is done: on to the ending (no rating in door 6; the ending closes on "Godnat, smukkeste"). */
  _finish(now) {
    this._act('end');
    this._game.progress.complete(DOOR);
    this._done = true;
    this.bubbles.items = this.bubbles.items.filter(b => !b.needed);
    this.stefy.expression = 'happy';
    this.mikkel.expression = 'happy';
    this._timers.at(now + BYE_S, () => this.manager.transitionTo('ending', { from: DOOR }, FADE_S));
  }

  // ---------- the merge: the divider slides away, once ----------

  _startMerge(now) {
    this.phase = 'merging';
    this.mergeAt = now;
    this.ringing = false;
    this.stats.merges++;
    this.stats.mergeAt = +now.toFixed(3);
    this._game.music.sfx('divide');
    this._timers.at(now + DOOR6.mergeS, () => this._endMerge());
  }

  _endMerge() {
    this.merged = true;
    // Lines that waited under a badge come out now: there is no other half any more.
    const waiting = this.split.badges.map(h => this.split.waiting[h]);
    this.split.waiting = { L: null, R: null };
    this.bubbles.clearAll();
    this.mikkel.reset(MG.mikkel.x, 1);
    this.mikkel.pose = 'hold';
    this.mikkel.expression = 'happy';
    this.stefy.reset(MG.stefy.x, -1);
    this.stefy.y = MG.stefy.y;
    this.stefy.expression = 'shock';
    this.dad.reset(MG.dad.x, -1);
    this.dad.y = MG.dad.y;
    this.brother.reset(MG.brother.x, -1);
    this.brother.pose = 'cross';
    this.brother.expression = 'smirk';
    if (MISHAPS_AFTER[DOOR] === 'merge') this.mishaps.allowed = true;
    for (const l of waiting) this._say({ ...l, needed: false });
    this._advance();
  }

  // ---------- the duet (on the music's beat when audio runs, else on the game clock) ----------

  _startDuet() {
    const track = TRACKS.door6;
    this.duet = new Duet({ bpm: track.bpm, bars: this.step.goal.bars, window: DUET_WINDOW_S, widen: DUET_WIDEN_S });
    const bc = this._game.audio.beatClock();
    if (bc) {
      this._duetMode = { audio: true, anchor: Math.ceil(bc.beat / 4) * 4 + 4, latency: this._game.music.latency() };
    } else {
      this._duetMode = { audio: false, t0: this._clockNow() };
    }
    this.duet.start(0);
    this.stefy.pose = 'hold';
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
    if (pointer.pressed) {
      const r = this.duet.click(t, halfOf(pointer.x));
      if (r.hit) {
        this._game.music.sfx('serve');
        this._flash.push({ half: this.duet.halfOf(r.k), at: this._clockNow() });
      }
    }
    const ev = this.duet.update(t);
    if (!ev || ev === 'repeat') return;
    this._act('duet-bar');
    this.recalled = this.duet.bar;
    this.stats.bars.push(ev);
    if (ev === 'assist' || ev === 'assist-done') this._say({ ...this.step.assist, needed: false });
    if (ev === 'done' || ev === 'assist-done') {
      this.stefy.pose = 'stand';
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
    if (this._done || !this.step || this.phase === 'merging') return null;
    if (this.mishaps.open) return { kind: 'click', rect: this._mishapRect(this.mishaps.open) };
    for (const h of this.split.badges) return { kind: 'hover', rect: this._badgeRect(h) };
    if (this._lineId) {
      const b = this.bubbles.items.find(x => x.id === this._lineId);
      if (b) return { kind: 'click', rect: this.bubbles.rectOf(b, ctx) };
    }
    if (this.phase !== 'goal') return null;
    const goal = this.step.goal;
    switch (goal.type) {
      case 'bell': return { kind: 'click', rect: DOOR6.bell };
      case 'open': return { kind: 'click', rect: DOOR6.door };
      case 'wheel': return this.wheel.slots[0] ? { kind: 'click', rect: this.wheel.slots[0] } : null;
      case 'nickname': {
        const i = this.wheel.options ? this.wheel.options.findIndex(o => o.right) : -1;
        return i >= 0 ? { kind: 'click', rect: this.wheel.slots[i] } : null;
      }
      case 'use': return { kind: 'click', rect: MG.hands.rect };
      case 'serve': {
        const id = goal.bowls.find(b => !this.served.has(b));
        return id ? { kind: 'click', rect: ITEMS[id].rect } : null;
      }
      case 'almond': return { kind: 'click', rect: ITEMS[goal.bowl].rect };
      case 'duet': {
        const c = this.duet ? this.duet.current(this.musicTime()) : null;
        const half = c && c.k >= 0 ? this.duet.halfOf(c.k) : 'L';
        const at = half === 'L' ? MG.duetL : MG.duetR;
        return { kind: 'duet', rect: { x: at.x - 50, y: at.y - 50, w: 100, h: 100 }, half };
      }
      default: return null;
    }
  }

  _mishapRect(m) {
    return ITEMS[m.item].rect;
  }

  _badgeRect(h) {
    const b = h === 'L' ? DOOR6.badgeL : DOOR6.badgeR;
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
    for (const a of [this.mikkel, this.stefy, this.dad, this.brother]) a.update(dt, now);
    if (this._done || !this.step) return;
    this.hints.update(dt);

    for (const line of this.split.update(pointer)) {
      this._lineId = this.bubbles.say(line, this._lineBox(line), this._anchor(line));
      this._act('badge');
    }
    this._mishapUpdate(dt, now);
    this._asideUpdate(now);
    if (this.hints.takeNudge()) this._say(this.mishaps.open ? this.mishaps.open.hint : this.step.hint);

    const tgt = this.target();
    this._nothing = tgt || this.phase === 'merging' ? 0 : this._nothing + dt;
    this.stats.nothingMax = Math.max(this.stats.nothingMax, this._nothing);
    if (tgt && tgt.kind === 'click') pointer.over(tgt.rect);
    pointer.over(DOOR6.ask);
    if (this.phase === 'goal' && this.step.goal.type === 'duet' && this.duet && !this.mishaps.open) {
      if (pointer.pressed && pointer.clicked(DOOR6.ask)) {
        this._game.music.sfx('click');
        this._say(this.step.hint);
        return;
      }
      this._duetUpdate(pointer);
      return;
    }
    if (!pointer.pressed) return;

    if (pointer.clicked(DOOR6.ask)) {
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
      this._game.music.sfx('click');
      if (m.half === 'L') this.mikkel.expression = 'happy';
      this.bubbles.clearHints();
      this._act('mishap');
      this._say({ ...m.fixed, needed: false });
      if (this._advanceWhenFixed) this._advance();
      return;
    }
    if (this.phase !== 'goal') return;
    this._goalClick(pointer, now);
  }

  /** The thing under a point in the merged room (only what is on screen now). */
  _itemAt(p) {
    if (!p || !this.merged) return null;
    const ids = ['bowlM', 'bowlS', 'bowlD', 'bowlB', 'dog', 'tree'];
    if (!this.inHands) ids.push('risalamande');
    return ids.find(id => ITEMS[id] && hitRect(ITEMS[id].rect, p)) || null;
  }

  _goalClick(pointer, now) {
    const goal = this.step.goal;
    const p = pointer.dragStart;
    if (goal.type === 'bell' && pointer.clicked(DOOR6.bell)) {
      this._game.music.sfx('doorbell');
      this.ringing = true;
      this.stefy.expression = 'shock';
      this._act('bell');
      return this._advance();
    }
    if (goal.type === 'open' && pointer.clicked(DOOR6.door)) {
      this._act('open');
      return this._startMerge(now);
    }
    if (goal.type === 'use' && pointer.clicked(MG.hands.rect)) {
      this._game.music.sfx('click');
      this.inHands = false;
      this.mikkel.pose = 'stand';
      this._act('use');
      return this._advance();
    }
    const item = this._itemAt(p);
    if (goal.type === 'serve' && item && goal.bowls.includes(item) && !this.served.has(item)) {
      this._game.music.sfx('serve');
      this.served.add(item);
      this._act('serve');
      if (goal.bowls.every(id => this.served.has(id))) this._advance();
      return null;
    }
    if (goal.type === 'almond' && item && item.startsWith('bowl')) {
      this.stats.almondTries.push(item);
      if (item === goal.bowl) {
        this._game.music.sfx('almond');
        this.almond = true;
        this.stefy.pose = 'cheer';
        this.stefy.expression = 'happy';
        this._act('almond');
        return this._advance();
      }
      if (!this.searched.has(item)) {
        this.searched.add(item);
        this._say({ ...DOOR6_NO_ALMOND[item], needed: false });
      }
      return null;
    }
    const idle = item && DOOR6_IDLE_CLICKS[item];
    if (idle) this._say({ ...idle, needed: false });
    return null;
  }

  _wheelPick(i) {
    const goal = this.step.goal;
    this._game.music.sfx('click');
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
      this.brother.expression = 'happy';
      this._queue(r.lines, () => this._advance());
      return;
    }
    const rest = this.wheel.options;
    this.wheel.close();
    this._queue(r.lines, () => this.wheel.open(rest, MG.wheel, this._clockNow()));
  }

  _mishapUpdate(dt, now) {
    // No mishap before the merge, during the duet, the almond or the end.
    if (!this.merged || ['duet', 'almond', 'end'].includes(this.step.goal.type)) return;
    const started = this.mishaps.update(dt, now, this.split.active, need => this.got.has(need));
    if (!started) return;
    this._game.music.sfx('flop');
    if (started.half === 'L') this.mikkel.expression = 'shock';
    this._say({ ...started.alert, needed: false });
    this.stats.mishaps = this.mishaps.log;
  }

  _asideUpdate(now) {
    const busy = ['duet', 'end', 'talk', 'open', 'bell'].includes(this.step.goal.type);
    if (!this.merged || this.split.active !== 'L' || busy || now - this._asideAt < ASIDE_EVERY_S) return;
    this._asideAt = now;
    this._say(DOOR6_AMBIENT[this._aside++ % DOOR6_AMBIENT.length]);
  }

  // ---------- render ----------

  render() {
    const g = this.world.globals;
    const ctx = g.renderer.ctx;
    const now = g.clock.now;
    const t = now - this._t0;
    const pointer = g.pointer;
    const goal = this.step?.goal || { type: 'done' };
    const k = this.mergeAt === null ? 0 : easeInOut(Math.min(1, (now - this.mergeAt) / DOOR6.mergeS));
    if (k < 1) {
      this._drawStreet(ctx, now, t);
      this._drawDining(ctx, now, t);
      if (this.split.active && !this._done && k === 0) {
        const r = HALF_RECT[this.split.active === 'L' ? 'R' : 'L'];
        ctx.fillStyle = hexAlpha(SHARED.ink, 0.12);
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
    }
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha = k;
      this._drawMerged(ctx, now, t);
      ctx.restore();
    }
    // The divider (and its km badge) slides down and away, once.
    if (k < 1) {
      ctx.save();
      ctx.translate(0, k * 740);
      drawDivider(ctx, this.km());
      ctx.restore();
    }
    for (const h of this.split.badges) drawBadge(ctx, h === 'L' ? DOOR6.badgeL : DOOR6.badgeR, t, DOOR6_TEXT.badge);
    if (goal.type === 'duet' && this.phase === 'goal' && this.duet) this._drawDuet(ctx, now);
    if (!this._done) drawAskButton(ctx, DOOR6.ask, DOOR6_TEXT.ask, pointer.over(DOOR6.ask));
    this.bubbles.draw(ctx, t);
    this.wheel.draw(ctx, pointer, now);
    const tgt = this.target();
    if (this.hints.arrowOn && tgt) {
      const c = rectCenter(tgt.rect);
      drawHintArrow(ctx, { x: c.x, y: tgt.rect.y - 2 }, t);
    }
  }

  _drawStreet(ctx, now, t) {
    ctx.save();
    roundRect(ctx, 0, 0, 632, 720, 0);
    ctx.clip();
    drawStreetIT(ctx, 0, 632, { t });
    drawStreetLamp(ctx, DOOR6.lamp.x, DOOR6.lamp.y, { scale: 0.85 });
    drawFrontDoor(ctx, DOOR6.doorDK.x, DOOR6.doorDK.y, { style: 'it', scale: 0.9, ringing: this.ringing });
    drawFigure(ctx, NONNA, DOOR6.nonna.x, DOOR6.nonna.y, { expression: 'knowing', facing: 1 });
    const m = this.mergeAt === null ? this.mikkel : { x: DOOR6.mikkel.x, y: DOOR6.mikkel.y };
    if (this.mergeAt === null) this.mikkel.draw(ctx, now);
    else drawFigure(ctx, MIKKEL_COAT, m.x, m.y, { pose: 'hold', expression: 'happy' });
    drawRisalamande(ctx, m.x + 4, m.y - 104, { scale: 0.8, jug: false });
    drawSnowfall(ctx, 0, 0, 632, 600, t, 30);
    ctx.restore();
  }

  _drawDining(ctx, now, t) {
    drawDiningIT(ctx, 648, 632);
    ctx.save();
    roundRect(ctx, 648, 0, 632, 720, 0);
    ctx.clip();
    drawChristmasTree(ctx, DOOR6.tree.x, DOOR6.tree.y);
    drawPlate(ctx, 950, 500, { food: true });
    drawPlate(ctx, 1060, 500, { food: true });
    drawFrontDoor(ctx, DOOR6.doorIT.x, DOOR6.doorIT.y, { style: 'it', scale: 0.95, ringing: this.ringing });
    const ph = DOOR6.phone;
    const note = DOOR6_TEXT.phone(textNickname(this._game.progress, DOOR));
    drawPhone(ctx, ph.x, ph.y, { text: note, scale: 0.6 });
    if (this.si === 0) drawPhoneNote(ctx, DOOR6.phoneNote.x, DOOR6.phoneNote.y, note, t / 0.4);
    for (const a of [this.dad, this.brother, this.stefy]) {
      if (this.mergeAt === null) a.draw(ctx, now);
      else drawFigure(ctx, a.spec, DOOR6[a.spec.name].x, DOOR6[a.spec.name].y, { facing: -1, expression: 'shock' });
    }
    ctx.restore();
  }

  _drawMerged(ctx, now, t) {
    const n = this.recalled;
    drawMergedRoom(ctx, { t });
    // Nonna Rosa looks in at the window once she has spoken (her knowing look).
    if (this.si >= this.steps.findIndex(s => s.id === 'nonna')) {
      const w = MG.window;
      ctx.save();
      roundRect(ctx, w.x, w.y, w.w, w.h, 0);
      ctx.clip();
      drawFigure(ctx, NONNA, MG.nonna.x, MG.nonna.y, { expression: 'knowing', facing: -1 });
      ctx.restore();
    }
    drawChristmasTree(ctx, MG.tree.x, MG.tree.y, { h: 250, star: false });
    if (n >= 4) {
      const top = MG.tree.y - 26 - 3 * 250 * 0.2 - 250 * 0.34 - 6;
      drawGoldStar(ctx, MG.tree.x, top, 16);
    }
    const rc = MG.recall;
    if (n >= 5) for (const p of rc.presents) drawPresent(ctx, p.x, p.y, { color: PROPS.giftRed });
    const merging = !this.merged;
    const person = (a) => {
      if (!merging) return a.draw(ctx, now);
      const at = MG[a.spec.name === 'mikkel-coat' ? 'mikkel' : a.spec.name];
      return drawFigure(ctx, a.spec, at.x, at.y, {
        facing: a === this.mikkel ? 1 : -1, pose: a === this.mikkel ? 'hold' : 'stand',
        expression: a === this.stefy ? 'shock' : 'smile',
      });
    };
    // Stefy and her dad stand behind the table; Mikkel and her brother at its ends.
    person(this.dad);
    person(this.stefy);
    drawMergedTable(ctx);
    if (n >= 3) drawCandle(ctx, rc.candle.x, rc.candle.y, { scale: 0.4, t });
    if (n >= 1) drawTray(ctx, rc.cookies.x, rc.cookies.y, { scale: 0.5, kind: 'baci' });
    if (n >= 2) drawAngel(ctx, rc.angel.x, rc.angel.y, { scale: 0.35 });
    for (const id of ['bowlM', 'bowlS', 'bowlD', 'bowlB']) {
      const it = ITEMS[id];
      drawPlate(ctx, it.x, it.y, { food: this.served.has(id) ? 'pudding' : false });
    }
    if (!this.inHands) {
      const r = ITEMS.risalamande;
      drawRisalamande(ctx, r.x, r.y, { scale: 0.85 });
      if (this.mishaps.isOpen('duckie')) drawDuckie(ctx, r.x - 6, r.y - 24, 0.55, { tilt: 0.2 });
    }
    if (this.sunflower) drawSunflower(ctx, rc.sunflower.x, rc.sunflower.y, { scale: 0.8 });
    const dog = ITEMS.dog;
    if (this.mishaps.isOpen('dog')) {
      drawDog(ctx, dog.x, dog.y, { pose: 'stand', t, facing: -1 });
      fillRoundRect(ctx, dog.x - 92, dog.y - 70, 28, 14, 6, PROPS.bread);
    } else {
      drawDog(ctx, dog.x, dog.y, { pose: 'sleep', t });
    }
    person(this.brother);
    person(this.mikkel);
    if (this.inHands) {
      const m = merging ? MG.mikkel : this.mikkel;
      drawRisalamande(ctx, m.x + 4, m.y - 104, { scale: 0.8, jug: false });
    }
    if (this.almond) drawAlmond(ctx, this.stefy.x + 54, this.stefy.y - 196, { scale: 1.6 });
  }

  _drawDuet(ctx, now) {
    const t = this.musicTime();
    const c = this.duet.current(t);
    for (const half of ['L', 'R']) {
      const at = half === 'L' ? MG.duetL : MG.duetR;
      const on = !c.counting && this.duet.halfOf(c.k) === half;
      const beatK = c.counting ? 0 : 1 - Math.min(1, Math.abs(c.beat - c.k) * 2);
      fillCircle(ctx, at.x, at.y, 46, hexAlpha(SHARED.bubble, on ? 0.35 + 0.5 * beatK : 0.18));
      const flash = this._flash.filter(f => f.half === half && now - f.at < 0.25).length;
      drawPlate(ctx, at.x, at.y + 12 - (flash ? 4 : 0), { food: !!flash, scale: 1.1 });
    }
    this._flash = this._flash.filter(f => now - f.at < 0.25);
    const lab = MG.duetLabel;
    const label = c.counting ? DOOR6_TEXT.duetReady : DOOR6_TEXT.duetBars[Math.min(this.duet.bar, DOOR6_TEXT.duetBars.length - 1)];
    fillRoundRect(ctx, lab.x, lab.y, lab.w, lab.h, lab.h / 2, hexAlpha(SHARED.ink, 0.55));
    fillTextCentered(ctx, label, lab.x + lab.w / 2, lab.y + lab.h / 2 + 1, 18, SHARED.badge, 800);
    const dots = this.duet.bars;
    for (let i = 0; i < dots; i++) {
      fillCircle(ctx, 640 - (dots - 1) * 12 + i * 24, lab.y + lab.h + 18, 7,
        i < this.duet.bar ? PROPS.starGold : hexAlpha(SHARED.bubble, 0.4));
    }
  }
}
