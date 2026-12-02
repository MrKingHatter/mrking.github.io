/** script-door5.js - door 5, The moving flat (22 December): the steps, the lines and the hints (plain, short English) */
// Same line shapes as script-door3.js. Door 5 adds the goal types wrap ({ item }: she wraps a present), hide ({ threats }:
// each threat creeps into his webcam frame from the moment the goal opens; one click on it hides it) and the step
// fields km (the train's progress 0..1 from this step on), tunnel (the window goes dark), drop (the call drops when the
// step's goal is met), sound (an SFX when the step starts), sus (one line per suspicion level, said after the step's
// lines) and conductor ('in' | 'out'). Suspicion only ever picks lines: never a step, an action or a fail.

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const C = text => ({ speaker: 'Conductor', kind: 'say', text, at: 'L' });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });

export const DOOR5_TEXT = {
  answer: 'Answer',
  godnat: 'Godnat',
  ask: 'Ask Stefy',
  phone: nick => `Godmorgen, ${nick}`,
  godnatText: nick => `Godnat, ${nick}`,
  ratingTitle: 'Stefy rates tonight',
  badge: '!',
  sign: 'HAMBURG',
  sign2: 'MÜNCHEN',
};

export const DOOR5_STEPS = [
  {
    id: 'ring',
    lines: [],
    goal: { type: 'answer' },
    intro: SELF('(Night train to Italy. Stefy thinks I am at home. Shh.)'),
    hint: HINT('My laptop is ringing. Answer it, Mr. Busy.'),
  },
  {
    id: 'call',
    lines: [
      S('Finally. Why does your kitchen look so... flat?'),
      M('New lamp. Very modern. Kitchens are flat now.'),
      S('Hm. Tonight I wrap presents. For my dad and my brother.'),
      S('You help. You have opinions. Bad ones, but opinions.'),
      S('Did my Peach cutting arrive?'),
      M('Not yet. I am home all week. Waiting. At home.'),
      SELF('(It will arrive at an empty flat. Sorry, Peach. It is for Stefy.)'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words to go on.'),
  },
  {
    id: 'wrap1',
    lines: [S('Present one. My dad. A scarf. He gets a scarf every year.'), M('Classic. Wrap it, Stefy. I will watch.')],
    goal: { type: 'wrap', item: 'gift1', color: 'giftRed' },
    sets: 'gift1',
    after: [AMB('Stefy', 'Look. Perfect corners. Learn something.')],
    hint: HINT('Click the box on my table. I wrap, you admire.'),
  },
  {
    id: 'duckie',
    teach: 'hide',
    lines: [
      SELF('(Duckie is climbing out of my bag. On the rack. In the camera!)'),
      SELF('(Stefy sees the dashed frame. Click the bag. Duckie, down.)'),
    ],
    goal: { type: 'hide', threats: ['duckie'] },
    sets: 'duckie',
    after: [SELF('(Duckie hidden. Stefy is still wrapping. Phew.)')],
    hint: HINT('Your bag on the shelf is moving. Click it. I don\'t want to know.'),
  },
  {
    id: 'ribbon',
    lines: [S('Present two. My brother. A video game. Paper: you choose.')],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Red. Christmas.', color: 'giftRed', reply: S('Red. Fine. You have taste. Sometimes.') },
        { text: 'Green. Like Peach.', color: 'giftGreen', reply: S('Like Peach. Okay. That is actually cute.') },
        { text: 'Gold. Rich style.', color: 'giftGold', reply: S('Gold. Of course. Mr. Expensive.') },
      ],
    },
    sets: 'ribbon',
    after: [AMB('Stefy', 'Your opinion is noted. And ignored. Mostly.')],
    hint: HINT('Pick a paper for my brother. Any. He won\'t look.'),
  },
  {
    id: 'station',
    km: 0.22,
    lines: [SELF('(A station sign! Pull the curtain before Stefy reads it.)')],
    goal: { type: 'hide', threats: ['sign'] },
    sets: 'station',
    after: [S('Your distance thing is going down. Is the app broken?'), M('Rounding. Danish rounding.')],
    hint: HINT('Your window. Something big and blue. Click the window.'),
  },
  {
    id: 'conductor',
    km: 0.38,
    conductor: 'in',
    lines: [SELF('(The conductor! Stop him before he walks into Stefy\'s picture.)')],
    goal: { type: 'hide', threats: ['conductor'] },
    sets: 'conductor',
    hint: HINT('A man is walking in. Click him. Stop him. Why is there a man?'),
  },
  {
    id: 'cover',
    teach: 'cover',
    lines: [C('Fahrkarte, bitte!'), S('What was that? Was that German?')],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'My German neighbour.', reply: S('Your neighbour. Is German. Now. Okay.') },
        { text: 'Loud German TV.', reply: S('You watch German TV? You don\'t speak German.') },
        { text: 'A radio play.', reply: S('A radio play. About trains? You are so strange.') },
      ],
    },
    sets: 'cover',
    after: [AMB('Conductor', 'Danke.'), SELF('(Ticket shown. Stefy confused, not suspicious. I think.)')],
    hint: HINT('Explain the noise. Pick a story. A bad one is fine. I know you.'),
  },
  {
    id: 'wrap2',
    km: 0.52,
    conductor: 'out',
    lines: [S('Now the game for my brother. In your paper.')],
    goal: { type: 'wrap', item: 'gift2' },
    sets: 'gift2',
    after: [AMB('Stefy', 'Done. He will rip it open in one second. Brothers.')],
    hint: HINT('The other box. Click it. I do the rest.'),
  },
  {
    id: 'champagne',
    km: 0.64,
    sound: 'cork',
    lines: [SELF('(Free champagne in first class. The cork. Stefy heard.)'), S('What was that POP?')],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Sparkling water.', reply: S('Your tap makes bubbles now? Okay.') },
        { text: 'My radiator pops.', reply: S('The expensive radiator. Of course it pops.') },
        { text: 'Bubble wrap.', reply: S('Bubble wrap? For my present? ...Okay. Good.') },
      ],
    },
    after: [AMB('Stefy', 'I can hear bubbles in a glass. Rich man.')],
    hint: HINT('Explain the pop. Pick one. Lie well.'),
  },
  {
    id: 'tesoro',
    km: 0.74,
    lines: [M('You wrap like a pro, TEE-so-ro.', 'R'), S('TEE-so-ro? No. Say it again. Properly.')],
    goal: { type: 'nickname', half: 'R', nickname: 'tesoro' },
    hint: HINT('Say "tesoro" right. Three tries. Listen to me.'),
  },
  {
    id: 'rush',
    km: 0.84,
    lines: [
      SELF('(A station AND Duckie again. Stefy, look at your tape. Please.)'),
      S('Hold still. I want to see your face. Only your face.'),
    ],
    goal: { type: 'hide', threats: ['duckie', 'sign'] },
    sets: 'rush',
    after: [SELF('(Both hidden. My face only. She asked for my face. Noted.)')],
    hint: HINT('Two things are moving. Your bag and your window. Click both.'),
  },
  {
    id: 'whistle',
    km: 0.92,
    sound: 'whistle',
    lines: [S('Mikkel. Did your kitchen just go TOOT?')],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Danish kettle.', reply: S('Danish kettles toot? Sure. Sure.') },
        { text: 'Me. Whistling.', reply: S('You can\'t whistle. I know this about you.') },
        { text: 'A train on TV.', reply: S('A train. On TV. Hmm.') },
      ],
    },
    hint: HINT('A toot. Explain the toot. Pick one.'),
  },
  {
    id: 'tunnel',
    km: 1,
    tunnel: true,
    drop: true,
    lines: [S('Mikkel. Your kitchen is going dark.'), M('Power cut. Like last week. Normal.')],
    sus: [
      S('Hm. Your voice sounds far away. Very far.'),
      S('Why is your flat moving.'),
      S('Mikkel. Your kitchen has a seat number.'),
      S('Mikkel. Where. Are. You.'),
    ],
    tail: [M('Stefy, I am in my kitch- ...')],
    goal: { type: 'talk' },
    after: [SELF('(Call dropped. 120 km to go. Stefy knows something. Not all.)')],
    hint: HINT('Click my words. While you still have signal.'),
  },
  {
    id: 'rating',
    lines: [S('The call dropped. I am rating you anyway. By text.', 'R')],
    goal: {
      type: 'rating', score: 'Sus/10',
      verdicts: [
        'Something is off. I will find out.',
        'Your flat moves. Flats don\'t move.',
        'Your kitchen has a seat number.',
        'You are not at home. I KNOW it.',
      ],
    },
    hint: HINT('Click my verdict. Accept it.'),
  },
  {
    id: 'godnat',
    tunnel: false,
    lines: [S('Also. I heard champagne. Rich man.', 'R'), M('Godnat, tesoro. See you... soon.', 'L')],
    goal: { type: 'godnat' },
    after: [SELF('(120 km. Stefy, put the kettle on. Not a Danish one.)')],
    hint: HINT('Press Godnat. Please. I need my sleep.'),
  },
];

// What she sees when a threat is still in the frame at the end of its creep (a slip): her line, his excuse.
export const DOOR5_SLIPS = {
  duckie: [AMB('Stefy', 'Mikkel. Was that Duckie? In a BAG?'), AMB('Mikkel', 'He likes bags. It is a phase.')],
  sign: [AMB('Stefy', 'Was that a sign? Behind you? With a city on it?'), AMB('Mikkel', 'A poster. Of a city. I like cities.')],
  conductor: [AMB('Stefy', 'Who is the man in the hat. In your KITCHEN.'), AMB('Mikkel', 'A friend. In a hat. Normal.')],
  poster: [AMB('Stefy', 'Mikkel. Your kitchen is peeling off the wall.'), AMB('Mikkel', 'Old house. Soft walls.')],
};

// Left alone: his poster slides (a threat too: fix it before she sees), her dog takes the ribbon. One click each.
export const DOOR5_MISHAPS = [
  {
    id: 'poster', half: 'L', item: 'poster', needs: 'ribbon', threat: 'poster',
    alert: SELF('(The tape! My "kitchen" is sliding. Stefy, don\'t look.)'),
    fixed: SELF('(Kitchen pressed back. Stefy saw nothing. Probably.)'),
    hint: HINT('The picture behind your head is sliding. Click it.'),
  },
  {
    id: 'dog', half: 'R', item: 'dog', needs: 'cover',
    alert: AMB('Mikkel', 'Stefy, the dog has your ribbon. He is running.'),
    fixed: AMB('Stefy', 'Drop it. DROP. Good boy. Bad boy. Good boy.'),
    hint: HINT('The dog stole my ribbon. Click him, Mikkel.'),
  },
];

// Stefy left alone wraps and talks; how suspicious she sounds depends on the slips so far (level 0..3).
export const DOOR5_AMBIENT = [
  [
    AMB('Stefy', 'My dad will love the scarf. Same scarf. Every year.'),
    AMB('Stefy', 'I am very good at corners. You are watching, right?'),
    AMB('Stefy', 'Peach says hi. Peach wants her cutting back.'),
    AMB('Stefy', 'Tape. Paper. Tape. I am a machine.'),
  ],
  [
    AMB('Stefy', 'Your lamp is shaking. Why is your lamp shaking?'),
    AMB('Stefy', 'Something is strange in your kitchen. I will find it.'),
  ],
  [
    AMB('Stefy', 'Your flat moves, Mikkel. Flats don\'t move.'),
    AMB('Stefy', 'I am watching your background. Very closely.'),
  ],
  [
    AMB('Stefy', 'I am not stupid, Mikkel. Something is going on.'),
    AMB('Stefy', 'Where are you REALLY? Don\'t answer. I will find out.'),
  ],
];

// A click on a thing that is not part of the current step.
export const DOOR5_IDLE_CLICKS = {
  champagne: SELF('(Not now. Stefy can hear bubbles.)'),
  bag: SELF('(Duckie is asleep in the bag. Let him sleep. Quietly.)'),
  window: SELF('(Snow and dark fields. Stefy is out there. South.)'),
  poster: SELF('(My kitchen. A photo of it. Stefy can\'t tell. I hope.)'),
  gift1: AMB('Stefy', 'Hands off. I wrap. You watch.'),
  gift2: AMB('Stefy', 'Hands off. I wrap. You watch.'),
  dog: AMB('Stefy', 'The dog is innocent. For now.'),
};
