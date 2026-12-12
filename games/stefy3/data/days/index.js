/** index.js - the days built so far, by number (a finished day goes on to the next one when it exists) */
import { DAY1 } from './day1.js';
import { DAY2 } from './day2.js';
import { DAY3 } from './day3.js';
import { DAY4 } from './day4.js';
import { DAY5 } from './day5.js';
import { DAY6 } from './day6.js';
import { DAY7 } from './day7.js';
import { OBJECTS, PEOPLE } from '../objects.js';
import { ZONES, ZONES_D2, ZONES_D4, ZONES_D5 } from '../zones.js';
import { AREAS } from '../map.js';

export const DAYS = { 1: DAY1, 2: DAY2, 3: DAY3, 4: DAY4, 5: DAY5, 6: DAY6, 7: DAY7 };

const NAMES = new Map([...OBJECTS, ...PEOPLE, ...ZONES, ...ZONES_D2, ...ZONES_D4, ...ZONES_D5].map(o => [o.id, o.name]));
const AREA_OF = new Map(OBJECTS.map(o => [o.id, o.area]));
const AREA_NAMES = new Map(AREAS.map(a => [a.id, a.name]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const nameOf = (id) => NAMES.get(id) || id;

/**
 * A step's notebook note when its day gives none: the thing and where it lies, where it goes, and the key (Space hers,
 * E his): "The ladder: by the showers. E on it, then E on the washing-line pine."
 */
export function autoNote(step) {
  const key = step.who === 'M' ? 'E' : 'Space';
  const place = nameOf(step.place);
  if (step.thing) {
    const area = AREA_NAMES.get(AREA_OF.get(step.thing));
    return `${cap(nameOf(step.thing))}${area ? `: by ${area}` : ''}. ${key} on it, then ${key} on ${place}.`;
  }
  if (step.kind === 'talk' || step.kind === 'checkin') return `${cap(place)}: ${key} on them.`;
  const area = AREA_NAMES.get(AREA_OF.get(step.place));
  return `${cap(place)}${area ? `, at ${area}` : ''}: ${key} on it.`;
}

// every step has its note (core/notebook.js shows the current one; R says it)
for (const d of Object.values(DAYS)) for (const j of d.jobs || []) for (const st of j.steps) st.note ||= autoNote(st);

/** Day n is built and playable. */
export function hasDay(n) {
  return !!DAYS[n];
}
