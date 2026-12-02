/** script-door4.js - door 4, The summit (18 December): the steps, the lines and the hints (plain, short English) */
// Same shapes as script-door2.js. Door 4 adds the goal type climb ({ to }: both climbers on that ledge or higher)
// and Italian lines with a late English subtitle ({ sub }: shown SUBTITLE_LAG_S after the line).

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });
const IT = (speaker, text, sub) => ({ speaker, kind: 'say', text, sub, at: 'R' });

export const DOOR4_TEXT = {
  answer: 'Answer',
  godnat: 'Godnat',
  ask: 'Ask Stefy',
  phone: nick => `Godmorgen, ${nick}`,
  godnatText: nick => `Godnat, ${nick}`,
  ratingTitle: 'Stefy rates tonight',
  badge: '!',
  km: km => `${km} km`,
  duetGo: 'On the beat!',
  duetReady: 'Ready...',
};

export const DOOR4_STEPS = [
  {
    id: 'ring',
    lines: [],
    goal: { type: 'answer' },
    intro: SELF('(P.E.A.K.Y. night. One mountain, one rope, Stefy on the other end.)'),
    hint: HINT('My laptop is ringing. Press Answer. Then climb.'),
  },
  {
    id: 'plan',
    lines: [
      S('A mountain? In December? You hate the cold.'),
      M('There is a giant Christmas tree on the top. We put the star on it.'),
      S('Who is "we"? Emma cannot climb stairs.'),
      M('Emma, Pumpkin, Andri, Joel. And you. You are on my rope.'),
      S('Fine. If you fall, I let go.'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words to go on.'),
  },
  {
    id: 'climb1',
    teach: 'rope',
    lines: [
      S('Roped together. Your side moves you. My side moves me.'),
      S('One climbs, one holds. Rest on the ledges. The rock eats stamina.'),
    ],
    goal: { type: 'climb', to: 2 },
    hint: HINT('Move your mouse right on your side, then on mine. Stop on a ledge.'),
  },
  {
    id: 'italian',
    lines: [
      IT('Andri', 'Stefy, il tuo amico si arrampica come un frigorifero.', 'Stefy, your friend climbs like a fridge.'),
      IT('Stefy', 'Lo so. Ma è un frigorifero ricco.', 'I know. But he is a rich fridge.'),
      IT('Andri', 'E perché ti guarda così?', 'And why does he look at you like that?'),
      IT('Stefy', 'Perché sono bellissima. Ovvio.', 'Because I am beautiful. Obviously.'),
      SELF('(The subtitles are late. I knew "frigorifero" anyway. It is me.)'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click our words. We are only saying nice things. Mostly.'),
  },
  {
    id: 'climb2',
    lines: [
      M('Joel is in shorts. In the snow.', 'L'),
      S('Finland is not a real place. Climb.'),
    ],
    goal: { type: 'climb', to: 4 },
    hint: HINT('Take turns. Climb to the next ledge, then let me climb.'),
  },
  {
    id: 'climb3',
    lines: [
      S('Remember who held the rope. Me. I did.'),
      M('Most expensive boots in the shop. Not for climbing, it turns out.', 'L'),
    ],
    goal: { type: 'climb', to: 5 },
    hint: HINT('The top, Mikkel. The tree. Take turns, one more time.'),
  },
  {
    id: 'duet',
    lines: [S('The star. Up it goes, on the beat. Left, right, left, right.')],
    goal: { type: 'duet', bars: 3 },
    assist: S('I will put it up. You are hopeless.'),
    after: [AMB('Stefy', 'Fireworks! Even my brother looked up.')],
    hint: HINT('Click the glowing side on the beat. Left, right.'),
  },
  {
    id: 'putte',
    lines: [M('We did it, putte.'), S('Putte? What is putte. Be careful.')],
    goal: { type: 'nickname', half: 'R', nickname: 'putte' },
    hint: HINT('Pick what "putte" means. Three choices. One is right.'),
  },
  {
    id: 'smukke',
    lines: [M('Nice star, smukke.', 'L'), S('Smukke. Another one. What does it mean?')],
    goal: { type: 'nickname', half: 'R', nickname: 'smukke' },
    hint: HINT('Guess what "smukke" means. Three choices. Pick one.'),
  },
  {
    id: 'rating',
    lines: [],
    goal: { type: 'rating', score: '7/10', verdict: 'I carried you. Literally.' },
    hint: HINT('Click my verdict. Accept it.'),
  },
  {
    id: 'godnat',
    lines: [S('Go to sleep, Mikkel. Same moon. Very big mountain.')],
    goal: { type: 'godnat' },
    after: [SELF('(Godnat. My legs hurt from a game. Worth it.)')],
    hint: HINT('Press Godnat. Please. I need my sleep.'),
  },
];

// Interrupts: real life in the strips while the other one climbs. One click fixes one; they never block the climb.
export const DOOR4_MISHAPS = [
  {
    id: 'radiator', half: 'L', item: 'radiator', needs: 'rope-a',
    alert: AMB('Stefy', 'Mikkel. You are blue. Your fancy radiator is off.'),
    fixed: SELF('(Most expensive radiator in Denmark. One kick. Warm.)'),
    hint: HINT('Your radiator is off, Mikkel. Click it. Kick it.'),
  },
  {
    id: 'brother', half: 'R', item: 'tv', needs: 'rope-a',
    alert: AMB('Mikkel', 'Stefy, your brother wants the TV. He is pointing at it.'),
    fixed: AMB('Stefy', 'Ten minutes, then it is yours. Go away.'),
    hint: HINT('My brother wants the TV. Click the TV, Mikkel.'),
  },
  {
    id: 'dog', half: 'R', item: 'dog', needs: 'rope-b',
    alert: AMB('Mikkel', 'Stefy, the dog wants out. He is sitting on your foot.'),
    fixed: AMB('Stefy', 'Out you go. Do not eat the snow.'),
    hint: HINT('The dog wants out. Click him, Mikkel.'),
  },
];

export const DOOR4_AMBIENT = [
  AMB('Stefy', 'Pumpkin ate the sandwiches. All of them. He says sorry with his mouth full.'),
  AMB('Stefy', 'Joel says the snow is "fresh". He is in shorts.'),
  AMB('Stefy', 'Emma is being carried. Again. She says it is a plan.'),
  AMB('Stefy', 'Andri says your knot is ugly. I agree.'),
];

// A slip: he drops to the last ledge, she holds the rope (and says so for the rest of the game).
export const DOOR4_SLIP = [
  AMB('Stefy', 'Got you! I am holding the rope. You owe me forever.'),
  SELF('(She held me. She will say it until Christmas. Fair.)'),
];

// Zero stamina on the rock: a slide to the last ledge, never further.
export const DOOR4_SLIDE = AMB('Stefy', 'No stamina. You slid to the ledge. Rest, then climb.');
