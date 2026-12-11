/** animals.js - the animals after Tom (gate 5: 8-16 px): Charmie, the seagull, the boar, a crab, a lizard, a frog, butterflies, fireflies */
// Keys from CHAR_PAL. Side-on frames face left (right is mirrored by the registry); flying and diving frames face us.
import { swap } from './kit.js';

// Charmie: Liiv's little white dog (the storm dog under the pillow, day 4), sitting facing us, and side on; brown floppy
// ears, a dark nose and a tail up, no pink (blind P2-full-27: the round pink-white one read as a piglet)
const CHARMIE_FRONT = [
  '..........',
  '..vvvvvv..',
  '.RvvvvvvR.',
  'RRvevvevRR',
  'RRvvvvvvRR',
  '.R.veev.R.',
  '..vvvvvv..',
  '.vvvvvvvvV',
  '.vvVvvVvvV',
  '..vV..Vv..',
  '..........',
];
const CHARMIE_TOP = [
  '............',
  '............',
  '..vvR.....V.',
  '.vevRR....V.',
  'evvvvRvvvvV.',
  '..vvvvvvvvv.',
  '..vVvRRvVv..',
];
const dogLegs = (a) => [...CHARMIE_TOP, a, '............'];
const CHARMIE_LEFT = dogLegs('..vv....vv..');
const blinkDog = (g) => swap(g, { e: 'v' }, 3, 3);

/** Charmie (8 frames): idle front and side (a blink), walk 4 side on. */
export const CHARMIE = {
  actions: {
    idle: { front: [CHARMIE_FRONT, swap(CHARMIE_FRONT, { e: 'v' }, 3, 3)], left: [CHARMIE_LEFT, blinkDog(CHARMIE_LEFT)] },
    walk: { left: [dogLegs('..v.v..v.v..'), CHARMIE_LEFT, dogLegs('...vv..vv...'), CHARMIE_LEFT] },
  },
};

// the seagull (he steals things for his roof stash): flying at us, diving, standing side on
const GULL_FLY = [
  ['X..............X', 'XV............VX', '.VV..........VV.', '..VVVvvvvvvVVV..', '.....vevvev.....', '......vFFv......'],
  ['................', 'XX............XX', '.VVV........VVV.', '...VVvvvvvvVV...', '.....vevvev.....', '......vFFv......'],
  ['................', '................', 'XVVVVVvvvvVVVVVX', '.XXVVvvvvvvVVXX.', '.....vevvev.....', '......vFFv......'],
  ['................', '................', '....VVvvvvVV....', '..VVVvvvvvvVVV..', '.XVV.vevvev.VVX.', 'XX....vFFv....XX'],
];
const GULL_DIVE = [
  ['X........X', 'XV......VX', '.VV....VV.', '..VVvvVV..', '...vvvv...', '...vvvv...', '...evve...', '....FF....', '..........'],
  ['..........', '..X....X..', '..XV..VX..', '...VVVV...', '...vvvv...', '...vvvv...', '...evve...', '....FF....', '..........'],
  ['..........', '..X....X..', '..XV..VX..', '...VVVV...', '...vvvv...', '...vvvv...', '...evve...', '...OFFO...', '...O..O...'],
];
const GULL_STAND = [
  '............',
  '..vv........',
  '.vevv.......',
  'FFvvv.......',
  '..vvvvVVV...',
  '..vvvvVVXXX.',
  '...vvvvVVX..',
  '....vvvv....',
  '.....O.O....',
  '....OO.OO...',
  '............',
];

/** The seagull (9 frames): fly 4 and dive 3 facing us, stand 2 side on (a blink). */
export const SEAGULL = {
  actions: {
    fly: { front: GULL_FLY },
    dive: { front: GULL_DIVE },
    stand: { left: [GULL_STAND, swap(GULL_STAND, { e: 'v' })] },
    idle: { left: [GULL_STAND, swap(GULL_STAND, { e: 'v' })] },
  },
};

// the boar (day 6, at the bins in the dark): side on, bristly back, a tusk
const BOAR_TOP = [
  '................',
  '.....RZRZRZR....',
  '...RKKKKKKKKKR..',
  '..KeKKKKKKKKKKR.',
  'cKKKKKKKKKKKKKK.',
  'ccvKKkkkkkkKKK..',
  '..KKkkkkkkkKK...',
];
const boar = (a, b) => [...BOAR_TOP, a.replace(/Z/g, 'K'), b, '................'];
const BOAR_STAND = boar('...ZZ....ZZ.....', '...ZZ....ZZ.....');
const BOAR_A = boar('...ZZ...ZZ......', '..ZZ.....ZZ.....');
const BOAR_B = boar('....ZZ...ZZ.....', '....ZZ....ZZ....');
const dust = (g) => g.map((r, y) => (y === 7 ? r.slice(0, 13) + 'WW.' : y === 6 ? r.slice(0, 13) + 'W..' : r));

/** The boar (10 frames): walk 4, paw 2 (a front hoof scraping), charge 2 (dust behind), side on. */
export const BOAR = {
  actions: {
    idle: { left: [BOAR_STAND] },
    walk: { left: [BOAR_STAND, BOAR_A, BOAR_STAND, BOAR_B] },
    paw: { left: [boar('..ZZ.....ZZ.....', '.........ZZ.....'), BOAR_STAND] },
    charge: { left: [dust(BOAR_A), dust(BOAR_B)] },
  },
};

const CRAB = (legs) => ['.e......e.', '.E......E.', 'EE.EEEE.EE', 'EEEEEEEEEE', '.mEEEEEEm.', legs, '..........'];
/** A crab on the beach (2 frames): walking sideways. */
export const CRAB_DEF = { actions: { idle: { front: [CRAB('.m.m..m.m.')] }, walk: { front: [CRAB('.m.m..m.m.'), CRAB('.mm....mm.')] } } };

/** A lizard on the warm rocks (2 frames, from above): still, then a flick of the tail. */
export const LIZARD = {
  actions: {
    idle: {
      front: [
        ['..P...P.....', '.GGGGGGGG...', 'eGGGGGGGGGGG', '.GGGGGGGG...', '..P...P.....'],
        ['..P...P.....', '.GGGGGGGGGG.', 'eGGGGGGGGG..', '.GGGGGGGG...', '..P...P.....'],
      ],
    },
  },
};

const FROG_SIT = ['..........', '..........', '.GG....GG.', 'GeGGGGGGeG', 'GGGGGGGGGG', '.GCCCCCCG.', 'GGG....GGG', '..........'];
const FROG_HOP = ['.GG....GG.', 'GeGGGGGGeG', 'GGGGGGGGGG', '.GCCCCCCG.', '.G......G.', '.G......G.', 'GG......GG', '..........'];
/** A frog by the stream (2 frames): sitting, then the hop. */
export const FROG = { actions: { idle: { front: [FROG_SIT] }, hop: { front: [FROG_SIT, FROG_HOP] } } };

/** Two butterflies (2 frames): wings open, then closed (a living detail over the flowers). */
export const BUTTERFLIES = {
  frames: [
    ['LL.LL.......', 'LLxLL.......', '.LxL...yy.yy', '.......yyxyy', '........yxy.'],
    ['..L.........', '.LxL........', '..x.....y...', '.......yxy..', '........x...'],
  ],
};

/** Fireflies (2 frames, no outline): a few warm dots that swap (the scene adds their light at dusk and night). */
export const FIREFLIES = {
  outline: null,
  frames: [
    ['.F.......', '.....y...', '.........', '..y....F.', '.........', '....F....'],
    ['.y.......', '.....F...', '.........', '..F....y.', '.........', '....y....'],
  ],
};
