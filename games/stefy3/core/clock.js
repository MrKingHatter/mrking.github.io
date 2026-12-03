/** clock.js - the game's one clock: logic reads time only from here, with dt clamped to 50 ms */

export const MAX_DT = 0.05;
export const STEP = 1 / 60;

export class Clock {
  constructor() {
    this.t = 0;
    this.frame = 0;
  }

  /** Advances by `dt` seconds (clamped) and returns the clamped step. */
  tick(dt) {
    const d = Math.max(0, Math.min(MAX_DT, dt || 0));
    this.t += d;
    this.frame++;
    return d;
  }
}
