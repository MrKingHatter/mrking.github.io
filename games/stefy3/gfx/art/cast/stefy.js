/** stefy.js - Stefy's frames: 16x25, the sample's front and left walk, the back, cycles, sit, nap, carry and her poses */
// Keys from CHAR_PAL plus the light string and the pine (STEFY_KEYS). Right is the left mirrored by the registry.
import { CHAR_PAL, PALETTE } from '../../palette.js';
import { blank, blankRows, paint, column, over, swap, shift, bob, raise, onto, seat } from './kit.js';

/** CHAR_PAL with her disaster props: 1 the string-light wire, 6 and 7 the pine's needles. */
export const STEFY_KEYS = Object.freeze({ ...CHAR_PAL, 1: PALETTE.WIRE, 6: PALETTE.G3, 7: PALETTE.G2 });

// the sample's STEFY_FRONT, exact
export const STEFY_FRONT = [
  '................',
  '....hh.hhh.hh...',
  '...hHjhHjHhHjh..',
  '..hHjHHHjHHHjHh.',
  '.hHjHHssssjHjHh.',
  '.hHHHsessesHHjh.',
  '.jHHHcsssscHHHh.',
  '.hHjHHsmmsHHjHh.',
  '.hHjHHHssHHHjHh.',
  '.hjHBBBBBBBBHjh.',
  '.hHBBBBBBBBBBHh.',
  '..hsBBBBBBBBsh..',
  '...s.BBBBBB.s...',
  '...s.bBBBBb.s...',
  '...s.bbbbbb.s...',
  '...swwwwwwwws...',
  '....wwwWWwww....',
  '....www..www....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....zz..zz.....',
  '................',
];

// the sample's STEFY_WALK_L, exact (the stride frame of the left walk)
export const STEFY_WALK_L = [
  '................',
  '.....hh.hhh.hh..',
  '....hHjhHjHhHjh.',
  '...hHHjHHHjHHjh.',
  '..hjHHHHjHHjHHh.',
  '..hHssHHjHHHjHh.',
  '..hsessHHjHHHjh.',
  '..hsscsHjHHHjHh.',
  '..hsmsHHHjHHHh..',
  '..hHssHHjHHHjh..',
  '...hBBBBBBHjHh..',
  '....BBBBBBBHjh..',
  '....BBBBbBBhh...',
  '.....BBBbB......',
  '.....bbbsb......',
  '....wwwwww......',
  '....wwwwww......',
  '....ww..ww......',
  '....ss...ss.....',
  '....ss...ss.....',
  '...ss.....ss....',
  '...ss.....ss....',
  '...ss.....ss....',
  '..zzz.....zz....',
  '................',
];

// from behind: the curls cover the head and fall over the shoulders and down her back
const STEFY_BACK = [
  '................',
  '....hh.hhh.hh...',
  '...hHjhHjHhHjh..',
  '..hHjHHHjHHHjHh.',
  '.hHjHHjHHHjHjHh.',
  '.hHHjHHHjHHHHjh.',
  '.jHHHjHHHHjHHHh.',
  '.hHjHHHjHHHjjHh.',
  '.hHjHjHHHjHHjHh.',
  '.hjHHjHHjHHjHjh.',
  '.hHBBhHjjHhBBHh.',
  '..hsBBBhhBBBsh..',
  '...s.BBBBBB.s...',
  '...s.bBBBBb.s...',
  '...s.bbbbbb.s...',
  '...swwwwwwwws...',
  '....wwwWWwww....',
  '....www..www....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....zz..zz.....',
  '................',
];

// the left view's legs (rows 17-24): standing, a short stride, passing with the back foot up
// (the sample's stride is STEFY_WALK_L itself, frame 0 of WALK_LEFT)
const L_STAND = [
  '....wwwwww......',
  '.....sss........',
  '.....sss........',
  '.....sss........',
  '.....sss........',
  '.....sss........',
  '....zzzz........',
  '................',
];
const L_STRIDE2 = [
  '....ww..ww......',
  '.....ss.ss......',
  '.....ss.ss......',
  '....ss...ss.....',
  '....ss...ss.....',
  '....ss...ss.....',
  '...zzz...zz.....',
  '................',
];
const L_PASS = [
  '....wwwwww......',
  '.....ssss.......',
  '.....ss.ss......',
  '.....ss.zz......',
  '.....ss.........',
  '.....ss.........',
  '....zzz.........',
  '................',
];

const LEFT = onto(STEFY_WALK_L, 17, L_STAND);

// front and back walk: contact, left foot up, contact, right foot up
const FOOT_L = [[0, 22, '.....zz..ss.....'], [0, 23, '.........zz.....']];
const FOOT_R = [[0, 22, '.....ss..zz.....'], [0, 23, '.....zz.........']];
const walkOf = (g) => [g, paint(g, FOOT_L), g, paint(g, FOOT_R)];
const WALK_LEFT = [STEFY_WALK_L, LEFT, onto(STEFY_WALK_L, 17, L_STRIDE2), onto(STEFY_WALK_L, 17, L_PASS)];
const idleOf = (g) => [g, bob(g, 16)];

// carry: the arms go up over her head to hold an end (an overlay on the walk)
const ARMS_UP = [...column(3, 12, 15, '.'), ...column(12, 12, 15, '.'), ...column(2, 2, 11, 's'), ...column(13, 2, 11, 's')];
const ARMS_UP_L = [[8, 12, 'B'], [8, 13, 'B'], [8, 14, 'b'], ...column(1, 2, 9, 's'), [1, 10, 'sss']];
const carryOf = (frames, edits) => frames.map((g) => paint(g, edits));

// sit: the body lowered 4 px onto a seat
const SIT_FRONT = seat(STEFY_FRONT, 4, 17, ['....ssssssss....', '.....ss..ss.....', '.....zz..zz.....', blank(16)]);
const SIT_BACK = seat(STEFY_BACK, 4, 17, ['....wwwwwwww....', ...blankRows(16, 3)]);
const SIT_LEFT = seat(LEFT, 4, 16, ['..wwwwwwww......', '..ss............', '..ss............', '.zzz............', blank(16)]);

// nap: asleep where she sits, eyes shut (a short dash each), the head tipped, a little z over her head
const ZZ = [[12, 0, 'www'], [14, 1, 'w'], [13, 2, 'w'], [12, 3, 'www']];
const NAP_FRONT = paint(shift(paint(SIT_FRONT, [[5, 9, 'ee'], [9, 9, 'ee'], [7, 11, 's']]), 4, 12, 1), ZZ);
const NAP_BACK = paint(shift(SIT_BACK, 4, 12, 1), ZZ);
const NAP_LEFT = paint(shift(paint(SIT_LEFT, [[3, 10, 'ee']]), 4, 13, -1), ZZ);

// lifted: arms out, feet off the ground
const ARMS_OUT = [...column(3, 12, 15, '.'), ...column(12, 12, 15, '.'), [1, 11, 'ss'], [13, 11, 'ss'], [1, 10, 's'], [14, 10, 's']];
const ARMS_OUT_L = [[8, 12, 'B'], [8, 13, 'B'], [8, 14, 'b'], [1, 11, 'sss'], [1, 10, 's']];

// knocked down: flat on her back (face down from behind), head to the left
const DOWN = [
  '........................',
  '..hhjhh..s..............',
  '.hHjHHjh.s.....wwsssszz.',
  'hHjsesHhBBBBBBBwwsssszz.',
  'hHjssmHhBBBBBBBww.......',
  'hHjsesHhBBBBBBBwwsssszz.',
  '.hHjHHjhBBBBBBBwwsssszz.',
  '..hhjhh..s..............',
  '.........s..............',
  '........................',
];
const DOWN_BACK = paint(DOWN, [[3, 3, 'HjH'], [3, 4, 'jHh'], [3, 5, 'HjH']]);

// wrapped: the string lights wound round her, arms pinned, one loop over her mouth
const LIGHTS = {
  10: '1F11O11D11L11F11',
  12: '11O11L11F11D11O1',
  14: '1L11F11O11D11L11',
  16: '11D11O11F11L11D1',
};
const wrap = (g, mouth) => Object.entries(LIGHTS).reduce((acc, [y, p]) => over(acc, +y, p), paint(g, mouth));
const WRAPPED_FRONT = wrap(STEFY_FRONT, [[5, 7, '1D11F1']]);
const WRAPPED_BACK = wrap(STEFY_BACK, []);
const WRAPPED_LEFT = wrap(LEFT, [[2, 8, '11F1']]);

// stuck: up in the pine, hands gripping above her head, a branch across her
const branch = (g) => paint(g, [[1, 13, '76776776776776'], [1, 14, '66666666666666'], [1, 12, '7'], [14, 15, '7']]);
const STUCK_FRONT = branch(raise(paint(STEFY_FRONT, ARMS_UP), 5));
const STUCK_BACK = branch(raise(paint(STEFY_BACK, ARMS_UP), 5));
const STUCK_LEFT = branch(raise(paint(LEFT, ARMS_UP_L), 5));

// soaked: a wet (darker) top and shorts, drips in the hair, curls springing out everywhere
const WET = { B: 'b', w: 'W' };
const CURLS = [[4, 0, 'h'], [8, 0, 'h'], [12, 0, 'h'], [0, 4, 'h'], [15, 5, 'h'], [0, 7, 'h'], [15, 8, 'h'], [0, 10, 'h'],
  [1, 11, 'h'], [14, 11, 'h'], [3, 3, 'D'], [11, 4, 'D'], [6, 2, 'D'], [13, 7, 'D']];
const CURLS_L = [[5, 0, 'h'], [9, 0, 'h'], [13, 0, 'h'], [15, 2, 'h'], [1, 4, 'h'], [15, 4, 'h'], [1, 6, 'h'], [15, 6, 'h'],
  [1, 8, 'h'], [14, 9, 'h'], [6, 2, 'D'], [11, 4, 'D'], [9, 7, 'D']];
const SOAKED_FRONT = paint(swap(STEFY_FRONT, WET, 9, 17), CURLS);
const SOAKED_BACK = paint(swap(STEFY_BACK, WET, 9, 17), CURLS);
const SOAKED_LEFT = paint(swap(LEFT, WET, 10, 17), CURLS_L);

const WALK = { front: walkOf(STEFY_FRONT), back: walkOf(STEFY_BACK), left: WALK_LEFT };
const IDLE = { front: idleOf(STEFY_FRONT), back: idleOf(STEFY_BACK), left: idleOf(LEFT) };

/** Stefy's actor def: cycles (walk 4, idle 2, carry 4), sit, nap, hold and the poses the game asks for. */
export const STEFY = {
  keys: STEFY_KEYS,
  actions: {
    idle: IDLE,
    walk: WALK,
    carry: { front: carryOf(WALK.front, ARMS_UP), back: carryOf(WALK.back, ARMS_UP), left: carryOf(WALK.left, ARMS_UP_L) },
    hold: { front: [paint(STEFY_FRONT, ARMS_UP)], back: [paint(STEFY_BACK, ARMS_UP)], left: [paint(LEFT, ARMS_UP_L)] },
    sit: { front: [SIT_FRONT], back: [SIT_BACK], left: [SIT_LEFT] },
    nap: { front: [NAP_FRONT], back: [NAP_BACK], left: [NAP_LEFT] },
    lifted: {
      front: [raise(paint(STEFY_FRONT, ARMS_OUT), 4)],
      back: [raise(paint(STEFY_BACK, ARMS_OUT), 4)],
      left: [raise(paint(LEFT, ARMS_OUT_L), 4)],
    },
    down: { front: [DOWN], back: [DOWN_BACK], left: [DOWN] },
    wrapped: { front: [WRAPPED_FRONT], back: [WRAPPED_BACK], left: [WRAPPED_LEFT] },
    stuck: { front: [STUCK_FRONT], back: [STUCK_BACK], left: [STUCK_LEFT] },
    soaked: { front: [SOAKED_FRONT], back: [SOAKED_BACK], left: [SOAKED_LEFT] },
  },
};
