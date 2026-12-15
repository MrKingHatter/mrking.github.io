/** pitches.js - which pitch has a tent up: read by the pitches' art and by the walk mask, so a drawn tent is solid */
import { DAY1 } from '../data/days/day1.js';
import { DAY2 } from '../data/days/day2.js';
import { DAY3 } from '../data/days/day3.js';
import { DAY4 } from '../data/days/day4.js';
import { DAY5 } from '../data/days/day5.js';

// the check-ins of the days before (a guest keeps that day's tent all week: audit d7, the French tent gone on day 7)
const WEEK_CHECKINS = { ...DAY1.checkins, ...DAY2.checkins, ...DAY3.checkins, ...DAY4.checkins, ...DAY5.checkins };

/**
 * The tent standing on a pitch zone, as the index into the tent colours (the guest's from their check-in; a guest checked
 * in on an earlier day keeps that day's), or -1 for none (the Dutch couple park a camper, a free pitch is bare).
 */
export function pitchTent(g, zoneId) {
  const all = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
  const guest = Object.keys(all).find((k) => all[k] === zoneId);
  // the festa's visitors (day 7, `visitorTents`): a tent on every tent pitch the week left empty (playtest 5, 7.3)
  if (!guest && g.day?.visitorTents) return visitorTent(g, zoneId);
  const tent = guest ? (g.day.checkins?.[guest] || WEEK_CHECKINS[guest])?.tent : undefined;
  return tent === undefined || tent < 0 ? -1 : tent;
}

/** A festa visitor's tent colour on an empty tent pitch, by the pitch (the same each time), or -1 where none goes. */
export function visitorTent(g, zoneId) {
  const z = g.m.zones.get(zoneId);
  if (!z?.tent || z.kind !== 'pitch' || zoneId === 'covePitch') return -1;
  return [...zoneId].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
}

/** The pitch zones with a tent up now, as a key that changes when one goes up or comes down. */
export function tentKey(g) {
  const ids = [];
  for (const z of g.m.zones.values()) if (z.tent && pitchTent(g, z.id) >= 0) ids.push(z.id);
  return ids.join(',');
}

/**
 * The Dutch camper van and Joel's Pingu stay on their pitches all week (outline-week-ledger): they are places, so a day's
 * save does not carry them. Stands them from the check-ins; true when one moved or appeared (the caller rebuilds the mask).
 */
export function parkWeek(g) {
  const m = g.m;
  const all = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
  let changed = false;
  const put = (id, zoneId, dx, dy) => {
    const o = m.objects.get(id);
    const z = zoneId && m.zones.get(zoneId);
    if (!o || !z) return;
    const x = Math.round(z.x + z.w / 2 - o.w / 2 + dx);
    const y = Math.round(z.y + z.h - o.h + dy);
    if (o.x === x && o.y === y && o.visible) return;
    o.x = x;
    o.y = y;
    o.visible = true;
    changed = true;
    g.ev?.('park', id);
  };
  if (all.dutchWoman) put('camper', all.dutchWoman, ...(m.zones.get(all.dutchWoman)?.camper || [0, -2]));
  if (all.joel && (m.done.has('j10') || g.prev?.checkins?.joel)) put('penguins', all.joel, 14, 2);
  return changed;
}
