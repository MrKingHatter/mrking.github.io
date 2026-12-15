/**
 * keyhints.js - a new thing's key hint shows in the world the first time and is gone after its first use or when its moment
 * passes (gate 2 §3). A hint asked for while a story or needed line is up or waiting waits until the bubbles are quiet
 * (Round 16: "the R tip came while Emma was saying what she wanted"); its `ttl` runs only once it shows.
 */

export const KEY_HINTS = {
  // gone once the key is tried (4 Dec: the Q hint stayed after the first Q)
  move: { text: 'WASD / arrows', on: 'S', uses: 1 },
  space: { text: 'Space: pick up', on: 'letterC', uses: 1 },
  q: { text: 'Q: tidy up the mess', on: 'S', uses: 1 },
  e: { text: 'E: send Mikkel', on: 'lights', uses: 1 },
  eThis: { text: 'E: Mikkel, move this', on: 'ladder', uses: 1 },
  // shown only once the ladder is held (G0c finding 8, step 3)
  eThere: { text: 'E: put it here', on: 'pine', uses: 1 },
  eCarry: { text: 'E: carry it with Mikkel', on: 'crate', uses: 1 },
  // day 6's dark: her light is his torch, so he stands where she works
  torch: { text: 'Dark: his torch is your light. E: Mikkel comes to you', on: 'M', uses: 1, ttl: 30 },
  // taught once, when they first matter (playtest 5, 1.1: what each key is and does): R and N as her first two jobs open
  // (R gone with no job open, or after `ttl` s), H once Mikkel is hired; talking to him the first time she asks for a hint
  r: { text: 'R: hear the job again', on: 'S', uses: 1, ttl: 25 },
  n: { text: 'N: your notebook, every job in it', on: 'M', uses: 1, ttl: 25 },
  h: { text: 'H: stuck? Mikkel gives a hint', on: 'M', uses: 1, ttl: 25 },
  talk: { text: 'Space: talk to Mikkel', on: 'M', uses: 1 },
  // day 2's new things, gone after two uses (plan 8.2c): a check-in on the picture map (the chip moves on to the next
  // waiting guest, core/day2.js), and the two of them at work at once
  checkin: { text: 'Space: check in', on: 'joel', uses: 2 },
  // a check-in off the guest's picture: they can be moved (blind D9-full-03/04: the move was never shown)
  movePitch: { text: 'Wrong pitch? Space on them twice: move', on: 'S', uses: 1, ttl: 25 },
  // over him, but only while she is near the guest it is about (`near`: core/day2.js moves it on; null hides it)
  both: { text: 'E: send him · Space: you work', on: 'M', uses: 2, ttl: 60, near: null },
};

export class KeyHints {
  constructor() {
    this.active = new Map();
    this.used = {};
    this.shown = new Set();
  }

  /** Shows a hint the first time only; it waits (not drawn, no ttl running) until the next quiet tick. */
  show(id) {
    if (this.shown.has(id) || !KEY_HINTS[id]) return;
    this.shown.add(id);
    this.active.set(id, { ...KEY_HINTS[id], left: KEY_HINTS[id].uses, wait: true });
  }

  /** A use of the hinted key; the hint goes after its uses. */
  use(id) {
    const h = this.active.get(id);
    this.used[id] = (this.used[id] || 0) + 1;
    if (!h) return;
    h.left--;
    if (h.left <= 0) this.active.delete(id);
  }

  /** The hint is gone without a use (its moment passed). */
  drop(id) {
    this.active.delete(id);
  }

  /**
   * Time passes: a waiting hint shows once `quiet` (no story or needed line up or waiting); a shown hint with a `ttl` goes
   * when its moment is over, used or not.
   */
  tick(dt, quiet = true) {
    for (const [id, h] of this.active) {
      if (h.wait) {
        if (quiet) h.wait = false;
        continue;
      }
      if (h.ttl === undefined) continue;
      h.ttl -= dt;
      if (h.ttl <= 0) this.active.delete(id);
    }
  }

  /** The hints on screen (`all`: also those still waiting for the bubbles to go quiet). */
  list(all = false) {
    return [...this.active.entries()].filter(([, h]) => all || !h.wait).map(([id, h]) => ({ id, text: h.text, on: h.on, ...('near' in h ? { near: h.near } : {}) }));
  }
}
