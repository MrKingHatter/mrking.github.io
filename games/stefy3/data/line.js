/** line.js - the line maker for every data file (plan 3.6: { id, who, text, kind, area, obj, day, time, tags, needed, until, since }) */

/**
 * until / since: a pool line that fits only until that job is done, or only once it is (the tent's "Where to, boss?"
 * stops once the tent is pitched).
 * @param {string} id @param {string} who - 'S', 'M' or a guest id @param {string} text
 * @param {{ kind?: string, area?: string, obj?: string, day?: number, time?: string, tags?: string[], needed?: boolean,
 *   until?: string, since?: string }} o
 */
export function line(id, who, text, o = {}) {
  return {
    id, who, text, kind: o.kind || 'job', area: o.area || null, obj: o.obj || null, day: o.day ?? null,
    time: o.time || null, tags: o.tags || [], needed: !!o.needed, until: o.until || null, since: o.since || null,
  };
}

/** The text with its first letter upper case. */
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
