/** daytime.js - the day's beats (gate 2 §3), the noon nap and the dusk: lights on, the pan, the guest book, the porch */
import { readTime } from '../data/pacing.js';
import { boxOf, areaAt } from './model.js';
import { isGradeTime } from '../gfx/grade.js';

const T = 16;
// the noon nap: 30 s from dozing off to waking (plan 2.2), the first DOZE_S on the map before the dream fades in
const NAP_S = 30;
// she stands still this long before the nap's doze begins
const STILL_S = 1.5;
const DOZE_S = 1.5;
// Mikkel's drawn size for the nap spot (half his frame's width, his height)
const NAP_HALF_W = 8;
const NAP_H = 30;
// lying down takes this much open ground either side of the feet, and this height above them clear of things
const LIE_HALF_W = 10;
const LIE_H = 12;
export const NAP_KEYS = [{ key: 'Space/Esc', text: 'wake up' }];
// a change of the time of day (noon to dusk, dusk to night) is a cross-dissolve of this long, eased in and out; the
// music turns over at its middle (sound.js)
export const TIME_FADE_S = 4;
// the porch: she sits left of the bench's middle, he walks over and sits right of it (px from the middle)
const SEAT_DX = 6;
// he gets this long to walk to the bench before he is put on it; then both sit a moment before the first porch line
// (blind d5-1d: 6 s and 1.2 s read as nothing happening after Space)
const JOIN_MAX_S = 3;
const JOIN_SETTLE_S = 0.6;
const PAN_ARRIVE_MAX_S = 3;
// Space starts the pan before the evening's fade is over, but not in its first moment
const LIGHTS_MIN_S = 1;
// the end card darkens in over this long
export const END_FADE_S = 1.5;
// a porch line or the nickname card is read this long before Space moves on (P2-full review: fast Space skipped them)
export const BOX_READ_S = 0.5;

/** The old time's weight in the time-of-day cross-dissolve: 1 at the change, eased down to 0 after TIME_FADE_S. */
export function timeFade(g) {
  if (g.timeAt === null || g.timeAt === undefined) return 0;
  const x = Math.min(1, Math.max(0, (g.t - g.timeAt) / TIME_FADE_S));
  return 1 - x * x * (3 - 2 * x);
}

/**
 * Steps the time of day (a beat's `time`: 'morning' | 'noon' | 'dusk' | 'night' | 'storm', or any registered grade set);
 * an unknown time throws, so a typo in a day's data fails at once instead of grading as noon.
 */
export function stepTime(g, time) {
  if (!isGradeTime(time)) throw new Error(`unknown time of day ${time}`);
  if (g.time !== time) g.setTime(time);
}

export class Beats {
  constructor(day) {
    this.list = day.beats;
    this.fired = new Set();
    this.firedAt = {};
    this.areaT = 0;
    this.movedAt = null;
  }

  /** A beat she brought on (a job, a held thing, a place, the nap) fired after t (bubble clock): a line from t is stale. */
  passedSince(t) {
    return this.movedAt !== null && this.movedAt > t;
  }

  _ready(g, b) {
    const on = b.on;
    if (on.unless && this.fired.has(on.unless)) return false;
    if (on.napped && !g.nap?.done) return false;
    // `settled`: those guests have stopped walking (day 4: the nap waits until Liiv and her company stand at their pitch)
    if (on.settled && on.settled.some(id => { const p = g.m.people.get(id); return p?.visible && (p.goal || p.next); })) return false;
    // `quiet`: no panel open and no needed line up or waiting (day 4: the storm's exchange never cuts into a talk)
    if (on.quiet && (g.modal || g.bub.talking)) return false;
    if (on.start) return true;
    if (on.job) return g.m.done.has(on.job) && !(on.notUnderWay && g.jobUnderWay?.(on.notUnderWay));
    if (on.jobs) return on.jobs.every(j => g.m.done.has(j));
    if (on.after) {
      if (!this.fired.has(on.after)) return false;
      const since = g.t - this.firedAt[on.after];
      if (on.orAfter && since >= on.orAfter) return true;
      // `read`: once the earlier beat's lines are said (none of them up or waiting any more)
      if (on.read) {
        const said = this.list.find(x => x.id === on.after)?.say || [];
        // a line said in place of one of them (the day's `instead`) counts as it
        const ids = [...said, ...said.map(id => g.day?.instead?.[id]).filter(Boolean)];
        const cur = g.bub.current;
        if ((cur && ids.includes(cur.line.id)) || g.bub.queue.some(q => ids.includes(q.line.id))) return false;
      }
      if (on.held && g.m.mikkel.held !== on.held) return false;
      if (on.free && g.m.mikkel.held === on.free) return false;
      if (on.area) {
        if (areaAt(g.m, g.m.stefy.x, g.m.stefy.y) !== on.area) return false;
        this.areaT = (this.areaT || 0);
        return since >= (on.wait || 0) && (g.touched.size > 0 || this._inAreaFor(g, on));
      }
      return since >= (on.wait || 0);
    }
    return false;
  }

  _inAreaFor(g, on) {
    this.areaT += g.dt;
    return this.areaT >= (on.wait || 0);
  }

  update(g) {
    for (const b of this.list) {
      if (this.fired.has(b.id)) continue;
      if (!this._ready(g, b)) continue;
      this.fire(g, b);
    }
  }

  fire(g, b) {
    this.fired.add(b.id);
    this.firedAt[b.id] = g.t;
    const on = b.on;
    // the dusk is no new job: what was said just before it still shows
    if (!b.dusk && (on.job || on.jobs || on.held || on.free || on.area || on.napped)) this.movedAt = g.bub.t;
    if (b.time) stepTime(g, b.time);
    if (b.sfx) g.sfx(b.sfx);
    for (const who of b.spawn || []) g.spawn(who);
    for (const id of b.show || []) {
      const o = g.m.objects.get(id);
      if (o) o.visible = true;
    }
    // an exchange (opener and reply about one thing) goes as one conversation; other lines each end on their own moment.
    // `exchange` as a list of ids: only those lines are the conversation
    const inExchange = (id) => (Array.isArray(b.exchange) ? b.exchange.includes(id) : !!b.exchange);
    // `sayFor(g)`: the beat's lines by the state, when they would contradict the screen (null keeps `say`)
    for (const id of b.sayFor?.(g) || b.say || []) g.say(id, 'needed', g.lineWho(id), null, inExchange(id) ? 'beat:' + b.id : null);
    for (const j of b.open || []) g.jobs.openJob(j);
    if (b.keyHint && (!b.hintIfHeld || g.m.mikkel.held === b.hintIfHeld)) g.keyHints.show(b.keyHint);
    if (b.glow) g.glow = { id: b.glow, until: g.t + 6 };
    if (b.dusk) g.dusk.start(g);
    if (b.nap) g.nap.start(g, b.nap);
    g.ev('beat', b.id);
  }
}

/** Mikkel's drawn box at feet (x, y) is clear of every thing, place and guest standing in front of him. */
function inSight(g, x, y) {
  const r = { x: x - NAP_HALF_W, y: y - NAP_H, w: NAP_HALF_W * 2, h: NAP_H };
  const hides = (b) => b && b.y + b.h > y && b.x < r.x + r.w && r.x < b.x + b.w && b.y < r.y + r.h && r.y < b.y + b.h;
  for (const o of g.m.objects.values()) if (o.visible && !o.heldBy && hides(boxOf(g.m, { type: 'obj', id: o.id }))) return false;
  for (const p of g.m.people.values()) if (p.visible && hides(boxOf(g.m, { type: 'person', id: p.id }))) return false;
  return true;
}

/** Where he walks before the nap: null where he stands is fine (in sight, near her), else beside her in sight. */
function napSpot(g) {
  const k = g.m.mikkel;
  const s = g.m.stefy;
  if (!k.present) return null;
  if (inSight(g, k.x, k.y) && lieClear(g, k.x, k.y) && Math.hypot(k.x - s.x, k.y - s.y) <= 40) return null;
  for (const [dx, dy] of [[20, 0], [-20, 0], [20, 10], [-20, 10], [0, 16], [28, 4], [-28, 4]]) {
    const x = s.x + dx;
    const y = s.y + dy;
    if (g.m.mask.fits(x, y) && inSight(g, x, y) && lieClear(g, x, y)) return { x, y };
  }
  return null;
}

/**
 * Lying down at feet (x, y) takes open ground LIE_HALF_W either side and no thing under the body (blind D9-full-04: she
 * slept in the hedge strip at the gap, he lay on the cairn).
 */
function lieClear(g, x, y) {
  const m = g.m;
  if (!m.mask.fits(x, y, LIE_HALF_W) || !m.mask.fits(x, y - LIE_H / 2)) return false;
  const r = { x: x - LIE_HALF_W, y: y - LIE_H, w: LIE_HALF_W * 2, h: LIE_H };
  for (const o of m.objects.values()) {
    if (!o.visible || o.heldBy) continue;
    const b = boxOf(m, { type: 'obj', id: o.id });
    if (b && b.x < r.x + r.w && r.x < b.x + b.w && b.y < r.y + r.h && r.y < b.y + b.h) return false;
  }
  return true;
}

/** Where she lies down: where she stands when it is clear, else the nearest clear spot a step away (or where she stands). */
function lieSpot(g) {
  const s = g.m.stefy;
  if (lieClear(g, s.x, s.y)) return null;
  for (const r of [4, 8, 12, 16, 20, 24]) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x = s.x + Math.cos(a) * r;
      const y = s.y + Math.sin(a) * r;
      if (lieClear(g, x, y)) return { x, y };
    }
  }
  return null;
}

/**
 * The noon nap (plan 2.2 day flow, step 4): once the camp is quiet she and Mikkel doze off where they stand (he first
 * steps beside her if something stands in front of him), the dream
 * plays (scenes/nap.js shows it) and both wake after NAP_S seconds, or at once on Space / Esc.
 * phase: null | 'settle' (waiting for a quiet camp) | 'doze' | 'dream'; `done` once they woke.
 */
export class Nap {
  constructor() {
    this.phase = null;
    this.dream = null;
    this.t = 0;
    this.done = false;
  }

  start(g, dream) {
    this.phase = 'settle';
    this.dream = dream;
    this.t = 0;
    this._placed = false;
  }

  _quiet(g) {
    const s = g.m.stefy;
    const k = g.m.mikkel;
    const waiting = g.bub.queue.some(q => q.keep);
    if (!waiting) this._waitFrom = null;
    else this._waitFrom ??= g.t;
    return (!g.bub.current && (!waiting || g.t - this._waitFrom > 8)) && !g.modal && !g.dusk.phase && !g.jobs.disasters.length && !s.pose && !s.busy
      && !k.order && !k.pending && !k.script && !k.pose;
  }

  _doze(g) {
    this.phase = 'doze';
    this.t = 0;
    const s = g.m.stefy;
    const k = g.m.mikkel;
    s.pose = 'nap';
    if (k.present) {
      k.pose = 'nap';
      k.path = null;
    }
    const nap = this;
    g.modal = {
      kind: 'nap',
      input(inp) {
        if (inp.space || inp.esc) nap.wake(g, true);
      },
      keybar() {
        return NAP_KEYS;
      },
    };
    g.ev('nap', this.dream);
  }

  wake(g, skipped = false) {
    if (this.phase !== 'doze' && this.phase !== 'dream') return;
    this.phase = null;
    this.done = true;
    const s = g.m.stefy;
    const k = g.m.mikkel;
    if (s.pose === 'nap') s.pose = null;
    if (k.pose === 'nap') k.pose = null;
    if (g.modal?.kind === 'nap') g.modal = null;
    g.hints.reset();
    g.ev('nap-done', skipped ? 'skipped' : 'slept');
  }

  update(g, dt) {
    if (!this.phase) return;
    this.t += dt;
    if (this.phase === 'settle') {
      // she dozes off only once she stands still, no walk key held (the lead-in says so): never mid-walk (blind
      // D9-full-04: pushing into the hedge she suddenly slept)
      const still = g.t - (g.walkKeyAt ?? -Infinity) >= STILL_S;
      if (!still || !this._quiet(g)) return;
      // he lies down beside her where nothing stands in front of him (behind the pitched tent only his hair showed)
      if (!this._placed) {
        // she first steps onto open ground clear of things, so she never sleeps in a hedge or on a prop
        const lie = g.m.stefy.sit ? null : lieSpot(g);
        if (lie) {
          g.m.stefy.x = lie.x;
          g.m.stefy.y = lie.y;
        }
      }
      const spot = this._placed ? null : napSpot(g);
      this._placed = true;
      if (spot) {
        g.m.mikkel.script = spot;
        return;
      }
      this._doze(g);
      return;
    }
    if (this.phase === 'doze' && this.t >= DOZE_S) {
      this.phase = 'dream';
      g.ev('dream', this.dream);
      return;
    }
    if (this.phase === 'dream' && this.t >= NAP_S) this.wake(g);
  }
}

export class Dusk {
  constructor(day) {
    this.day = day;
    this.phase = null;
    this.t = 0;
    this.stop = 0;
    this.cam = null;
    this.replayAsked = false;
    // the day's stars as the guest book showed them (null before it)
    this.stars = null;
  }

  start(g) {
    this.phase = 'lightsOn';
    this.t = 0;
    // what is up before the tour (a letter she put back on the sign herself) gets no stop of its own
    this.upBefore = new Set(g.m.built);
    g.setTime('dusk');
    g.say(this.day.duskStart || 'b_dusk', 'needed', 'S');
    g.save('dusk');
  }

  hintLine() {
    return this.phase === 'toPorch' ? 'h_porch' : null;
  }

  get active() {
    return !!this.phase && this.phase !== 'toPorch';
  }

  /** Space (or R on the end card) while the dusk runs (Esc is the pause menu, game.js); returns true when it used the key. */
  key(g, key) {
    // the evening falling: Space closes the line up once half read, then starts the pan (blind d7-1d: it waited 6 s, deaf)
    if (this.phase === 'lightsOn' && key === 'space') {
      const cur = g.bub.current;
      if (cur && g.bub.t - cur.start >= cur.min / 2) g.bub._close(true);
      if (!g.bub.current && !g.bub.queue.some(q => q.keep) && this.t >= LIGHTS_MIN_S) {
        this.phase = 'pan';
        this.stop = -1;
        this._nextStop(g);
      }
      return true;
    }
    if (this.phase === 'pan' && key === 'space') {
      this._nextStop(g);
      return true;
    }
    if (this.phase === 'book' && key === 'space') {
      this.phase = 'toPorch';
      g.setTime('night');
      g.say(this.day.duskLine, 'needed', 'M');
      g.ev('book-closed');
      return true;
    }
    if ((this.phase === 'porch' || this.phase === 'card') && key === 'space') {
      if (this.t - this.boxAt < BOX_READ_S) return true;
      this._nextPorch(g);
      return true;
    }
    if (this.phase === 'end' && (key === 'space' || key === 'r')) {
      // the card is read first: a Space tapped through the porch cards must not skip it
      if (this.t < END_FADE_S) return true;
      // the replay overwrites the porch save the day just left, so R asks once ("R again") before it goes
      if (key === 'r' && !this.replayAsked) this.replayAsked = true;
      else g.finishDay(key === 'r');
      return true;
    }
    return this.phase === 'pan' || this.phase === 'book' || this.phase === 'porch' || this.phase === 'card' || this.phase === 'end';
  }

  /** Opens a key-closed box (a porch line, the card) and notes when, for the read guard. */
  _box(g, id, opts) {
    this.boxAt = this.t;
    g.box(id, opts);
  }

  _stopTarget(g, s) {
    const ref = s.obj ? { type: 'obj', id: s.obj } : { type: 'zone', id: s.zone };
    const b = boxOf(g.m, ref);
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  }

  _nextStop(g) {
    // a stop passed by with Space before the camera got there still puts its thing up (blind d3-3: the I stayed in her
    // bag), and the caption of the stop left behind closes, never riding along over the next place
    if (this.pending) this._build(g, this.pending);
    // the tour starts: nothing said before it rides along over its places (blind L1-10: leftover lines over the tour)
    if (this.stop < 0) g.bub.clear?.();
    const cur = g.bub.current;
    if (cur && this.day.pan.some(p => p.say === cur.line.id)) g.bub._close(true);
    this.stop++;
    while (this.stop < this.day.pan.length && this.day.pan[this.stop].build && this.upBefore?.has(this.day.pan[this.stop].build)) this.stop++;
    this.t = 0;
    if (this.stop >= this.day.pan.length) {
      this._endPan(g);
      return;
    }
    const s = this.day.pan[this.stop];
    this.cam = this._stopTarget(g, s);
    this.pending = s;
  }

  /** The caption is about the stop's thing: its bubble keeps off it, and it starts once the camera has got there. */
  _sayStop(g, s) {
    this.pending = null;
    this.t = 0;
    this._build(g, s);
    g.say(s.say, 'needed', 'S', { ...this.cam, about: s.obj ? { type: 'obj', id: s.obj } : { type: 'zone', id: s.zone } });
  }

  /** The tour's stop that puts the day's letter back on the sign, while the letter is in her bag and not up yet; else null. */
  signStop(g) {
    return (this.day.pan || []).find(s => s.obj === 'sign' && s.build && s.now && g.bag?.[s.spend] && !g.m.built.has(s.build)) || null;
  }

  /** A stop that puts something up (the sign's letter) does it as the camera arrives, out of her bag. */
  _build(g, s) {
    if (s.build) g.m.built.add(s.build);
    if (s.spend && g.bag?.[s.spend]) g.bag[s.spend] = 0;
  }

  _endPan(g) {
    this.stars = g.starsEarned();
    this.phase = 'book';
    this.cam = null;
    this.pending = null;
    this.t = 0;
    // a new scene: the tour's last caption never lingers over the book or the walk to the bench (blind L1-16)
    g.bub.clear?.();
    g.sfx?.('stamp');
    g.ev('pan-done');
  }

  /** Where each of them sits on the porch bench: her left of its middle, him right of it (feet on its foot line). */
  seat(g, who) {
    const o = g.m.objects.get(g.porchId);
    return { x: o.x + o.w / 2 + (who === 'M' ? SEAT_DX : -SEAT_DX), y: o.y + o.h };
  }

  /** She sat on the porch bench at dusk: Mikkel walks over and sits beside her, then the porch lines. */
  sit(g) {
    if (this.phase !== 'toPorch') return false;
    this.phase = 'join';
    this.t = 0;
    this.joined = null;
    // the bench scene: the walk's lines ("Go right") never stay over it or the cards after (blind L1-13, L1-16)
    g.bub.clear?.();
    const k = g.m.mikkel;
    if (k.present) {
      const at = this.seat(g, 'M');
      k.order = null;
      k.pending = null;
      k.held = null;
      k.pose = null;
      k.script = { x: at.x, y: at.y + 8 };
    }
    g.ev('porch-sit');
    return true;
  }

  _sitMikkel(g) {
    const k = g.m.mikkel;
    const at = this.seat(g, 'M');
    k.script = null;
    k.path = null;
    k.x = at.x;
    k.y = at.y;
    k.fx = 0;
    k.fy = 1;
    k.pose = 'sit';
    this.joined = this.t;
    g.ev('porch-join');
  }

  _openPorch(g) {
    this.phase = 'porch';
    this.porchIx = 0;
    g.bub.clear?.();
    this._box(g, this.day.porch[0]);
    g.save('porch');
  }

  _nextPorch(g) {
    this.porchIx++;
    if (this.phase === 'porch' && this.porchIx < this.day.porch.length) {
      this._box(g, this.day.porch[this.porchIx]);
      return;
    }
    if (this.phase === 'porch' && this.day.nickname) {
      this.phase = 'card';
      this._box(g, null, { card: this.day.nickname });
      return;
    }
    this.phase = 'end';
    this.t = 0;
    this.replayAsked = false;
    g.box(null);
    g.save('porch');
    g.ev('day-end');
  }

  update(g, dt) {
    if (!this.phase) return;
    this.t += dt;
    if (this.phase === 'join') {
      const k = g.m.mikkel;
      if (this.joined === null && (!k.present || !k.script || this.t >= JOIN_MAX_S)) {
        if (k.present) this._sitMikkel(g);
        else this.joined = this.t;
      }
      if (this.joined !== null && this.t - this.joined >= JOIN_SETTLE_S) this._openPorch(g);
      return;
    }
    // the pan waits for the light to finish fading to dusk
    if (this.phase === 'lightsOn' && this.t >= Math.max(2.5, TIME_FADE_S + 0.3) && !g.bub.current && !g.bub.queue.some(q => q.keep)) {
      this.phase = 'pan';
      this.stop = -1;
      this._nextStop(g);
      return;
    }
    if (this.phase === 'pan') {
      const s = this.day.pan[this.stop];
      if (this.pending) {
        const { tx, ty } = g._camTo(this.cam.x, this.cam.y, false);
        if ((Math.abs(tx - g.cam.x) < 3 && Math.abs(ty - g.cam.y) < 3) || this.t > PAN_ARRIVE_MAX_S) this._sayStop(g, s);
        return;
      }
      const line = g.lines.get(s.say);
      // the camera moves on once her caption has closed (Round 16 pass 2: the bubble rode along with the scrolling camp)
      if (this.t >= readTime(line.text) + 0.6 && g.bub.current?.line.id !== s.say) this._nextStop(g);
    }
  }

  porchSpot(g) {
    const o = g.m.objects.get(g.porchId);
    return { x: o.x + o.w / 2, y: o.y + o.h + 4 * T / 16 };
  }
}
