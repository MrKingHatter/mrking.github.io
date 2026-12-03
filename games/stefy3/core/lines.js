/** lines.js - every line by id, and the object pools: a repeat visit takes the next unused line, then cycles the last three */

export class Lines {
  /** @param {object[][]} sets - arrays of lines (plan 3.6 format) */
  constructor(...sets) {
    this.byId = new Map();
    this.pools = new Map();
    this.pos = {};
    for (const set of sets) {
      for (const l of set) {
        this.byId.set(l.id, l);
        if (l.kind === 'object' && l.obj) {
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

  /** The next line of an object's pool for 'S' or 'M' (time: 'day' | 'eve' picks the evening pool when it has one). */
  next(obj, who, time = 'day') {
    const all = this.pools.get(obj + ':' + who);
    if (!all || !all.length) return null;
    const eve = all.filter(l => l.time === 'eve');
    const pool = time === 'eve' && eve.length ? eve : all.filter(l => l.time !== 'eve');
    const key = obj + ':' + who + ':' + (pool === eve ? 'eve' : 'day');
    const n = this.pos[key] || 0;
    this.pos[key] = n + 1;
    if (n < pool.length) return pool[n];
    const tail = pool.slice(-3);
    return tail[(n - pool.length) % tail.length];
  }
}
