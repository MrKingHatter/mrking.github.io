/** lines-pools.js - the object line maker for L0: an any-day pool of 3, a line per day and an evening pool of 2, per speaker */
import { line } from './line.js';

const DAYS = 7;

// a text that names the festa belongs to day 7 whichever list it came from (a late list's 7th text is served as an any-day line)
const festaDay = (text) => (/\bfesta\b/i.test(text) ? { day: DAYS } : {});

// a day's line that names the rain or the storm fits from the storm's first job on (day 4: the storm comes after the nap;
// audit d4: rain lines in the sunny morning); also the walk-and-talk and the guests' chatter. The check is
// dev/camp/harness/class-checks.mjs
const STORM_SINCE = { 4: 'j19' };
// the radio's forecast ("It said storm") and a storm still to come ("The storm can't have them") are true before it
export const WEATHER = /\b(rain\w*|wet|puddles?|thunder|soaked|drips?|dripping|(?<!said )storm(?! (lamp|rose|once|can't)))\b/i;
export const weather = (day, text) => (STORM_SINCE[day] && WEATHER.test(text) ? { since: STORM_SINCE[day] } : {});

// a day's line that looks back on the day ("We did good today", "After the day we had") fits only in the evening (blind
// P2-full-16: said on the porch at noon with eight jobs open). The check is dev/camp/harness/class-checks.mjs
export const END_OF_DAY = /\b(the day we had|after (the|a|this) day|(did|went|was|were|had|carried|made|worked) [\w\s,]{0,24}\btoday)\b/i;
const dayEnd = (text) => (END_OF_DAY.test(text) ? { time: 'eve' } : {});

// side: [any, days, eve]. any: 3 texts (served after the day's line); days: a text per day (7, or 6 for days 2-7 where
// day 1's lines already exist in lines-camp.js); eve: 2 texts (dusk and night)
const side = (obj, area, who, [any, days, eve]) => {
  const w = who.toLowerCase();
  const base = { kind: 'object', area, obj };
  const first = DAYS - days.length + 1;
  return [
    ...days.map((t, i) => line(`o_${obj}_${w}_d${first + i}`, who, t, { ...base, day: first + i, ...weather(first + i, t), ...dayEnd(t) })),
    ...any.map((t, i) => line(`o_${obj}_${w}_a${i + 1}`, who, t, { ...base, ...festaDay(t) })),
    ...eve.map((t, i) => line(`o_${obj}_${w}_e${i + 1}`, who, t, { ...base, time: 'eve' })),
  ];
};

/** Both speakers of one object: S = Stefy's [any, days, eve], M = Mikkel's take. */
export const pools = (obj, area, S, M) => [...side(obj, area, 'S', S), ...side(obj, area, 'M', M)];

// a 7-text day list written for days 2-8 (the bar, beach, showers, upper and wood pools): days 2-7, its last text any-day
// (blind D8: storm lines on day 3, a day before the storm)
const late = ([any, days, eve]) => (days.length === DAYS ? [[...any, days[DAYS - 1]], days.slice(0, DAYS - 1), eve] : [any, days, eve]);

/** pools() for an object whose day list starts on day 2. */
export const poolsLate = (obj, area, S, M) => pools(obj, area, late(S), late(M));
