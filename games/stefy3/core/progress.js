/** progress.js - which doors are done, saved under localStorage `stefy3.progress` (versioned; bad data = fresh) */

export const PROGRESS_KEY = 'stefy3.progress';
export const PROGRESS_VERSION = 1;
export const DOOR_COUNT = 6;

/** An in-memory stand-in for localStorage (the playtest's store). */
export function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); },
  };
}

function fresh() {
  return { v: PROGRESS_VERSION, done: [], nicknames: [], parcels: [] };
}

const isDoor = n => Number.isInteger(n) && n >= 1 && n <= DOOR_COUNT;
const isStrings = a => Array.isArray(a) && a.every(s => typeof s === 'string');

/** Parses saved progress; anything missing, corrupt or of another version gives a fresh start. */
export function parseProgress(raw) {
  if (!raw) return fresh();
  try {
    const d = JSON.parse(raw);
    if (!d || d.v !== PROGRESS_VERSION || !Array.isArray(d.done) || !d.done.every(isDoor)) return fresh();
    return {
      v: PROGRESS_VERSION,
      done: [...new Set(d.done)].sort((a, b) => a - b),
      nicknames: isStrings(d.nicknames) ? d.nicknames : [],
      parcels: isStrings(d.parcels) ? d.parcels : [],
    };
  } catch {
    return fresh();
  }
}

/** Door progress over an injected storage (localStorage in the game). Doors unlock in order; replay allowed. */
export class Progress {
  constructor(storage) {
    this._storage = storage;
    let raw = null;
    try {
      raw = storage ? storage.getItem(PROGRESS_KEY) : null;
    } catch {
      raw = null;
    }
    this.data = parseProgress(raw);
  }

  isDone(n) {
    return this.data.done.includes(n);
  }

  isUnlocked(n) {
    return isDoor(n) && (n === 1 || this.isDone(n - 1));
  }

  /** The first unlocked door not yet done, or null when all are done. */
  nextDoor() {
    for (let n = 1; n <= DOOR_COUNT; n++) if (!this.isDone(n)) return this.isUnlocked(n) ? n : null;
    return null;
  }

  complete(n) {
    if (!isDoor(n) || this.isDone(n)) return;
    this.data.done = [...this.data.done, n].sort((a, b) => a - b);
    this.save();
  }

  save() {
    try {
      if (this._storage) this._storage.setItem(PROGRESS_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('stefy3: progress not saved', e);
    }
  }
}
