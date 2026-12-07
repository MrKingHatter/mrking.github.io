/** index.js - the days built so far, by number (a finished day goes on to the next one when it exists) */
import { DAY1 } from './day1.js';
import { DAY2 } from './day2.js';
import { DAY3 } from './day3.js';
import { DAY4 } from './day4.js';
import { DAY5 } from './day5.js';
import { DAY6 } from './day6.js';
import { DAY7 } from './day7.js';

export const DAYS = { 1: DAY1, 2: DAY2, 3: DAY3, 4: DAY4, 5: DAY5, 6: DAY6, 7: DAY7 };

/** Day n is built and playable. */
export function hasDay(n) {
  return !!DAYS[n];
}
