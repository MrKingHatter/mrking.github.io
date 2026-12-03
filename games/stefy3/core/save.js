/** save.js - one save under `stefy3.camp` with a version; saved at a job's end, at dusk and on the porch (plan 2.3) */
import { SAVE_VERSION, SAVE_KEY } from '../config.js';

/** In-memory storage for the playtest page and the bots. */
export class MemoryStorage {
  constructor() {
    this._m = new Map();
  }

  getItem(k) {
    return this._m.has(k) ? this._m.get(k) : null;
  }

  setItem(k, v) {
    this._m.set(k, String(v));
  }

  removeItem(k) {
    this._m.delete(k);
  }
}

/** The saved fields of a game (positions and timers are not saved: a reload restarts at the save point). */
export function snapshot(g, point) {
  const m = g.m;
  return {
    version: SAVE_VERSION,
    point,
    seed: g.seed,
    rng: g.rng.state,
    day: g.day.day,
    beat: g.beats?.fired ? [...g.beats.fired] : [],
    jobs: g.jobs.list.map(j => ({ id: j.id, state: j.state, steps: j.steps.map(s => s.done) })),
    done: [...m.done],
    built: [...m.built],
    things: [...m.objects.values()].filter(o => o.tag === 'thing').map(o => ({ id: o.id, x: o.x, y: o.y, visible: o.visible,
      carry: o.carry !== false, placed: o.placed || null })),
    disasters: g.jobs.disasters.filter(d => !d.short).map(d => ({ id: d.id, inverse: d.inverse })),
    album: g.jobs.album,
    stars: { ...g.jobs.stars, happy: g.jobs.guestsHappy() },
    social: g.jobs.socialDone,
    tries: g.jobs.tries,
    pools: { ...g.lines.pos },
    dusk: g.dusk?.phase || null,
    napped: !!g.nap?.done,
  };
}

export function writeSave(storage, data) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.warn('stefy3 camp: save failed', e);
    return false;
  }
}

/** The save, or null when it is missing, corrupt or another version (a fresh start). */
export function readSave(storage) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && d.version === SAVE_VERSION && Array.isArray(d.jobs) ? d : null;
  } catch {
    return null;
  }
}

export function clearSave(storage) {
  try {
    storage.removeItem(SAVE_KEY);
  } catch (e) {
    console.warn('stefy3 camp: could not clear the save', e);
  }
}
