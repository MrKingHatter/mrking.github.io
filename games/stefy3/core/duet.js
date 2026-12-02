/** duet.js - the duet: beat prompts alternate left and right; hits judged on the music's beat (latency corrected) */
// Each bar is played after a one-bar count-in: 4 prompts on beats 0-3, L R L R. A hit = a click in the prompt's
// half within the hit window of its beat. A bar passes with `pass` hits; a failed bar repeats with the window
// widened by `widen`; after `maxRepeats` repeats the bar is played for her. A duet always ends; never a timer.

export const DUET_DEFAULTS = { bars: 3, beatsPerBar: 4, countIn: 4, window: 0.15, widen: 0.05, maxRepeats: 3, pass: 3 };

export class Duet {
  constructor(opts = {}) {
    Object.assign(this, DUET_DEFAULTS, opts);
    this.beatSec = 60 / (opts.bpm || 96);
    this.reset();
  }

  reset() {
    this.bar = 0;
    this.repeats = 0;
    this.win = this.window;
    this.attemptStart = 0;
    this.hits = [];
    this.done = false;
    this.assisted = [];
    this.log = [];
    this.started = false;
  }

  /** Starts at music time `t` (seconds); the first count-in begins then. */
  start(t) {
    this.started = true;
    this.attemptStart = t;
    this.hits = new Array(this.beatsPerBar).fill(false);
  }

  /** Half of prompt k (0-based in the bar). */
  halfOf(k) {
    return k % 2 === 0 ? 'L' : 'R';
  }

  /** Music time of prompt k in the current attempt. */
  promptTime(k) {
    return this.attemptStart + (this.countIn + k) * this.beatSec;
  }

  /** The prompt due now (index) or -1 during the count-in; `phase` 0..1 within the current beat. */
  current(t) {
    const beat = (t - this.attemptStart) / this.beatSec - this.countIn;
    if (beat < -0.5) return { k: -1, beat, counting: true };
    const k = Math.min(this.beatsPerBar - 1, Math.max(0, Math.round(beat)));
    return { k, beat, counting: false };
  }

  /** Judges a click at music time `t` in `half`. Returns { hit, k, offset } (offset in seconds, + = late). */
  click(t, half) {
    if (this.done || !this.started) return { hit: false, k: -1, offset: null };
    let best = null;
    for (let k = 0; k < this.beatsPerBar; k++) {
      const off = t - this.promptTime(k);
      if (!best || Math.abs(off) < Math.abs(best.offset)) best = { k, offset: off };
    }
    const hit = Math.abs(best.offset) <= this.win && this.halfOf(best.k) === half && !this.hits[best.k];
    if (hit) this.hits[best.k] = true;
    this.log.push({ bar: this.bar, k: best.k, half, offset: +best.offset.toFixed(4), hit, win: this.win });
    return { hit, ...best };
  }

  /**
   * Steps the duet at music time `t`; returns an event when a bar ends: 'pass', 'repeat', 'assist' or 'done'.
   */
  update(t) {
    if (this.done || !this.started) return null;
    const end = this.promptTime(this.beatsPerBar - 1) + this.win + 0.01;
    if (t < end) return null;
    const n = this.hits.filter(Boolean).length;
    let ev;
    if (n >= this.pass) {
      ev = 'pass';
    } else if (this.repeats < this.maxRepeats) {
      this.repeats++;
      // Kind: the widened window stays for the rest of the duet, capped at maxRepeats widenings.
      this.win = Math.min(this.win + this.widen, this.window + this.maxRepeats * this.widen);
      this.attemptStart = this.promptTime(this.beatsPerBar - 1) + this.beatSec;
      this.hits = new Array(this.beatsPerBar).fill(false);
      return 'repeat';
    } else {
      this.assisted.push(this.bar);
      ev = 'assist';
    }
    this.bar++;
    this.repeats = 0;
    if (this.bar >= this.bars) {
      this.done = true;
      return ev === 'assist' ? 'assist-done' : 'done';
    }
    this.attemptStart = this.promptTime(this.beatsPerBar - 1) + this.beatSec;
    this.hits = new Array(this.beatsPerBar).fill(false);
    return ev;
  }
}
