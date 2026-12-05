/** lines-pools.js - the object line maker for L0: an any-day pool of 3, a line per day and an evening pool of 2, per speaker */
import { line } from './line.js';

const DAYS = 7;

// side: [any, days, eve]. any: 3 texts (served after the day's line); days: a text per day (7, or 6 for days 2-7 where
// day 1's lines already exist in lines-camp.js); eve: 2 texts (dusk and night)
const side = (obj, area, who, [any, days, eve]) => {
  const w = who.toLowerCase();
  const base = { kind: 'object', area, obj };
  const first = DAYS - days.length + 1;
  return [
    ...days.map((t, i) => line(`o_${obj}_${w}_d${first + i}`, who, t, { ...base, day: first + i })),
    ...any.map((t, i) => line(`o_${obj}_${w}_a${i + 1}`, who, t, base)),
    ...eve.map((t, i) => line(`o_${obj}_${w}_e${i + 1}`, who, t, { ...base, time: 'eve' })),
  ];
};

/** Both speakers of one object: S = Stefy's [any, days, eve], M = Mikkel's take. */
export const pools = (obj, area, S, M) => [...side(obj, area, 'S', S), ...side(obj, area, 'M', M)];
