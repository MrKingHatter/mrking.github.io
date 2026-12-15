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

/** Where everyone stands; at the day's end where they stay (day 5's pier evening walks them out for the night: their home). */
function peopleAt(g, end) {
  // (who sleeps in their tent tonight, day 6, is still at camp: back out tomorrow)
  return [...g.m.people.values()].filter(p => p.visible || p.inTent).map(p => {
    const at = (end && p.home) || { x: p.goal?.x ?? p.x, y: p.goal?.y ?? p.y };
    return { id: p.id, x: Math.round(at.x), y: Math.round(at.y) };
  });
}

/** The saved fields of a game (positions and timers are not saved: a reload restarts at the save point). */
export function snapshot(g, point) {
  const m = g.m;
  return {
    version: SAVE_VERSION,
    point,
    seed: g.seed,
    rng: g.rng.state,
    walktalk: g.walktalk?.save() || null,
    day: g.day.day,
    beat: g.beats?.fired ? [...g.beats.fired] : [],
    jobs: g.jobs.list.map(j => ({ id: j.id, state: j.state, steps: j.steps.map(s => s.done) })),
    done: [...m.done],
    built: [...m.built],
    things: [...m.objects.values()].filter(o => o.tag === 'thing').map(o => ({ id: o.id, x: o.x, y: o.y, visible: o.visible,
      carry: o.carry !== false, placed: o.placed || null })),
    pools: { ...g.lines.pos },
    people: peopleAt(g, g.dusk?.phase === 'end'),
    dusk: g.dusk?.phase || null,
    // the rent (core/rent.js): its phase, and whether today's flower is in the jar
    rent: g.rent?.save() || null,
    rentPaid: !!g.rentPaid,
    guests: g.guests?.save() || null,
    // the days before this one (weekOf), and the day's own mechanics' state (the check-ins, the bag)
    prev: g.prev || null,
    feat: Object.fromEntries((g.features || []).filter(f => f.save).map(f => [f.id, f.save(g)])),
  };
}

/** What a finished day leaves the next one: what is done and built, where its things stand, the days played. */
export function weekOf(g) {
  const s = snapshot(g, 'week');
  return { days: [...(g.prev?.days || []), g.day.day], done: s.done, built: s.built, things: s.things,
    jar: g.rent ? g.rent.jarCount() : g.prev?.jar || 0,
    guests: g.guests?.save() || g.prev?.guests || null,
    checkins: { ...(g.prev?.checkins || {}), ...(g.checkins || {}) },
    people: peopleAt(g, true) };
}

/** The week a finished day's save leaves the next day (its save point is the porch's end). */
export function weekOfSave(d) {
  if (!d || d.dusk !== 'end') return null;
  return { days: [...(d.prev?.days || []), d.day], done: d.done, built: d.built, things: d.things,
    jar: (d.prev?.jar || 0) + (d.rent?.paid ? 1 : 0),
    guests: d.guests || d.prev?.guests || null,
    checkins: { ...(d.prev?.checkins || {}), ...(Object.values(d.feat || {}).find(f => f?.checkins)?.checkins || {}) },
    people: d.people || null };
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
