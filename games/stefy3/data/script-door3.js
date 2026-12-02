/** script-door3.js - door 3, Lights and hearts (mid-December): the steps, the lines and the hints (plain, short English) */
// Line: { speaker, kind: 'self' | 'say' | 'hint' | 'ambient', text, at?: 'L' | 'R' } (at = the half that shows it;
// default: the speaker's own half). Steps run in order; each shows its needed lines, then waits for its goal.
// Goal types: answer, wheel, point, open, nickname, duet, parcel, rating, godnat, talk. `power` switches the power
// at the start of a step; `sets` is a flag the step raises when its goal is met.

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });

export const DOOR3_TEXT = {
  answer: 'Answer',
  godnat: 'Godnat',
  ask: 'Ask Stefy',
  phone: nick => `Godmorgen, ${nick}`,
  godnatText: nick => `Godnat, ${nick}`,
  ratingTitle: 'Stefy rates tonight',
  badge: '!',
  duetGo: 'On the beat!',
  duetReady: 'Ready...',
};

export const DOOR3_STEPS = [
  {
    id: 'ring',
    lines: [],
    goal: { type: 'answer' },
    intro: SELF('(Storm outside. The forecast says the power will go. I have one candle.)'),
    hint: HINT('My laptop is ringing. You know the button by now.'),
  },
  {
    id: 'storm',
    power: 'off',
    lines: [
      S('You look like a cave. Are you in a cave?'),
      M('Storm. The power is out. I have one Advent candle.', 'L'),
      S('Romantic. Now make me a heart.'),
      M('Paper hearts for the window. Julehjerter. Red and white strips.', 'L'),
      S('Weaving. You. In the dark. I need to see this.'),
      SELF('(I can\'t tell which strip is red. They are both grey.)'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words to go on. Even in the dark.'),
  },
  {
    id: 'colours',
    lines: [S('Both grey? I can see your strips on camera. I\'ll tell you the colours.')],
    goal: {
      type: 'wheel', half: 'R',
      options: [
        { text: 'Left red, right white.', reply: M('Left red, right white. It works. Wow.', 'R') },
        { text: 'Red on top. No crying.', reply: M('Red on top. I\'m not crying. It\'s the candle.', 'R') },
        { text: 'Guess. You\'re good.', reply: M('Guess? Fine. It\'s a heart. Mostly.', 'R') },
      ],
    },
    sets: 'colours',
    after: [AMB('Stefy', 'Look at that. A heart. Grey, but a heart.')],
    hint: HINT('Pick what to tell him. They are all mean. It\'s me.'),
  },
  {
    id: 'sheep',
    teach: 'point',
    lines: [
      S('My turn. My presepe. Mary, Joseph, the manger. Wait.', 'R'),
      S('My sheep is gone. The dog.', 'R'),
      M('I see your camera. I think I see it.', 'L'),
      S('I look right at the dog\'s bed. Nothing there. Where?', 'R'),
      M('On my screen, in the picture. Click on the sheep.', 'L'),
    ],
    goal: { type: 'point' },
    sets: 'sheep',
    after: [S('My sheep. In the dog\'s bed. Dog. DOG. Give it back.', 'R')],
    hint: HINT('Click the sheep in the picture on his side. Not on mine. I can\'t see it.'),
  },
  {
    id: 'parcel',
    lines: [S('A parcel. From Denmark. It rattles.', 'R')],
    goal: { type: 'open', item: 'parcel' },
    sets: 'opened',
    after: [S('Crumbs. It\'s all crumbs. Gravel. Good gravel.', 'R')],
    hint: HINT('Click the parcel on my floor. Yes, yours. Open it.'),
  },
  {
    id: 'musling',
    lines: [M('You ate the crumbs. Musling.', 'L'), S('Musling? Now what is that.')],
    goal: { type: 'nickname', half: 'R', nickname: 'musling' },
    hint: HINT('Guess what "musling" means. Three choices.'),
  },
  {
    id: 'lights',
    power: 'on',
    lines: [
      S('The power is back. Your lights are back.'),
      M('Fairy lights. Switch them on with me. On the beat.', 'L'),
      S('Left, right. Like the cookies. Don\'t ruin it.'),
    ],
    goal: { type: 'duet', bars: 3 },
    sets: 'lights',
    assist: S('I\'ll do it. You\'re hopeless.', 'L'),
    after: [AMB('Stefy', 'Okay. Pretty. Don\'t tell anyone I said that.')],
    hint: HINT('Click the glowing side on the beat. Left, right.'),
  },
  {
    id: 'pusling',
    lines: [M('They look good, pusling.', 'R'), S('Another one. What does it mean?')],
    goal: { type: 'nickname', half: 'R', nickname: 'pusling' },
    hint: HINT('Guess what "pusling" means. Three choices.'),
  },
  {
    id: 'rating',
    lines: [],
    goal: { type: 'rating', score: '5/10', verdict: 'Nothing burned. Suspicious.' },
    hint: HINT('Click my verdict. Accept it.'),
  },
  {
    id: 'post',
    lines: [S('One more thing. I\'m posting you a cutting of Peach.', 'R'), M('Your Peach? I will keep it alive. Probably.', 'L')],
    goal: { type: 'parcel', parcel: 'peach' },
    after: [AMB('Stefy', 'Water it. Not too much. Not too little. Good luck.')],
    hint: HINT('Click the parcel on my side. It\'s for you.'),
  },
  {
    id: 'godnat',
    lines: [S('Go to sleep, Mikkel. Same moon, different room.', 'L')],
    goal: { type: 'godnat' },
    after: [SELF('(Godnat, pusling. She said "pretty". I heard it. I will not mention it.)')],
    hint: HINT('Press Godnat. Please. I need my sleep.'),
  },
];

// Mikkel left alone with a candle: the candle slides next to his hearts (fixed with one click on the candle).
export const DOOR3_MISHAPS = [
  {
    id: 'candle', half: 'L', item: 'candleNear', needs: 'sheep',
    alert: AMB('Stefy', 'Mikkel. Your candle is right at your hearts. Paper burns.'),
    fixed: SELF('(Candle moved. Hearts saved. Stefy saw. Of course.)'),
    hint: HINT('Your candle is touching the hearts. Your side. Click it.'),
  },
];

// Stefy left alone is competent and mean: she gets on with it and insults him while she waits.
export const DOOR3_AMBIENT = [
  { ...AMB('Stefy', 'I\'m already on Mary. You\'re still looking for red.'), until: 'sheep' },
  AMB('Stefy', 'I can see everything you do on camera. Everything.'),
  { ...AMB('Stefy', 'Is that a heart or a spider? Hard to tell from here.'), until: 'lights' },
  { ...AMB('Stefy', 'Tick tock, Mikkel. My presepe won\'t build itself.'), until: 'lights' },
];

// A click on a thing that is not part of the current step.
export const DOOR3_IDLE_CLICKS = {
  candle: AMB('Stefy', 'Don\'t touch the candle. It\'s all you have.'),
  candleNear: AMB('Stefy', 'Don\'t touch the candle. It\'s all you have.'),
  strips: SELF('(Grey. Both grey. Probably one of them is red.)'),
  weave: SELF('(It\'s a heart. I think. Weaving in the dark.)'),
  presepe: AMB('Stefy', 'My presepe. Hands off. Mary is watching.'),
  peach: AMB('Stefy', 'Peach is fine. Peach is always fine. Unlike you.'),
  dogBed: AMB('Stefy', 'The dog\'s bed. The dog looks very innocent.'),
  parcel: AMB('Stefy', 'A parcel. Not yet. First the heart.'),
  post: AMB('Stefy', 'Not yet. Don\'t touch.'),
};

// Point step: a click on her half (she can't see the sheep), and a click in the picture that misses it.
export const DOOR3_REDIRECT = AMB('Stefy', 'You can\'t see it. He can.');
export const DOOR3_NOT_THERE = AMB('Mikkel', 'Not there. The sheep is in the bed. Look closer.');
