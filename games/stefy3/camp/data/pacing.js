/** pacing.js - the text budget (plan 2.4, sign-off 13) and the reading speed every bubble uses */

export const READ_CPS = 9;
export const READ_BASE = 1.5;

/** Reading time of a line: 1.5 s + characters / 9. */
export function readTime(text) {
  return READ_BASE + [...text].length / READ_CPS;
}

export const BUDGET = {
  neededCharsPerMin: 120,
  neededBubblesPerMin: 7,
  neededGapS: 2,
  bubbleShareMax: 0.5,
  newBubblesPer60s: 10,
  ambientExchangesPerMin: 4,
  ambientCooldownS: 6,
  lineMaxChars: 75,
  // a flavour line (not needed) that waits behind another bubble is stale this long after its trigger, then dropped
  flavourStaleS: 3,
};

// The band's nominal minutes per day (7.2): day 1 8, days 2-6 7, day 7 10.
export const DAY_MINUTES = { 1: 8, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7, 7: 10 };

// Bubble priorities: her own key reply > needed > hint > Mikkel at work > walk-and-talk > overheard > guest chatter.
export const PRIORITY = { reply: 6, needed: 5, hint: 4, work: 3, walktalk: 2, overheard: 1, chatter: 0 };
