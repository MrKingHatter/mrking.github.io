/** keyhints.js - a new thing's key hint shows in the world the first time and is gone after two uses (gate 2 §3) */

export const KEY_HINTS = {
  move: { text: 'WASD / arrows', on: 'S', uses: 2 },
  space: { text: 'Space', on: 'letterC', uses: 2 },
  q: { text: 'Q', on: 'S', uses: 2 },
  e: { text: 'E', on: 'lights', uses: 2 },
  eThis: { text: 'E: this!', on: 'ladder', uses: 1 },
  eThere: { text: 'E: there!', on: 'pine', uses: 1 },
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

  list() {
    return [...this.active.entries()].map(([id, h]) => ({ id, text: h.text, on: h.on }));
  }
}
