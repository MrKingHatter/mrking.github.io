/** keyhints.js - a new thing's key hint shows in the world the first time and is gone after its first use or when its moment passes (gate 2 §3) */

export const KEY_HINTS = {
  // gone once the key is tried (4 Dec: the Q hint stayed after the first Q)
  move: { text: 'WASD / arrows', on: 'S', uses: 1 },
  space: { text: 'Space: pick up', on: 'letterC', uses: 1 },
  q: { text: 'Q: undo the mess', on: 'S', uses: 1 },
  e: { text: 'E: send Mikkel', on: 'lights', uses: 1 },
  eThis: { text: 'E: Mikkel, move this', on: 'ladder', uses: 1 },
  // shown only once the ladder is held (G0c finding 8, step 3)
  eThere: { text: 'E: put it here', on: 'pine', uses: 1 },
  eCarry: { text: 'E: carry it with Mikkel', on: 'crate', uses: 1 },
  // taught once, when they first matter: R once the tent job opens (gone with no job open, or after `ttl` s),
  // talking to him the first time she asks for a hint (H)
  r: { text: 'R: what was the job?', on: 'S', uses: 1, ttl: 25 },
  talk: { text: 'Space: talk to Mikkel', on: 'M', uses: 1 },
};

export class KeyHints {
  constructor() {
    this.active = new Map();
    this.used = {};
    this.shown = new Set();
  }

  /** Shows a hint the first time only. */
  show(id) {
    if (this.shown.has(id) || !KEY_HINTS[id]) return;
    this.shown.add(id);
    this.active.set(id, { ...KEY_HINTS[id], left: KEY_HINTS[id].uses });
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

  /** Time passes: a hint with a `ttl` goes when its moment is over, used or not. */
  tick(dt) {
    for (const [id, h] of this.active) {
      if (h.ttl === undefined) continue;
      h.ttl -= dt;
      if (h.ttl <= 0) this.active.delete(id);
    }
  }

  list() {
    return [...this.active.entries()].map(([id, h]) => ({ id, text: h.text, on: h.on }));
  }
}
