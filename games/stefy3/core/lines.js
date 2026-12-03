/**
 * lines.js - every line by id, and the object (and guest chat) pools: a repeat visit takes the next unused line, then
 * cycles the last three; a line with `until` / `since` fits only before / after that job is done
 */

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
        if ((l.kind === 'object' || l.kind === 'guest') && l.obj) {
          const key = l.obj + ':' + l.who;
          if (!this.pools.has(key)) this.pools.set(key, []);
          this.pools.get(key).push(l);
        }
      }
    }
  }

  get(id) {
    return this.byId.get(id) || null;
  }

  /**
   * The next line of an object's pool for 'S', 'M' or a guest (time: 'day' | 'eve' picks the evening pool when it has
   * one; done: the jobs done, for lines with until / since). A pool that changed with the jobs starts again at its top.
   */
  next(obj, who, time = 'day', done = null) {
    const every = this.pools.get(obj + ':' + who) || [];
    const all = every.filter(l => fitsDone(l, done));
    if (!all.length) return null;
    const eve = all.filter(l => l.time === 'eve');
    const pool = time === 'eve' && eve.length ? eve : all.filter(l => l.time !== 'eve');
    const stage = [...new Set(every.flatMap(l => [l.until, l.since]).filter(id => id && done?.has(id)))].sort().join(',');
    const key = obj + ':' + who + ':' + (pool === eve ? 'eve' : 'day') + (stage ? '@' + stage : '');
    const n = this.pos[key] || 0;
    this.pos[key] = n + 1;
    if (n < pool.length) return pool[n];
    const tail = pool.slice(-3);
    return tail[(n - pool.length) % tail.length];
  }
}
