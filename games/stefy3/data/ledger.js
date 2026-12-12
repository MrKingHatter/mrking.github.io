/** ledger.js - what stays all week (outline-week-ledger.md): the opening fixtures, and the state of each changing thing per day */
// A day starts as the day before ended (save.js weekOf keeps every thing and person where it was); only OVERNIGHT
// changes come between. The class check "persistence" compares day N's end with day N+1's start against this file.

/** Seen from opening day on (day 1), so later days only use them: the ids of the camp's fixtures that exist so far. */
export const FIXTURES = ['sign', 'jar', 'fmnPot', 'duckie', 'bell', 'guestbook', 'porch', 'ladder', 'shed', 'bar', 'umbrella', 'pine',
  'bench', 'hedge', 'boat', 'tap'];

// The fixtures the day packages add (each is built where its day says; listed here so the ledger names them all):
// basil pot by the stove, flytrap and rose pots by the reception door, the radio on the desk, the pantry crate behind the
// bar, two stools by the bar, the blank menu board, the plate shelf and sink, the hammer by the shed, the boulder, the
// bins corner with the moonflower bud, Tom's empty basket.
export const FIXTURES_LATER = ['basilPot', 'flytrapPot', 'rosePot', 'radio', 'crate', 'stools', 'menuboard', 'plateShelf', 'sledgehammer',
  'boulder', 'moonBud', 'tomBasket'];

/**
 * The changing things at the END of each day: his forget-me-not pot, the storm's branch, the moonflower, the pantry crate,
 * where the hammer leans, the jar's count.
 */
export const LEDGER = {
  1: { pot: 'sprout', branch: 'none', moonflower: 'bud', crate: 'full', hammer: 'shed', jar: 1 },
  2: { pot: 'sprout', branch: 'none', moonflower: 'bud', crate: 'full', hammer: 'cairn', jar: 2 },
  3: { pot: 'sprout', branch: 'none', moonflower: 'bud', crate: 'empty', hammer: 'cairn', jar: 3 },
  4: { pot: 'bud', branch: 'path', moonflower: 'bud', crate: 'empty', hammer: 'cairn', jar: 4 },
  5: { pot: 'bud', branch: 'woodpile', moonflower: 'bud', crate: 'empty', hammer: 'shed', jar: 5 },
  6: { pot: 'bud', branch: 'woodpile', moonflower: 'picked', crate: 'empty', hammer: 'shed', jar: 6 },
  7: { pot: 'picked', branch: 'woodpile', moonflower: 'picked', crate: 'refilled', hammer: 'shed', jar: 7 },
};

/** What changes overnight, before day n starts (the pot grows: in bud on day 4, in bloom on day 7). */
export const OVERNIGHT = { 4: { pot: 'bud' }, 7: { pot: 'bloom' } };

/** The opening day's start. */
const OPENING = { pot: 'sprout', branch: 'none', moonflower: 'bud', crate: 'full', hammer: 'shed', jar: 0 };

/** The state at the START of day n: day n-1's end with the night's changes. */
export function ledgerStart(n) {
  return { ...(n <= 1 ? OPENING : LEDGER[n - 1]), ...(OVERNIGHT[n] || {}) };
}

/** What the game shows of the ledger now (the harness's ledgerDiff reads it): the jar's count and his pot. */
export function ledgerState(g) {
  return { jar: g.rent ? g.rent.jarCount() : g.prev?.jar || 0, pot: g.m.built.has('fmnPicked') ? 'picked' : g.ledger?.pot };
}
