/** script-door1.js - door 1, Bake-off (1 December): the steps, the lines and the hints (plain, short English) */
// Line: { speaker, kind: 'self' | 'say' | 'hint' | 'ambient', text, at?: 'L' | 'R' } (at = the half that shows it;
// default: the speaker's own half). Steps run in order; each shows its needed lines, then waits for its goal.
// Goal types: answer, hover, collect, show, use, wheel, nickname, duet, parcel, rating, godnat.

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });

export const DOOR1_TEXT = {
  answer: 'Answer',
  godnat: 'Godnat',
  ask: 'Ask Stefy',
  phone: 'Godmorgen, søde',
  godnatText: 'Godnat, søde',
  ratingTitle: 'Stefy rates tonight',
  badge: '!',
  duetGo: 'On the beat!',
  duetReady: 'Ready...',
};

export const DOOR1_STEPS = [
  {
    id: 'ring',
    lines: [],
    goal: { type: 'answer' },
    intro: SELF('(This morning I texted "Godmorgen, søde". Read. No answer. Normal.)'),
    hint: HINT('My laptop is ringing, genius. Press Answer.'),
  },
  {
    id: 'cancel',
    lines: [
      S('What. I am busy. Also, Christmas is cancelled.'),
      M('Cancelled? By who?'),
      S('By me. I have to study. So stop calling.'),
      M('Then we do Christmas together, apart.'),
      M('One thing every call, until Christmas Eve.'),
      S('...Fine. But I get to be mean to you on camera.'),
      SELF('(She said yes. Stefy said yes. I will not smile.)'),
      S('Stop smiling. What is tonight?'),
      M('Cookies. I make pebernødder. You make yours.'),
      S('Baci di dama. Piedmont cookies. It means "lady\'s kisses".'),
      SELF('(Kisses.)'),
      S('It\'s a COOKIE, Mikkel. Calm down.'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words to go on. Reading is hard for you, I know.'),
  },
  {
    id: 'sideRight',
    teach: 'side',
    lines: [S('Rules. Mouse on your side: you play you. Now move it to my side. Go.')],
    goal: { type: 'hover', half: 'R' },
    hint: HINT('Move your mouse to my side. The warm side. The better side.'),
  },
  {
    id: 'sideLeft',
    lines: [S('See? Now you play me. Already better. Go back to your sad kitchen.')],
    goal: { type: 'hover', half: 'L' },
    after: [AMB('Mikkel', '(It\'s not sad. It\'s Danish.)')],
    hint: HINT('Back to your side. The cold one. Go.'),
  },
  {
    id: 'gatherDK',
    teach: 'click',
    lines: [S('Click a thing to use it.', 'L'), S('Get your flour, butter and sugar. And turn on your oven.', 'L')],
    goal: { type: 'collect', half: 'L', items: ['flourDK', 'butterDK', 'sugarDK', 'oven'] },
    react: {
      oven: SELF('(The most expensive oven in Denmark. Forty buttons. I pressed one.)'),
    },
    hint: HINT('Flour, butter, sugar, oven. Click them. In YOUR kitchen, Mikkel.'),
  },
  {
    id: 'gatherIT',
    lines: [S('My turn. Come to my side. Get my flour, sugar, eggs, hazelnuts.')],
    goal: { type: 'collect', half: 'R', items: ['flourIT', 'sugarIT', 'eggsIT', 'nutsIT'] },
    react: {
      nutsIT: AMB('Stefy', 'Empty. My dad ate the hazelnuts. Of course he did.'),
    },
    hint: HINT('My side. My flour, my sugar, my eggs, my hazelnut bag. Click.'),
  },
  {
    id: 'show',
    teach: 'camera',
    lines: [S('Do you have hazelnuts? Show me.', 'L'), S('Drag the bag into your camera box. The dashed one.', 'L')],
    goal: { type: 'show', half: 'L', item: 'nutsDK' },
    hint: HINT('Drag your hazelnut bag into your camera box. Hold, move, let go.'),
  },
  {
    id: 'cupboard',
    lines: [S('That bag. I know that bag. Wait. My dad\'s cupboard.')],
    goal: { type: 'use', half: 'R', item: 'cupboard' },
    after: [
      AMB('Stefy', 'Same bag. At the back. Since 2019, maybe. Still good. Probably.'),
    ],
    hint: HINT('My dad\'s cupboard, bottom right. Click it. I can\'t look, apparently.'),
  },
  {
    id: 'thanks',
    teach: 'wheel',
    lines: [S('Now say it. The wheel: pick an answer. They are all bad. It\'s you.', 'L')],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Thank you, Stefy.', reply: S('Better. You can be trained.', 'L') },
        { text: 'You\'re welcome.', reply: S('You\'re welcome? I found them. You held a bag.', 'L') },
        { text: 'I\'m basically a hero.', reply: S('You\'re basically a man with a bag.', 'L') },
      ],
    },
    hint: HINT('Pick an answer on the wheel. Any. They are all you.'),
  },
  {
    id: 'mus',
    lines: [M('Okay, mus. Mix your dough.', 'L'), S('Mus? What is mus. Is it bad?')],
    goal: { type: 'nickname', half: 'R', nickname: 'mus' },
    hint: HINT('Pick what "mus" means. Three choices. One is right. Guess.'),
  },
  {
    id: 'duet',
    teach: 'duet',
    lines: [S('Now we roll the dough balls. To the music.', 'L'), S('Left, right, left, right. Even you can count to two.', 'L')],
    goal: { type: 'duet', bars: 3 },
    assist: S('I\'ll do it. You\'re hopeless.', 'L'),
    after: [AMB('Stefy', 'Okay. Not terrible. Into the oven.')],
    hint: HINT('Click the glowing side on the beat. Left, right. Like walking.'),
  },
  {
    id: 'sode',
    lines: [M('They look good, søde.', 'R'), S('Søde? Another one. What does it mean?')],
    goal: { type: 'nickname', half: 'R', nickname: 'søde' },
    hint: HINT('Guess what "søde" means. Three choices. Pick one.'),
  },
  {
    id: 'parcel',
    lines: [M('I\'ll send you some pebernødder. In the post. Click the parcel.', 'L')],
    goal: { type: 'parcel', half: 'L', parcel: 'pebernodder' },
    after: [AMB('Stefy', 'Gravel, by post. Wonderful. Thank you, I guess.')],
    hint: HINT('Click the parcel on your side. Send me your gravel.'),
  },
  {
    id: 'rating',
    lines: [],
    goal: { type: 'rating', score: '3/10', verdict: 'Your cookies are gravel. Your face is fine.' },
    hint: HINT('Click my verdict. Accept it.'),
  },
  {
    id: 'godnat',
    lines: [S('Go to sleep, Mikkel. Same moon, different kitchen.', 'L')],
    goal: { type: 'godnat' },
    after: [SELF('(Godnat, søde. She smiled first. I saw it.)')],
    hint: HINT('Press Godnat. Please. I need my sleep.'),
  },
];

// Mikkel left alone is a disaster: these are his half's mishaps (fixed with one click on the item).
export const DOOR1_MISHAPS = [
  {
    id: 'smoke', half: 'L', item: 'oven', needs: 'oven',
    alert: AMB('Stefy', 'Something is burning. Yours. Obviously.'),
    fixed: SELF('(250 was not degrees. It was the grill. Forty buttons, Stefy.)'),
    hint: HINT('Your oven is smoking, Mikkel. Your side. Click it.'),
  },
  {
    id: 'duckie', half: 'L', item: 'bowlDK', needs: 'flourDK',
    alert: AMB('Stefy', 'Mikkel. Duckie just fell in your dough.'),
    fixed: SELF('(Duckie is fine. Covered in dough. Judging me.)'),
    hint: HINT('Duckie is in your dough. Save him. Click your bowl.'),
  },
];

// Stefy left alone is competent and mean: she gets on with it and insults him while she waits.
export const DOOR1_AMBIENT = [
  { ...AMB('Stefy', 'I\'m already mixing. You\'re still looking at butter.'), until: 'duet' },
  { ...AMB('Stefy', 'My dough is perfect. Yours is a crime.'), until: 'duet' },
  AMB('Stefy', 'I can see you, you know. You\'re making the face.'),
  { ...AMB('Stefy', 'Tick tock, Mikkel. My cookies won\'t bully themselves.'), until: 'duet' },
];

// A click on a thing that is not part of the current step.
export const DOOR1_IDLE_CLICKS = {
  cupboard: AMB('Stefy', 'My dad\'s cupboard. Nothing in there. Only secrets.'),
  oven: SELF('(Forty buttons. I am scared of thirty-nine.)'),
  parcel: AMB('Stefy', 'You want to post me something? Bake first.'),
};
