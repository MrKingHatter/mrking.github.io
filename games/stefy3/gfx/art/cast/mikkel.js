/** mikkel.js - Mikkel's frames: 16x30 (the tallest), the sample's front, the back and left, cycles, sit, nap, carry, poses */
// Keys from CHAR_PAL. Right is the left mirrored by the registry.
import { blank, blankRows, paint, column, swap, shift, bob, onto, seat } from './kit.js';

// the sample's MIKKEL_FRONT, exact
export const MIKKEL_FRONT = [
  '................',
  '......yyyy......',
  '.....yyyyyy.....',
  '....yyYyyYyy....',
  '....yssssssy....',
  '....ssssssss....',
  '....gelggleg....',
  '....ssssssss....',
  '....sssmmsss....',
  '.....ssssss.....',
  '......ssss......',
  '...pppCssCppp...',
  '...ppppCCpnnp...',
  '...pppppppnnp...',
  '...s.pppppp.s...',
  '...s.pppppp.s...',
  '...s.pppppp.s...',
  '...s.pppppp.s...',
  '...s.PPPPPP.s...',
  '...s.KKKKKK.s...',
  '.....kkkkkk.....',
  '.....kkkkkk.....',
  '.....kk..kk.....',
  '.....kk..kk.....',
  '.....kk..kk.....',
  '.....kk..kk.....',
  '.....kk..kk.....',
  '.....ZZ..ZZ.....',
  '....ZZZ..ZZZ....',
  '................',
];

// from behind: blond all over the head, the glasses' arms at the ears, no name tag
const MIKKEL_BACK = [
  '................',
  '......yyyy......',
  '.....yyyyyy.....',
  '....yyYyyYyy....',
  '....yyyYyyyy....',
  '....yYyyyYyy....',
  '....gyYyyyYg....',
  '....yyyYyyyy....',
  '....syyyyyys....',
  '.....yyyyyy.....',
  '......ssss......',
  '...pppppppppp...',
  '...pppppppppp...',
  '...pppppppppp...',
  ...MIKKEL_FRONT.slice(14),
];

// facing left: glasses side on, the near arm down the front of the polo
const LEFT_TOP = [
  '................',
  '......yyyy......',
  '.....yyyyyy.....',
  '....yyyYyyYy....',
  '...yyYyyyYyyy...',
  '...ssssyyyYyy...',
  '...geggggsyyy...',
  '..ssssssssyy....',
  '...smsssssy.....',
  '....ssssss......',
  '.....ssss.......',
  '....pppppppp....',
  '....pppppppp....',
  '.....ppPppp.....',
  '.....ppsppp.....',
  '.....ppsppp.....',
  '.....ppsppp.....',
  '.....ppsppp.....',
  '.....PPsPPP.....',
  '.....KKsKKK.....',
  '.....kkkkkk.....',
  '.....kkkkkk.....',
];
const L_STAND = [
  '......kkk.......',
  '......kkk.......',
  '......kkk.......',
  '......kkk.......',
  '......kkk.......',
  '.....ZZZZ.......',
  '....ZZZZZ.......',
  '................',
];
const L_STRIDE = [
  '.....kk..kk.....',
  '.....kk..kk.....',
  '....kk....kk....',
  '....kk....kk....',
  '...kk......kk...',
  '...ZZ......ZZ...',
  '..ZZZ......ZZ...',
  '................',
];
const L_STRIDE2 = [
  '.....kk.kk......',
  '.....kk.kk......',
  '.....kk..kk.....',
  '....kk...kk.....',
  '....kk...kk.....',
  '....ZZ...ZZ.....',
  '...ZZZ...ZZ.....',
  '................',
];
const L_PASS = [
  '......kkkk......',
  '......kk.kk.....',
  '......kk.kk.....',
  '......kk..ZZ....',
  '......kk........',
  '.....ZZZ........',
  '....ZZZZ........',
  '................',
];
const LEFT = onto(LEFT_TOP, 22, L_STAND);

const FOOT_L = [[0, 26, '.....ZZ..kk.....'], [0, 27, '....ZZZ..ZZ.....'], [0, 28, '.........ZZZ....']];
const FOOT_R = [[0, 26, '.....kk..ZZ.....'], [0, 27, '.....ZZ..ZZZ....'], [0, 28, '....ZZZ.........']];
const walkOf = (g) => [g, paint(g, FOOT_L), g, paint(g, FOOT_R)];
const WALK_LEFT = [onto(LEFT_TOP, 22, L_STRIDE), LEFT, onto(LEFT_TOP, 22, L_STRIDE2), onto(LEFT_TOP, 22, L_PASS)];
const idleOf = (g) => [g, bob(g, 21)];

// carry (and lifting her): both arms straight up beside his head
const ARMS_UP = [...column(3, 14, 19, '.'), ...column(12, 14, 19, '.'), ...column(3, 1, 10, 's'), ...column(12, 1, 10, 's')];
const ARM_IN_L = [[7, 14, 'p'], [7, 15, 'p'], [7, 16, 'p'], [7, 17, 'p'], [7, 18, 'P'], [7, 19, 'K']];
const ARMS_UP_L = [...ARM_IN_L, [1, 11, 'ppp'], ...column(1, 1, 10, 's')];
const carryOf = (frames, edits) => frames.map((g) => paint(g, edits));

const SIT_FRONT = seat(MIKKEL_FRONT, 4, 22, ['....kkkkkkkk....', '.....kk..kk.....', '.....ZZ..ZZ.....', blank(16)]);
const SIT_BACK = seat(MIKKEL_BACK, 4, 22, ['.....KKKKKK.....', ...blankRows(16, 3)]);
const SIT_LEFT = seat(LEFT, 4, 21, ['..kkkkkkkkk.....', '..kk............', '..kk............', '.ZZZ............', blank(16)]);
// the nap's little z over his head (cream, outlined by the registry)
const ZZ = [[12, 0, 'www'], [14, 1, 'w'], [13, 2, 'w'], [12, 3, 'www']];

// knocked flat: on his back, head to the left (face down from behind)
const DOWN = [
  '..............................',
  '..yyyy...s....................',
  '.yyYyys..s.......kkkkkkkkZZZ..',
  'yyYlgspppppppppPKkkkkkkkkZZZ..',
  'yYyssmpppppppppPK.............',
  'yyYlgspppppppppPKkkkkkkkkZZZ..',
  '.yyYyys..s.......kkkkkkkkZZZ..',
  '..yyyy...s....................',
  '.........s....................',
  '..............................',
];
const DOWN_BACK = paint(DOWN, [[3, 3, 'yYy'], [3, 4, 'yyY'], [3, 5, 'yYy']]);

// soggy: wet through after the tent went in the sea; flat dark hair, dark polo, drips
const WET = { y: 'Y', p: 'P' };
const SOGGY_FRONT = paint(swap(MIKKEL_FRONT, WET, 1, 17), [[5, 2, 'D'], [9, 3, 'D'], [6, 12, 'D'], [9, 15, 'D']]);
const SOGGY_BACK = paint(swap(MIKKEL_BACK, WET, 1, 17), [[6, 3, 'D'], [9, 5, 'D'], [5, 13, 'D'], [10, 16, 'D']]);
const SOGGY_LEFT = paint(swap(LEFT, WET, 1, 17), [[6, 2, 'D'], [8, 4, 'D'], [7, 12, 'D']]);

// busy: hands together in front of him, at work
const BUSY_FRONT = paint(MIKKEL_FRONT, [...column(3, 14, 19, '.'), ...column(12, 14, 19, '.'),
  [4, 14, 's'], [11, 14, 's'], [5, 15, 's'], [10, 15, 's'], [6, 16, 'ssss']]);
const BUSY_BACK = paint(MIKKEL_BACK, [...column(3, 16, 19, '.'), ...column(12, 16, 19, '.')]);
const BUSY_LEFT = paint(LEFT, [...ARM_IN_L, [2, 15, 'sssss']]);

const WALK = { front: walkOf(MIKKEL_FRONT), back: walkOf(MIKKEL_BACK), left: WALK_LEFT };

/** Mikkel's actor def: cycles (walk 4, idle 2, carry 4), sit, nap, hold and the poses the game asks for. */
export const MIKKEL = {
  actions: {
    idle: { front: idleOf(MIKKEL_FRONT), back: idleOf(MIKKEL_BACK), left: idleOf(LEFT) },
    walk: WALK,
    carry: { front: carryOf(WALK.front, ARMS_UP), back: carryOf(WALK.back, ARMS_UP), left: carryOf(WALK.left, ARMS_UP_L) },
    hold: { front: [paint(MIKKEL_FRONT, ARMS_UP)], back: [paint(MIKKEL_BACK, ARMS_UP)], left: [paint(LEFT, ARMS_UP_L)] },
    sit: { front: [SIT_FRONT], back: [SIT_BACK], left: [SIT_LEFT] },
    // asleep: eyes shut behind the glasses (no pupils), a small mouth, the head tipped, a little z (as Stefy's)
    nap: {
      front: [paint(shift(paint(swap(SIT_FRONT, { e: 'l' }, 4, 14), [[7, 12, 's']]), 4, 14, 1), ZZ)],
      back: [paint(shift(SIT_BACK, 4, 14, 1), ZZ)],
      left: [paint(shift(swap(SIT_LEFT, { e: 'l' }, 4, 14), 4, 14, -1), ZZ)],
    },
    down: { front: [DOWN], back: [DOWN_BACK], left: [DOWN] },
    soggy: { front: [SOGGY_FRONT], back: [SOGGY_BACK], left: [SOGGY_LEFT] },
    busy: { front: [BUSY_FRONT], back: [BUSY_BACK], left: [BUSY_LEFT] },
  },
};
