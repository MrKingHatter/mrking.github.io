/** plots.js - every guest a day brings gets a free plot: the cards her check-in map offers, and who the day still has to place */
import { SPARE_PITCHES } from '../data/guests.js';

// the picture map holds two rows of three cards (core/checkin.js openPitchMap)
export const MAX_CARDS = 6;

/**
 * The cards for one check-in: the day's own (`day.pitches`, a taken one greyed), and, while fewer are free than the guests the
 * day still has to place (`need`, this one counted), the week's spare pitches in place of taken cards or after them.
 * `has(id)`: the pitch is on today's map.
 */
export function pitchCards(day, taken, need, has = () => true) {
  const cards = (day.pitches || []).map(p => ({ ...p, taken: taken.has(p.id) }));
  let free = cards.filter(c => !c.taken).length;
  for (const sp of SPARE_PITCHES) {
    if (free >= need) break;
    if (taken.has(sp.id) || cards.some(c => c.id === sp.id) || !has(sp.id)) continue;
    const ix = cards.findIndex(c => c.taken);
    if (cards.length < MAX_CARDS) cards.push({ ...sp, taken: false });
    else if (ix >= 0) cards.splice(ix, 1, { ...sp, taken: false });
    else break;
    free++;
  }
  return cards;
}

/** The guests of today's check-ins she has not placed yet (arrived or still to come). */
export function toPlace(g) {
  return Object.keys(g.day.checkins || {}).filter(id => !g.checkins?.[id]);
}

/** The guests of today's check-ins who are here (walked in) and not placed yet: the day does not end on them. */
export function unplacedHere(g) {
  return toPlace(g).filter(id => g.m.people.get(id)?.visible);
}
