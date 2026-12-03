/** emma.js - Emma's frames (friend): 16x27, the sample's front, the back and left; walk 4 and idle 2 each way, sitting */
// Keys from CHAR_PAL. Right is the left mirrored by the registry. Day 1 she arrives, waits by her pine, sits on her chair.
import { blank, paint, bob, onto, seat } from './kit.js';

// the sample's EMMA_FRONT, exact
export const EMMA_FRONT = [
  '................',
  '.....rrrrrr.....',
  '....rRqrrqRr....',
  '...rRqRrqRrRr...',
  '...rquuuuuuqr...',
  '..rRqueuueuqRr..',
  '..rqRuuuuuuRqr..',
  '..rRquummuuqRr..',
  '..qRrRuuuurrRq..',
  '..rRqRruurRqRr..',
  '..rqRrxxxxrRqr..',
  '..rRqXxxxxXqRr..',
  '..qRrxxxxxxrRq..',
  '..rqRxxXXxxRqr..',
  '..rRqxxxxxxqRr..',
  '...rRxxxxxxRr...',
  '...qruxxxxurq...',
  '.....xxxxxx.....',
  '....xxxxxxxx....',
  '....XxxxxxxX....',
  '.....XX..XX.....',
  '.....XX..XX.....',
  '.....XX..XX.....',
  '.....XX..XX.....',
  '.....xx..xx.....',
  '....xxx..xxx....',
  '................',
];

// from behind: the long curls down to her waist, her hands at her sides
const EMMA_BACK = [
  '................',
  '.....rrrrrr.....',
  '....rRqrrqRr....',
  '...rRqRrqRrRr...',
  '...rqRrqRrqRr...',
  '..rRqRrqRrRqRr..',
  '..rqRrRqrRqRqr..',
  '..rRqRrRqRrqRr..',
  '..qRrRqrRqRrRq..',
  '..rRqRrqRrRqRr..',
  '..rqRrRqrRqRqr..',
  '..rRqRrRqRrqRr..',
  '..qRrRqrRqRrRq..',
  '..rqRrqRrRqrRr..',
  '..rRqRrqRrRqRr..',
  '...rRqrRqRrRr...',
  '...qruRqrRurq...',
  ...EMMA_FRONT.slice(17),
];

// facing left: her face at the front, the curls falling down her back, the near arm in a black sleeve
const LEFT_TOP = [
  '................',
  '.....rrrrrr.....',
  '....rRqrrqRr....',
  '...rqRrqRrRqr...',
  '...ruuuqRrqRr...',
  '..uueuuRqrRqRr..',
  '..uuuuurRqRqRr..',
  '...uumuqRrqRrq..',
  '...uuuRrqRrRqr..',
  '....uurRqRrqRr..',
  '....xxxxRrRqRr..',
  '....xxxxxqRrRq..',
  '....xxXxxRqRr...',
  '....xxXxxrRqr...',
  '....xxXxxqRr....',
  '....xxXxxrq.....',
  '....xxXxxr......',
  '....xxuxxx......',
  '...xxxxxxxx.....',
  '...XxxxxxxX.....',
];
const L_STAND = [
  '.....XXX........',
  '.....XXX........',
  '.....XXX........',
  '.....XXX........',
  '.....xxx........',
  '....xxxx........',
  '................',
];
const L_STRIDE = [
  '.....XX.XX......',
  '....XX...XX.....',
  '....XX...XX.....',
  '...XX.....XX....',
  '...xx.....xx....',
  '..xxx.....xx....',
  '................',
];
const L_STRIDE2 = [
  '.....XX.XX......',
  '.....XX.XX......',
  '....XX...XX.....',
  '....XX...XX.....',
  '....xx...xx.....',
  '...xxx...xx.....',
  '................',
];
const L_PASS = [
  '.....XXXX.......',
  '.....XX.XX......',
  '.....XX.xx......',
  '.....XX.........',
  '.....xx.........',
  '....xxx.........',
  '................',
];
const LEFT = onto(LEFT_TOP, 20, L_STAND);

const FOOT_L = [[0, 24, '....xxx..xx.....'], [0, 25, '.........xxx....']];
const FOOT_R = [[0, 24, '.....xx..xxx....'], [0, 25, '....xxx.........']];
const walkOf = (g) => [g, paint(g, FOOT_L), g, paint(g, FOOT_R)];
const idleOf = (g) => [g, bob(g, 13)];

/** Emma's actor def (20 frames): walk and idle in three drawn directions, sitting on her chair front and side. */
export const EMMA = {
  actions: {
    idle: { front: idleOf(EMMA_FRONT), back: idleOf(EMMA_BACK), left: idleOf(LEFT) },
    walk: {
      front: walkOf(EMMA_FRONT),
      back: walkOf(EMMA_BACK),
      left: [onto(LEFT_TOP, 20, L_STRIDE), LEFT, onto(LEFT_TOP, 20, L_STRIDE2), onto(LEFT_TOP, 20, L_PASS)],
    },
    sit: {
      front: [seat(EMMA_FRONT, 4, 20, ['.....XX..XX.....', '....xxx..xxx....', blank(16)])],
      left: [seat(LEFT, 4, 19, ['..XXXXXXXx......', '..XX............', '.xxx............', blank(16)])],
    },
  },
};
