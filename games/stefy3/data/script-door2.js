/** script-door2.js - door 2, Haunted delivery (6 December): the steps, the lines and the hints (plain, short English) */
// Same shapes as script-door1.js. Door 2 adds the goal type carry ({ to }: both ends past that share of the route).

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });

export const DOOR2_TEXT = {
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

export const DOOR2_STEPS = [
  {
    id: 'ring',
    lines: [],
    goal: { type: 'answer' },
    intro: SELF('(D.E.L.I.V.E.R. night. I told her: one quick delivery.)'),
    hint: HINT('My laptop is ringing. Press Answer.'),
  },
  {
    id: 'plan',
    lines: [
      S('You started D.E.L.I.V.E.R. without me. Again.'),
      M('Emma, Pumpkin, Andri and Joel are in. You are late.'),
      S('Fine. What are we stealing?'),
      M('A huge crystal angel. Top floor. The van is at the bottom.'),
      S('Dad calls me for dinner soon. Make it quick.'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words to go on.'),
  },
  {
    id: 'carry1',
    teach: 'carry',
    lines: [
      S('Two ends, two of us. Your side moves you. My side moves me.'),
      S('Take turns. If one runs ahead, it bumps. Bumps cost money.'),
    ],
    goal: { type: 'carry', to: 0.3 },
    hint: HINT('Move your mouse on your side, then on mine. Take turns.'),
  },
  {
    id: 'carry2',
    lines: [
      M('There is a ghost on the first floor. Keep away from it.'),
      S('Keep away? It is in the middle of the hall.'),
    ],
    goal: { type: 'carry', to: 0.7 },
    hint: HINT('Keep taking turns. The ghost is just a sheet.'),
  },
  {
    id: 'carry3',
    lines: [
      M('Gold skin. Top hat. The most expensive robot in the lobby.'),
      S('You are the most expensive thing that can fall down stairs.'),
    ],
    goal: { type: 'carry', to: 0.98 },
    hint: HINT('Almost at the van. Take turns, one more time.'),
  },
  {
    id: 'duet',
    lines: [S('Load it into the van. On the beat. Left, right, left, right.')],
    goal: { type: 'duet', bars: 3 },
    assist: S('I will do it. You are hopeless.'),
    after: [AMB('Stefy', 'Loaded. Not terrible. Do not tell Emma.')],
    hint: HINT('Click the glowing side on the beat. Left, right.'),
  },
  {
    id: 'filur',
    lines: [M('Good job, filur.'), S('Filur? What is filur. Is it bad?')],
    goal: { type: 'nickname', half: 'R', nickname: 'filur' },
    hint: HINT('Pick what "filur" means. Three choices. One is right.'),
  },
  {
    id: 'fidus',
    lines: [M('Nice driving, fidus.', 'L'), S('Fidus. Another one. What does it mean?')],
    goal: { type: 'nickname', half: 'R', nickname: 'fidus' },
    hint: HINT('Guess what "fidus" means. Three choices. Pick one.'),
  },
  {
    id: 'rating',
    lines: [],
    goal: { type: 'rating', score: '6/10', verdict: 'The angel has no head. Emma, 0/10.' },
    hint: HINT('Click my verdict. Accept it.'),
  },
  {
    id: 'godnat',
    lines: [S('Go to sleep, Mikkel. Same moon, different haunted house.')],
    goal: { type: 'godnat' },
    after: [SELF('(Godnat. She typed it first. I saw.)')],
    hint: HINT('Press Godnat. Please. I need my sleep.'),
  },
];

// Interrupts: his flat and her desk call while the other end is being carried. One click fixes one; they never block.
export const DOOR2_MISHAPS = [
  {
    id: 'pizza', half: 'L', item: 'doorbell', needs: 'carry-a',
    alert: AMB('Stefy', 'Mikkel. Your pizza is at the door. Ding dong.'),
    fixed: SELF('(Pizza. Hot. Worth it.)'),
    hint: HINT('Your pizza is at the door, Mikkel. Click the door.'),
  },
  {
    id: 'dad', half: 'R', item: 'dad', needs: 'carry-a',
    alert: AMB('Mikkel', 'Stefy, your dad is calling you for dinner.'),
    fixed: AMB('Stefy', 'Coming! ...In ten minutes.'),
    hint: HINT('My dad is calling me. Click my door, Mikkel.'),
  },
  {
    id: 'keyboard', half: 'L', item: 'keyboard', needs: 'carry-b',
    alert: AMB('Stefy', 'Mikkel. Duckie is walking on your keyboard.'),
    fixed: SELF('(Duckie typed "asdfgh". Better than my emails.)'),
    hint: HINT('Duckie is on your keyboard. Click your desk.'),
  },
  {
    id: 'dog', half: 'R', item: 'dog', needs: 'carry-b',
    alert: AMB('Mikkel', 'Stefy, the dog wants out. Look at his face.'),
    fixed: AMB('Stefy', 'Out you go, little thief.'),
    hint: HINT('The dog wants out. Click him, Mikkel.'),
  },
];

export const DOOR2_AMBIENT = [
  { ...AMB('Stefy', 'Careful with my angel. It is worth more than you.'), until: 'duet' },
  { ...AMB('Stefy', 'I can see you running. Slow down. Take turns.'), until: 'duet' },
  AMB('Stefy', 'Emma is screaming. Is that normal?'),
  AMB('Stefy', 'Do not look at the ghost. It looks back.'),
];

// The ghost scares an end that moves near it: money gone, nobody resets.
export const DOOR2_SCARES = [
  AMB('Stefy', 'Boo. Money gone. The ghost took a bite.'),
  AMB('Mikkel', 'Emma ran. Pumpkin, Andri and Joel fell down the stairs.'),
  AMB('Stefy', 'That is not a ghost. That is a tax.'),
];

export const DOOR2_BUMP = AMB('Stefy', 'Clink. One end ran ahead. Take turns.');
