/**
 * lines.js - every line by id, and the object (and guest chat) pools: a repeat visit takes the next unused line, then
 * cycles the last three; a line with `until` / `since` fits only before / after that job is done
 */

// the kinds served as an object's pool: talking objects, guests, the sit spots' moments, toys and the seagull's stash
const POOLED = new Set(['object', 'guest', 'sit', 'toy', 'seagull']);
// sit moments and toy reactions keep their own pool beside an object's talk (the cairn, the stones)
const PREFIX = { sit: 'sit:', toy: 'toy:' };
const BY_DAY = new Set(['object', 'seagull']);

/** Whether a pool line fits the jobs done (a Set of job ids; none given: every job counts as not done). */
export function fitsDone(l, done) {
  return (!l.until || !done?.has(l.until)) && (!l.since || !!done?.has(l.since));
}

export class Lines {
  /** @param {object[][]} sets - arrays of lines (plan 3.6 format) */
  constructor(...sets) {
    this.byId = new Map();
    this.pools = new Map();
    this.pos = {};
    for (const set of sets) {
      for (const l of set) {
        this.byId.set(l.id, l);
        if (POOLED.has(l.kind) && l.obj) {
          const key = (PREFIX[l.kind] || '') + l.obj + ':' + l.who;
          if (!this.pools.has(key)) this.pools.set(key, []);
          this.pools.get(key).push(l);
        }
      }
    }
  }

  get(id) {
    return this.byId.get(id) || null;
  }

  /** Whether next() would give a line for this pool now (no position moves). */
  has(obj, who, done = null) {
    return (this.pools.get(obj + ':' + who) || []).some(l => fitsDone(l, done));
  }

  /**
   * The next line of an object's pool for 'S', 'M' or a guest (time: 'day' | 'eve' picks the evening pool when it has
   * one; done: the jobs done, for lines with until / since; day: the day number, so an object's line of that day comes
   * before its any-day lines). A pool that changed with the jobs starts again at its top.
   */
  next(obj, who, time = 'day', done = null, day = null) {
    const every = this.pools.get(obj + ':' + who) || [];
    const all = every.filter(l => fitsDone(l, done));
    if (!all.length) return null;
    // an evening line of one day (a day line that looks back on it, lines-pools.js) comes first on that day, never on another
    const eveAll = all.filter(l => l.time === 'eve' && (l.day === null || l.day === day));
    const eve = [...eveAll.filter(l => l.day !== null), ...eveAll.filter(l => l.day === null)];
    let pool = eve;
    if (time !== 'eve' || !eve.length) {
      const by = all.filter(l => l.time !== 'eve');
      const today = day ? by.filter(l => !BY_DAY.has(l.kind) || l.day === day || l.day === null) : [];
      // the day's own lines first, then the any-day ones; a day with none of its own falls back to the whole pool
      pool = today.length ? [...today.filter(l => l.day !== null), ...today.filter(l => l.day === null)] : by;
    }
    const stage = [...new Set(every.flatMap(l => [l.until, l.since]).filter(id => id && done?.has(id)))].sort().join(',');
    const key = obj + ':' + who + ':' + (pool === eve ? 'eve' : 'day' + (day || '')) + (stage ? '@' + stage : '');
    const n = this.pos[key] || 0;
    this.pos[key] = n + 1;
    if (n < pool.length) return pool[n];
    const tail = pool.slice(-3);
    return tail[(n - pool.length) % tail.length];
  }
}
