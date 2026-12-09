/** save.js - one save under `stefy3.camp` with a version; saved at a job's end, at dusk and on the porch (plan 2.3) */
import { SAVE_VERSION, SAVE_KEY } from '../config.js';
import { DAYS } from '../data/days/index.js';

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
    walktalk: g.walktalk?.save() || null,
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
    people: [...g.m.people.values()].filter(p => p.visible).map(p => ({ id: p.id, x: Math.round(p.goal?.x ?? p.x), y: Math.round(p.goal?.y ?? p.y) })),
    dusk: g.dusk?.phase || null,
    napped: !!g.nap?.done,
    // the days before this one (weekOf), and the day's own mechanics' state (the check-ins, the bag)
    prev: g.prev || null,
    feat: Object.fromEntries((g.features || []).filter(f => f.save).map(f => [f.id, f.save(g)])),
  };
}

/**
 * The days of a week (a `prev`) whose hidden flower she found. A week saved before it kept `flowers` reads them from
 * its things: a day's flower, once found, is saved hidden (and no flower at all was found without `tulipFound`).
 */
export function weekFlowers(week) {
  if (!week) return [];
  if (Array.isArray(week.flowers)) return week.flowers;
  if (!(week.built || []).includes('tulipFound')) return [];
  const things = new Map((week.things || []).map(t => [t.id, t]));
  return (week.days || []).filter(d => things.get(DAYS[d]?.hiddenFlower)?.visible === false);
}

/** The days whose hidden flower she found, this one's included (the flower star of each day; the credits' garland). */
export function flowersOf(g) {
  return [...weekFlowers(g.prev), ...(g.jobs.stars.flower ? [g.day.day] : [])];
}

/** What a finished day leaves the next one: what is done and built, where its things stand, the album, the days played. */
export function weekOf(g) {
  const s = snapshot(g, 'week');
  return { days: [...(g.prev?.days || []), g.day.day], done: s.done, built: s.built, things: s.things, album: s.album,
    flowers: flowersOf(g),
    checkins: g.checkins || g.prev?.checkins || {},
    people: [...g.m.people.values()].filter(p => p.visible).map(p => ({ id: p.id, x: Math.round(p.goal?.x ?? p.x), y: Math.round(p.goal?.y ?? p.y) })) };
}

/** The week a finished day's save leaves the next day (its save point is the porch's end). */
export function weekOfSave(d) {
  if (!d || d.dusk !== 'end') return null;
  return { days: [...(d.prev?.days || []), d.day], done: d.done, built: d.built, things: d.things, album: d.album,
    flowers: [...weekFlowers(d.prev), ...(d.stars?.flower ? [d.day] : [])],
    checkins: Object.values(d.feat || {}).find(f => f?.checkins)?.checkins || d.prev?.checkins || {},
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
