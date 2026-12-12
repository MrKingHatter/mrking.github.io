/** strangers.js - the thirteen strangers after the cyclist (gate 3's guests, invented): front idle 2, a looped action 2 */
// Clearly generic, each with one clear prop. Heads come from a few shared styles (hair 7, hair shade 8, a cap 9), bodies
// from folk.js. Ids are the guests' own (the art list's stranger2..14 slots, renamed).
import { column } from './kit.js';
import { stranger } from './folk.js';
import { wave } from './friends.js';

const HEADS = {
  short: ['.....777777.....', '....77777777....', '....78ssss87....', '....ssssssss....', '....sesssses....', '....ssssssss....',
    '....sssmmsss....', '.....ssssss.....', '......ssss......'],
  long: ['.....777777.....', '....77777777....', '...778ssss877...', '...7ssssssss7...', '...7sesssses7...', '...7ssssssss7...',
    '...7sssmmsss7...', '...77ssssss77...', '...77.ssss.77...'],
  bald: ['......ssss......', '.....ssssss.....', '....8ssssss8....', '....8ssssss8....', '....sesssses....', '....ssssssss....',
    '....sssmmsss....', '.....ssssss.....', '......ssss......'],
  bun: ['.......77.......', '.....777777.....', '....78ssss87....', '....ssssssss....', '....sesssses....', '....ssssssss....',
    '....sssmmsss....', '.....ssssss.....', '......ssss......'],
  cap: ['.....999999.....', '....99999999....', '...9999999999...', '....78ssss87....', '....sesssses....', '....ssssssss....',
    '....sssmmsss....', '.....ssssss.....', '......ssss......'],
  kid: ['.....777777.....', '....77777777....', '....7ssssss7....', '....sesssses....', '....ssssssss....', '....sssmmsss....',
    '.....ssssss.....', '......ssss......'],
};

function paint2(grid, edits) {
  const g = grid.map((r) => r.split(''));
  for (const [x, y, s] of edits) for (let i = 0; i < s.length; i++) if (s[i] !== '_' && g[y] && x + i < 16) g[y][x + i] = s[i];
  return g.map((r) => r.join(''));
}

const make = (name, h, style, keys, loop, more = {}) => stranger({ name, h, head: { front: HEADS[style] }, keys, loop, ...more });
const ARM_R = (bt, tl = 8) => column(12, bt + 2, bt + tl - 2, '.');

// cards in both hands at the chest, one card lifted on the second frame
const cards = (g, bt) => [0, 1].map((k) => paint2(g, [[6, bt + 2, 'vEvv'], [6, bt + 3, 'vvvv'], [5, bt + 4, 'ssssss'], ...(k ? [[8, bt + 1, 'v']] : [])]));
// a mug at the right hand, raised to the mouth on the second frame
const mug = (g, bt) => [paint2(g, [[13, bt + 4, 'vv'], [13, bt + 5, 'vv']]), paint2(g, [...ARM_R(bt), [12, bt - 2, 'v'], [12, bt - 1, 'v'], ...column(13, bt - 1, bt + 1, 's')])];

const STRANGERS = {
  // the German family's kid (sandcastle kids, day 2): digging with a spade
  germanKid: make('germanKid', 20, 'kid', { 1: 'O', 2: 'E', 3: 's', 4: 'd', 5: 'b', 6: 'v', 7: 'y', 8: 'Y' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [...column(13, bt + 1 + k, bt + 4 + k, 'K'), [12, bt + 5 + k, 'VVV']])), { torso: 6 }),
  // the Dutch couple with the camper van (day 2): him with his coffee, her waving
  dutchMan: make('dutchMan', 27, 'bald', { 1: 'O', 2: 'E', 3: 's', 4: 'K', 5: 'Z', 6: 'z', 8: 'W' }, mug),
  dutchWoman: make('dutchWoman', 25, 'bun', { 1: 'v', 2: 'O', 3: 's', 4: 'd', 5: 'b', 6: 'O', 7: 'y', 8: 'Y' }, (g, bt) => wave(g, bt)),
  // the quiet fisherman (day 2): a rod up, the tip dipping
  fisherman: make('fisherman', 26, 'cap', { 1: 'K', 2: 'Z', 3: 's', 4: 'X', 5: 'x', 6: 'Z', 7: 'X', 8: 'x', 9: 'G' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [...column(13, bt - 6, bt + 5, 'K'), [14 - k, bt - 7, 'K'], [14 - k, bt - 8 + k * 2, 'V']]))),
  // the old Italian couple (day 3) who play cards all day
  nonno: make('nonno', 25, 'bald', { 1: 'W', 2: 'K', 3: 's', 4: 'K', 5: 'Z', 6: 'R', 8: 'V' }, cards),
  nonna: make('nonna', 23, 'bun', { 1: 'G', 2: 'P', 3: 's', 4: 's', 5: 's', 6: 'R', 7: 'V', 8: 'V' }, cards, { torso: 7, skirt: 2 }),
  // the backpacker in a sling chair (day 3): reading, a page turning
  backpacker: make('backpacker', 26, 'short', { 1: 'G', 2: 'K', 3: 's', 4: 'K', 5: 'Z', 6: 'Z', 7: 'R', 8: 'r' }, (g, bt) => [
    paint2(g, [[5, bt + 2, 'EEvvEE'], [5, bt + 3, 'EvvvvE'], [4, bt + 4, 'ss____ss']]),
    paint2(g, [[5, bt + 2, 'EEv_EE'], [5, bt + 3, 'Evvv_E'], [8, bt + 1, 'v'], [4, bt + 4, 'ss____ss']]),
  ]),
  // the yoga lady (day 4; the storm ruins her calm): arms up, then hands together
  yogaLady: make('yogaLady', 25, 'bun', { 1: 'p', 2: 'P', 3: 's', 4: 'x', 5: 'X', 6: 's', 7: 'H', 8: 'h' }, (g, bt) => {
    const down = [...column(3, bt + 2, bt + 6, '.'), ...column(12, bt + 2, bt + 6, '.')];
    return [
      paint2(g, [...down, ...column(3, bt - 7, bt - 1, 's'), ...column(12, bt - 7, bt - 1, 's')]),
      paint2(g, [...down, ...column(3, bt - 4, bt - 1, 's'), ...column(12, bt - 4, bt - 1, 's'), [4, bt - 5, 's'], [11, bt - 5, 's'],
        [5, bt - 6, 's'], [10, bt - 6, 's'], [6, bt - 7, 'ssss']]),
    ];
  }),
  // the French guest (day 5): a striped top, a baguette under the arm
  frenchGuest: make('frenchGuest', 26, 'short', { 1: 'v', 2: 'b', 3: 'v', 4: 'X', 5: 'x', 6: 'Z', 7: 'r', 8: 'R' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [...column(13, bt - 2 - k, bt + 5 - k, 'Y'), [13, bt - 3 - k, 'y']])), {
    over: { front: (bt) => [[4, bt + 1, 'bbbbbbbb'], [5, bt + 3, 'bbbbbb'], [5, bt + 5, 'bbbbbb']] },
  }),
  // the two teenagers with a guitar (day 5): strumming
  teen: make('teen', 24, 'long', { 1: 'X', 2: 'x', 3: 'X', 4: 'd', 5: 'b', 6: 'v', 7: 'H', 8: 'h' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [[4, bt + 3, '__qqq___'], [3, bt + 4, 'qqqRqqqKKKK'], [3, bt + 5, '_qqqqq'], [7 + k, bt + 3 + k, 's']])), { torso: 7 }),
  // the Danish family's dad (day 5; his Danish, her face): a small flag waving
  danishDad: make('danishDad', 28, 'short', { 1: 'E', 2: 'm', 3: 's', 4: 'd', 5: 'b', 6: 'z', 7: 'y', 8: 'Y' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [...column(13, bt - 4, bt + 5, 'K'), [14, bt - 4 + k, 'EE'], [14, bt - 3 + k, 'vv'], [14, bt - 2 + k, 'EE']]))),
  // the lady crocheting on her deckchair (day 6; Stefy judges her stitches): the hook going in and out
  crochetLady: make('crochetLady', 24, 'bun', { 1: 'c', 2: 'm', 3: 'c', 4: 's', 5: 's', 6: 'R', 7: 'q', 8: 'r' }, (g, bt) => [0, 1].map((k) =>
    paint2(g, [[5, bt + 3, 'sDDDs'], [6, bt + 4, 'DdD'], [9 + k, bt + 2 - k, 'V']])), { torso: 7, skirt: 3 }),
  // the stargazer (day 6): binoculars down, then up at the eyes
  stargazer: make('stargazer', 26, 'cap', { 1: 'X', 2: 'x', 3: 'X', 4: 'K', 5: 'Z', 6: 'Z', 7: 'R', 8: 'r', 9: 'P' }, (g, bt) => [
    paint2(g, [[6, bt + 2, 'xxxx'], [6, bt + 3, 'x__x']]),
    paint2(g, [[5, bt - 5, 'xxxxxx'], [5, bt - 4, 'xx__xx'], ...column(4, bt - 4, bt + 1, 'X'), ...column(11, bt - 4, bt + 1, 'X'),
      ...column(3, bt + 2, bt + 6, '.'), ...column(12, bt + 2, bt + 6, '.')]),
  ]),
};

export { STRANGERS };
