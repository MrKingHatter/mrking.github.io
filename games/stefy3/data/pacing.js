/** pacing.js - the text budget (plan 2.4, sign-off 13) and the reading speed every bubble uses */

export const READ_CPS = 9;
export const READ_BASE = 1.5;
// the box types a line out at this many characters a second (playtest 3: Pokemon-like, a blip every BLIP_EVERY)
export const TYPE_CPS = 45;
export const BLIP_EVERY = 3;

/** Reading time of a line: 1.5 s + characters / 9 (always longer than its typing, chars / TYPE_CPS: read as it types). */
export function readTime(text) {
  return READ_BASE + [...text].length / READ_CPS;
}

/** How long a line takes to type out in the box. */
export function typeTime(text) {
  return [...text].length / TYPE_CPS;
}

export const BUDGET = {
  neededCharsPerMin: 120,
  neededBubblesPerMin: 7,
  neededGapS: 2,
  bubbleShareMax: 0.5,
  // ambient lines wait while this share of the last AMBIENT_SHARE_WINDOW_S (core/bubbles.js) is bubble
  ambientShareMax: 0.38,
  newBubblesPer60s: 10,
  ambientExchangesPerMin: 4,
  ambientCooldownS: 6,
  lineMaxChars: 75,
  // in a backlog (she acts faster than she reads) needed lines go first; a flavour line they passed is dropped once
  // it is this old. At a reading pace nothing is passed, so nothing is dropped
  flavourStaleS: 3,
};

// The band's nominal minutes per day (7.2): day 1 8, days 2-6 7, day 7 10.
export const DAY_MINUTES = { 1: 8, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7, 7: 10 };

// Bubble priorities: her own key reply > needed > hint > Mikkel at work > walk-and-talk > overheard > guest chatter.
export const PRIORITY = { reply: 6, needed: 5, hint: 4, work: 3, walktalk: 2, overheard: 1, chatter: 0 };
