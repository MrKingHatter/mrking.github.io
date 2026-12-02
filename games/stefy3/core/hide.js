/** hide.js - door 5's camera hide: tagged things creep into his webcam frame; one click hides each; a slip only raises suspicion */
import { clamp01 } from '../gfx/tween.js';

export const SUSPICION_MAX = 3;

/**
 * The threats of one evening. `start(id, now)` sets one creeping toward the frame (k 0..1 over `creep` s);
 * `hide(id, now)` puts it out of sight. At k = 1 a threat still in sight is a slip: once per start, suspicion
 * goes up by one (capped for the lines at SUSPICION_MAX). Nothing ever fails or resets: a slipped threat is still
 * hidden with one click, and suspicion only picks which lines she says.
 */
export class CameraHide {
  constructor({ creep }) {
    this.creep = creep;
    this.reset();
  }

  reset() {
    this.state = {};
    this.suspicion = 0;
    this.log = [];
  }

  /** The suspicion level the lines use: 0..SUSPICION_MAX. */
  get level() {
    return Math.min(SUSPICION_MAX, this.suspicion);
  }

  start(id, now) {
    this.state[id] = { t0: now, k: 0, hiddenAt: null, hiddenK: 0, slipped: false };
    this.log.push({ id, at: now });
  }

  isActive(id) {
    const s = this.state[id];
    return !!s && s.hiddenAt === null;
  }

  isHidden(id) {
    const s = this.state[id];
    return !!s && s.hiddenAt !== null;
  }

  /** How far a threat has crept (0..1); frozen once it is hidden. */
  k(id) {
    const s = this.state[id];
    if (!s) return 0;
    return s.hiddenAt === null ? s.k : s.hiddenK;
  }

  /** Seconds since a threat started (keeps running after it is hidden: a passing sign goes on). */
  age(id, now) {
    const s = this.state[id];
    return s ? now - s.t0 : 0;
  }

  /** Hides an active threat; returns true when it was in sight. */
  hide(id, now) {
    const s = this.state[id];
    if (!s || s.hiddenAt !== null) return false;
    s.hiddenAt = now;
    s.hiddenK = s.k;
    this.log.find(e => e.id === id && e.hiddenAt === undefined).hiddenAt = now;
    return true;
  }

  /** Steps the creeping threats; returns the ids that just slipped into the frame. */
  update(now) {
    const out = [];
    for (const [id, s] of Object.entries(this.state)) {
      if (s.hiddenAt !== null) continue;
      s.k = clamp01((now - s.t0) / this.creep);
      if (s.k >= 1 && !s.slipped) {
        s.slipped = true;
        this.suspicion++;
        this.log.find(e => e.id === id && e.hiddenAt === undefined).slipAt = now;
        out.push(id);
      }
    }
    return out;
  }
}
