/** guests.js - day 1's stranger and animal: the Italian cyclist (idle 2, a wave 2) and Tom, the grey tabby cat */
// The cyclist uses CHAR_PAL; Tom has his own key map (TOM_KEYS) of palette greys.
import { PALETTE } from '../../palette.js';
import { paint, column, bob, swap } from './kit.js';

// the cyclist: a white helmet and a jersey in green, white and red, black cycling shorts, white socks, sunglasses
const CYCLIST = [
  '................',
  '......vvvv......',
  '.....GvvvvE.....',
  '....GGvvvvEE....',
  '....zssssssz....',
  '....sggssggs....',
  '....ssssssss....',
  '....sssmmsss....',
  '.....ssssss.....',
  '......ssss......',
  '...GGGvvvvEEE...',
  '...GGGvvvvEEE...',
  '...sGGvvvvEEs...',
  '...s.GvvvvE.s...',
  '...s.GvvvvE.s...',
  '...s.xxxxxx.s...',
  '.....xxxxxx.....',
  '.....xx..xx.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....vv..vv.....',
  '....xxx..xxx....',
  '................',
];
// no sweat drop: a blue pixel under the sunglasses read as a tear
const CYCLIST_IDLE = CYCLIST;
// "Ciao!": the right arm up, the hand waving out and back
const ARM_UP = [...column(12, 12, 15, '.'), [13, 10, 'E'], [13, 11, 'E']];
const WAVE_A = paint(CYCLIST_IDLE, [...ARM_UP, ...column(13, 5, 9, 's')]);
const WAVE_B = paint(CYCLIST_IDLE, [...ARM_UP, ...column(13, 8, 9, 's'), ...column(14, 5, 7, 's')]);

/** The cyclist's actor def (stranger, 4 frames): idle 2 and a looped wave 2, front only. */
export const CYCLIST_DEF = {
  actions: {
    idle: { front: [CYCLIST_IDLE, bob(CYCLIST_IDLE, 16)] },
    wave: { front: [WAVE_A, WAVE_B] },
  },
};

/** Tom's keys: a mid-grey coat, dark tabby stripes, a pale chest, white paws, green eyes, a pink nose. */
export const TOM_KEYS = Object.freeze({
  a: PALETTE.BULB_OFF_D, A: PALETTE.PEG, V: PALETTE.CHAR_V, v: PALETTE.CHAR_V_LC, G: PALETTE.CHAR_G, c: PALETTE.CHAR_C_LC,
});

// Tom sitting, facing us, his tail curled up at his side
const TOM_FRONT = [
  '............',
  '..A.....A...',
  '..aA...Aa...',
  '..aaAAAaa...',
  '..aGaAaGa...',
  '..aaacaaa...',
  '...aVVVa....',
  '..aAVVVAa...',
  '..aaVVVaa.a.',
  '..AaVVVaA.A.',
  '..aaaVaaaaa.',
  '..vv...vv...',
  '............',
];
// Tom side on, facing left, tail up
const TOM_TOP = [
  '..............',
  '.A.A..........',
  '.aAa..........',
  'aGaaa......A..',
  'caaaa......a..',
  '.aaaaAaaAaAa..',
  '..aVaaAaaAaa..',
  '..aVVaaaaaaa..',
];
const tomLegs = (a, b) => [...TOM_TOP, a, b, '..............'];
const TOM_LEFT = tomLegs('...aa....aa...', '...vv....vv...');
const TOM_WALK = [
  tomLegs('..a.a....a.a..', '..v.v....v.v..'),
  TOM_LEFT,
  tomLegs('.a...a..a...a.', '.v...v..v...v.'),
  TOM_LEFT,
];
// curled up asleep
const TOM_NAP = [
  '............',
  '....aAaAa...',
  '..aAaaaaaAa.',
  '.aAaAaaAaaa.',
  '.aaaaaaaaVa.',
  '.AaVVVVVaaa.',
  '..aaaaaaaa..',
  '............',
];
const blink = (g) => swap(g, { G: 'a' });

/** Tom's actor def (animal, 9 frames): idle 2 front and side (a blink), walk 4 side on, asleep curled up. */
export const TOM = {
  keys: TOM_KEYS,
  actions: {
    idle: { front: [TOM_FRONT, blink(TOM_FRONT)], left: [TOM_LEFT, blink(TOM_LEFT)] },
    walk: { left: TOM_WALK },
    nap: { front: [TOM_NAP] },
  },
};

// Duckie: the white crocheted duck plush with a small orange beak and a crooked yellow crown (the sample's DUCK, with
// the notch between the crown points in dark gold, not the outline, so the points do not read as cut apart)
export const DUCK = [
  '..........',
  '......FfF.',
  '....FFFF..',
  '...vvvvv..',
  '..vevvevV.',
  '..vvOOvvV.',
  '..vvvvvvV.',
  '...vvvvV..',
  '...VVVVV..',
  '..........',
];
