/** friends.js - the seven friends after Emma (gate 5 sizes and looks): walk 4 and idle 2 each way, their own action */
// Built by folk.js from a drawn head per facing. Looks are Mikkel's (gate 3, 20:29-20:33); Ollie and the unknown
// details are drawn neutral. Right is the left mirrored by the registry.
import { column } from './kit.js';
import { folk } from './folk.js';

/** A wave of the right arm (her or his left as we see it): the arm up beside the head, the hand out and back. */
export function wave(g, bt, k = 's', tl = 8) {
  const down = column(12, bt + 2, bt + tl - 2, '.');
  return [
    paint2(g, [...down, [13, bt, k], [13, bt + 1, k], ...column(13, bt - 5, bt - 1, 's')]),
    paint2(g, [...down, [13, bt, k], [13, bt + 1, k], ...column(13, bt - 2, bt - 1, 's'), ...column(14, bt - 5, bt - 3, 's')]),
  ];
}

function paint2(grid, edits) {
  const g = grid.map((r) => r.split(''));
  for (const [x, y, s] of edits) for (let i = 0; i < s.length; i++) if (s[i] !== '_') g[y][x + i] = s[i];
  return g.map((r) => r.join(''));
}

// Joel: a grey beanie (very little hair), a short red beard, a green hoodie; his crocheted penguin (day 2, job 10)
const JOEL = folk({
  name: 'joel', h: 26,
  head: {
    front: ['......XXXX......', '.....XXXXXX.....', '....XXXXXXXX....', '....xxxxxxxx....', '....ssssssss....',
      '....sesssses....', '....ssssssss....', '....EssmmssE....', '....EEEEEEEE....', '.....EEqqEE.....'],
    back: ['......XXXX......', '.....XXXXXX.....', '....XXXXXXXX....', '....xxxxxxxx....', '....ssssssss....',
      '....ssssssss....', '....ssssssss....', '....EssssssE....', '....EEssssEE....', '.....EssssE.....'],
    left: ['......XXXX......', '.....XXXXXX.....', '....XXXXXXXX....', '....xxxxxxxx....', '...sssssssss....',
      '...sesssssss....', '..ssssssssss....', '...EmEEEsssss...', '...EEEEEEsss....', '....EEEEEs......'],
  },
  keys: { 1: 'G', 2: 'P', 3: 'G', 4: 'd', 5: 'b', 6: 'W' },
  poses: (g, bt) => ({
    penguin: [0, 1].map((k) => paint2(g, [
      [6, bt + 1 - k, '_xx_'], [6, bt + 2 - k, 'xvvx'], [6, bt + 3 - k, 'xOvx'], [6, bt + 4 - k, 'xvvx'], [6, bt + 5 - k, 'sOOs'],
    ])),
  }),
});

// Ollie: fair, plain, classic Scandinavian (drawn neutral until Mikkel describes him): a khaki tee, denim shorts
const OLLIE = folk({
  name: 'ollie', h: 27,
  head: {
    front: ['......wwww......', '.....wwwwww.....', '....wwWwwWww....', '....wWssssWw....', '....ssssssss....',
      '....sesssses....', '....ssssssss....', '....sssmmsss....', '.....ssssss.....', '......ssss......'],
    back: ['......wwww......', '.....wwwwww.....', '....wwWwwWww....', '....wwwWwwww....', '....wWwwwWww....',
      '....wwwwwwww....', '....swwWwwws....', '....sswwwwss....', '.....ssssss.....', '......ssss......'],
    left: ['......wwww......', '.....wwwwwww....', '....wwWwwWwww...', '...ssssswwWww...', '...sesssswww....',
      '..sssssssww.....', '...smssssss.....', '....sssssss.....', '.....ssss.......', '.....ssss.......'],
  },
  keys: { 1: 'K', 2: 'Z', 3: 's', 4: 'd', 5: 'b', 6: 'z' },
  poses: (g, bt) => ({ wave: wave(g, bt) }),
});

// Andri: semi-long straight black hair, big glasses, a lilac dress; her phone with the translate app (day 2)
const ANDRI = folk({
  name: 'andri', h: 23, torso: 6, skirt: 3,
  head: {
    front: ['.....hhhhhh.....', '....hHHHHHHh....', '...hHHHHHHHHh...', '...hHssssssHh...', '...hgeggggegh...',
      '...hggssssggh...', '...hHssmmssHh...', '...hH.ssss.Hh...'],
    back: ['.....hhhhhh.....', '....hHHHHHHh....', '...hHHHhHHHHh...', '...hHHhHHhHHh...', '...hHhHHHhHHh...',
      '...hHHHhHHhHh...', '...hgHHHHHHgh...', '...hHHhHHHhHh...'],
    left: ['.....hhhhhh.....', '....hHHHHHHh....', '...hHHHHHHHHh...', '..sssssHHHHHh...', '..ggegHHHHHHh...',
      '.ssssssHHHHHh...', '..smsssHHHHHh...', '...sssshHHHHh...'],
  },
  keys: { 1: 'L', 2: 'g', 3: 's', 4: 's', 5: 's', 6: 'g' },
  over: {
    front: (bt) => [[3, bt, 'hH'], [11, bt, 'Hh'], [3, bt + 1, 'hH'], [11, bt + 1, 'Hh'], [3, bt + 2, 'h'], [12, bt + 2, 'h'], [5, bt + 5, '111111']],
    back: (bt) => [[3, bt, 'hHHhHHHhHh'], [4, bt + 1, 'hHHHhHHh'], [5, bt + 2, 'hHHhHH'], [5, bt + 5, '111111']],
    left: (bt) => [[9, bt, 'HHHh'], [9, bt + 1, 'HHh'], [9, bt + 2, 'Hh'], [5, bt + 5, '111111']],
  },
  poses: (g, bt) => ({
    phone: ['l', 'D'].map((sc) => paint2(g, [[7, bt + 1, 'xx'], [7, bt + 2, sc + 'x'], [7, bt + 3, 'ss']])),
  }),
});

// Ricky: slicked hair, sunglasses, an open white shirt (a gold chain), black trousers; grill tongs (a joke, no job)
const RICKY = folk({
  name: 'ricky', h: 26,
  head: {
    front: ['......HHHH......', '.....HjjHHH.....', '....HHHHjjHH....', '....HHssssHH....', '....xxxxxxxx....',
      '....sxxssxxs....', '....ssssssss....', '....sssmmsss....', '.....ssssss.....', '......ssss......'],
    back: ['......HHHH......', '.....HjjHHH.....', '....HHHHjjHH....', '....HHHjjHHH....', '....HHHHHHHH....',
      '....xHHHHHHx....', '....sHHHHHHs....', '....sHHHHHHs....', '.....ssssss.....', '......ssss......'],
    left: ['......HHHH......', '.....HjjHHHH....', '....HHHHjjHHH...', '...ssssHHHHH....', '...xxxxxsHHH....',
      '..sxxsssssHH....', '...ssssssss.....', '...smssssss.....', '....ssssss......', '.....ssss.......'],
  },
  keys: { 1: 'v', 2: 'V', 3: 'v', 4: 'x', 5: 'X', 6: 'R' },
  over: { front: (bt) => [[7, bt, 'ss'], [7, bt + 1, 'FF'], [7, bt + 2, 'ss'], [7, bt + 3, 'ss']] },
  poses: (g, bt) => ({
    tongs: ['VV', 'V'].map((tip) => paint2(g, [...column(13, bt + 2, bt + 6, 'V'), [13, bt + 1, tip]])),
  }),
});

// brambuska: short dark hair and a beard, glasses, a teal shirt
const BRAMBUSKA = folk({
  name: 'brambuska', h: 27,
  head: {
    front: ['......RRRR......', '.....RrRRrR.....', '....RRRRRRRR....', '....RssssssR....', '....gegssgeg....',
      '....ssssssss....', '....RssmmssR....', '....RRRRRRRR....', '.....RRRRRR.....', '......ssss......'],
    back: ['......RRRR......', '.....RrRRrR.....', '....RRRRRRRR....', '....RRrRRrRR....', '....gRRRRRRg....',
      '....RRRRRRRR....', '....sRRRRRRs....', '....RssssssR....', '.....RssssR.....', '......ssss......'],
    left: ['......RRRR......', '.....RrRRrRR....', '....RRRRRRRRR...', '...ssssRRRRR....', '...ggegsRRRR....',
      '..sssssssRR.....', '...RRmRRssss....', '...RRRRRRss.....', '....RRRRss......', '.....ssss.......'],
  },
  keys: { 1: 'P', 2: 'p', 3: 'P', 4: 'X', 5: 'x', 6: 'Z' },
  poses: (g, bt) => ({
    mug: [0, 1].map((k) => paint2(g, [[13, bt + 4, 'vv'], [13, bt + 5, 'vv'], ...(k ? [[14, bt + 3, 'V']] : [[13, bt + 3, 'V']])])),
  }),
});

// Liiv: straight light-brown hair, big glasses with a transparent frame, a mint tee; Charmie in her arms
const LIIV = folk({
  name: 'liiv', h: 26,
  head: {
    front: ['.....qqqqqq.....', '....qqrqqrqq....', '...qqqqqqqqqq...', '...qrssssssrq...', '...qVeVssVeVq...',
      '...qssssssssq...', '...qsssmmsssq...', '...qq.ssss.qq...'],
    back: ['.....qqqqqq.....', '....qqrqqrqq....', '...qqqqqqqqqq...', '...qqrqqqrqqq...', '...VqqqqqqqqV...',
      '...qqqrqqqrqq...', '...qqqqqqqqqq...', '...qqrqqqqrqq...'],
    left: ['.....qqqqqq.....', '....qqrqqrqq....', '...qqqqqqqqqq...', '..sssssqqqqqq...', '..VeVVsqqrqqq...',
      '.sssssssqqqqq...', '..smssssqqqqq...', '...sssssqqqq....'],
  },
  keys: { 1: 'C', 2: 'V', 3: 's', 4: 'k', 5: 'K', 6: 'Z' },
  over: {
    front: (bt) => [[3, bt, 'qq'], [11, bt, 'qq'], [3, bt + 1, 'q'], [12, bt + 1, 'q']],
    back: (bt) => [[3, bt, 'qqqqqqqqqq'], [4, bt + 1, 'qqrqqqrq']],
    left: (bt) => [[9, bt, 'qqq'], [9, bt + 1, 'qq']],
  },
  poses: (g, bt) => ({
    charmie: [0, 1].map((k) => paint2(g, [
      [5, bt + 1, '_v__v_'], [5, bt + 2, 'VevveV'], [5, bt + 3, 'vvvevv'], [5, bt + 4, 'svvvvs'], [11, bt + 3 - k, 'v'],
    ])),
  }),
});

// Ju: not tall, medium-long wavy brown hair, a rust top
const JU = folk({
  name: 'ju', h: 23, torso: 6,
  head: {
    front: ['.....rrrrrr.....', '....rRqrrqRr....', '...rRqRrrRqRr...', '...rqssssssqr...', '...Rsesssseqr...',
      '...qssssssssR...', '...RqssmmssqR...', '...rR.ssss.Rr...'],
    back: ['.....rrrrrr.....', '....rRqrrqRr....', '...rRqRrrRqRr...', '...rqRrqRrqRr...', '...RrqRrqRrqR...',
      '...rRrqRrqRrr...', '...qRrRqrRqRq...', '...rqRrqRrRqr...'],
    left: ['.....rrrrrr.....', '....rRqrrqRr....', '...rRqRrrRqRr...', '..ssssrqRrqRr...', '..sessRrqRrqR...',
      '.sssssssRrqRr...', '..smsssRrqRr....', '...sssRrqRr.....'],
  },
  keys: { 1: 'E', 2: 'R', 3: 's', 4: 'd', 5: 'b', 6: 'z' },
  over: {
    front: (bt) => [[3, bt, 'rq'], [11, bt, 'qr'], [3, bt + 1, 'R'], [12, bt + 1, 'R']],
    back: (bt) => [[3, bt, 'rRqrRqRrqR'], [4, bt + 1, 'qRrqRrRq']],
    left: (bt) => [[9, bt, 'RqRr'], [9, bt + 1, 'qRr']],
  },
  poses: (g, bt) => ({ wave: wave(g, bt, 'E', 6) }),
});

/** The friends' actor defs by person id. */
export const FRIENDS = { joel: JOEL, ollie: OLLIE, andri: ANDRI, ricky: RICKY, brambuska: BRAMBUSKA, liiv: LIIV, ju: JU };

