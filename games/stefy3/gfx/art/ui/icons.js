/** icons.js - ui grids: the day 1 need and thing icons, the faces of the day 1 cast, the faces-row arrow and the heart */
// Ports of the sample's 5x5 ICON_* and 10x10 FACE_* style: CHAR_PAL keys plus a few extra palette keys (UI_KEYS);
// icons and faces are drawn without an outline, as in the sample's face chip and need bubble.
import { CHAR_PAL, PALETTE } from '../../palette.js';

/** CHAR_PAL plus keys for the ui: sign paint, pine greens, wood, metal, bulbs, oleander pinks, the moon, the panel. */
export const UI_KEYS = Object.freeze({
  ...CHAR_PAL,
  T: PALETTE.T1, t: PALETTE.T3, o: PALETTE.INTERIOR,
  '1': PALETTE.G2, '2': PALETTE.G3, '3': PALETTE.G4,
  '6': PALETTE.W0, '7': PALETTE.W1, '8': PALETTE.W2,
  a: PALETTE.ST1, A: PALETTE.ST2,
  i: PALETTE.BULB, I: PALETTE.LAMP,
  U: PALETTE.OL_PINK, Q: PALETTE.OL_DARK, N: PALETTE.OL_LIGHT,
  M: PALETTE.MOON, S: PALETTE.MOON_CRATER, '#': PALETTE.UI_PANEL,
});

/** Need and thing icons by lower-case name (the objects' `icon` and the jobs' `need`), plus the sample's three. */
export const ICONS = {
  // needs of day 1: C, Lights, Pine, Tent, Talk, Shower
  c: ['.TTT.', 'T....', 'T....', 'T....', '.ttt.'],
  lights: ['Z...Z', 'IZZZI', 'i.I.i', '..i..'],
  pine: ['..2..', '.223.', '22233', '..8..', '..8..'],
  tent: ['..T..', '.TTt.', '.Tot.', 'Toott', 'Toott'],
  talk: ['.xxx.', 'xvvvx', 'xvvvx', '.xxx.', '.x...'],
  shower: ['.aaa.', 'aAAAa', 'D.D.D', '.D.D.', 'D.d.D'],
  // things of day 1 (the C and the tent are above): the ladder, the wrench, Emma's chair, the hidden flower; the sign
  ladder: ['K...K', 'KkkkK', 'K...K', 'KkkkK', 'K...K'],
  wrench: ['.a.a.', '.aaa.', '..a..', '..a..', '..A..'],
  chair: ['D....', 'D....', 'DDDDd', 'k...k', 'k...k'],
  flower: ['.U.U.', 'UUFUU', '.UQU.', '..2..', '.22..'],
  sign: ['66666', '6x.x6', '67776', '..7..', '..7..'],
  // the HUD: stars, the bag, the heart; and the sample's own three
  star: ['..F..', 'FFFFF', '.FFF.', '.FfF.', 'F...F'],
  drop: ['..D..', '.DDD.', 'DDDDD', 'DdDDD', '.ddd.'],
  hammer: ['KKKK.', 'KKKK.', '.k...', '.k...', '.k...'],
  bag: ['.zzz.', 'z...z', 'jjjjj', 'jjjjj', 'zzzzz'],
  heart: ['.U.U.', 'UUUUU', 'UUUUQ', '.UUQ.', '..Q..'],
  // the stars chip's third star (Round 16 C): the two of them hand in hand, her (dark hair, blue) and him (blond, purple)
  together: ['.h...y.', '.s...s.', 'BBs.spp', '.BsssP.', '.B...p.', '.b...n.'],
};

/** The day 1 cast's face chips (10 x 10), the sample's FACE_* style; also the bubble faces (Round 16 E). */
export const FACES = {
  stefy: [
    '..hHHHHh..',
    '.hHjHHjHh.',
    'hHssssssHh',
    'Hsessssesh',
    'Hcssssssch',
    'hHssmmssHh',
    '.hHssssHh.',
    '..hHssHh..',
    '.BBBBBBBB.',
    '.BbBBBBbB.',
  ],
  mikkel: [
    '..yyyyyy..',
    '.yYyyyyYy.',
    '.yssssssy.',
    '.gllggllg.',
    '.ssssssss.',
    '.sssmmsss.',
    '..ssssss..',
    '...ssss...',
    '.pPppppnp.',
    '.pppppppp.',
  ],
  emma: [
    '..rrrrrr..',
    '.rRqrrqRr.',
    'rRuuuuuuRr',
    'rueuuuueur',
    'qRuuuuuuRq',
    'rRuummuuRr',
    'rqRuuuuRqr',
    'rRqRuuRqRr',
    'qRxxxxxxRq',
    'rRxxxxxxRr',
  ],
  // the Italian cyclist: white helmet with the green and red flag stripes, sunglasses, the tricolore jersey
  cyclist: [
    '...vvvv...',
    '..GvvvvE..',
    '.GGvvvvEE.',
    '.zssssssz.',
    '.sggssggs.',
    '.ssssssss.',
    '..sssmms..',
    '...ssss...',
    '.GGvvvvEE.',
    '.GGvvvvEE.',
  ],
};

/** The faces-row arrow (a guest off screen): pointing right and down-right; the rest are these turned. */
const ARROW_R = ['..Q..', '..QQ.', 'QQQQQ', '..QQ.', '..Q..'];
const ARROW_DR = ['Q....', '.Q..Q', '..Q.Q', '...QQ', '.QQQQ'];

/** A grid turned a quarter clockwise. */
export function turn(grid) {
  const h = grid.length;
  const w = grid[0].length;
  const out = [];
  for (let x = 0; x < w; x++) {
    let row = '';
    for (let y = h - 1; y >= 0; y--) row += grid[y][x];
    out.push(row);
  }
  return out;
}

/** The 8 arrows by direction index: 0 right, 1 down-right, 2 down, ... 7 up-right (screen y grows down). */
export function arrowGrids() {
  const out = new Array(8);
  let r = ARROW_R;
  let d = ARROW_DR;
  for (let k = 0; k < 4; k++) {
    out[2 * k] = r;
    out[2 * k + 1] = d;
    r = turn(r);
    d = turn(d);
  }
  return out;
}

/** The title's heart (7 x 6), two beats. */
export const HEART = [
  ['.UU.UU.', 'UNUUUUQ', 'UUUUUUQ', '.UUUUQ.', '..UUQ..', '...Q...'],
  ['.......', '.UU.UU.', '.NUUUQ.', '..UUQ..', '...Q...', '.......'],
];
