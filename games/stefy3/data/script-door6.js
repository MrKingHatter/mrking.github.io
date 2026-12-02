/** script-door6.js - door 6, Christmas Eve, and the ending: the steps, the lines, the hints (plain, short English) */
// Same line shapes as script-door5.js. Door 6 starts split (his snowy street, her dad's dining room, 0 km) and becomes
// one room when she opens the door (the merge: the divider slides away, once). Goal types: bell (click the doorbell,
// his half), open (click her front door: the merge), talk, wheel, use ({ item }: he puts the risalamande on the
// table), nickname, duet ({ bars }: serving dinner; each bar brings one earlier door's thing to the table), serve
// ({ bowls }: one click per bowl), almond (click the bowl with the almond: hers; the others get a line) and end
// (the door is done: on to the ending). No rating in door 6.

const S = (text, at) => ({ speaker: 'Stefy', kind: 'say', text, ...(at ? { at } : {}) });
const M = (text, at) => ({ speaker: 'Mikkel', kind: 'say', text, ...(at ? { at } : {}) });
const DAD = text => ({ speaker: 'Dad', kind: 'say', text, at: 'R' });
const BRO = text => ({ speaker: 'Brother', kind: 'say', text, at: 'R' });
const NONNA = text => ({ speaker: 'Nonna Rosa', kind: 'say', text, at: 'L' });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });

export const DOOR6_TEXT = {
  ask: 'Ask Stefy',
  phone: nick => `Godmorgen, ${nick}`,
  badge: '!',
  duetReady: 'Ready...',
  // One earlier door comes back with each bar of the serving duet.
  duetBars: ['Cookies', 'The angel', 'Candles', 'The star', 'Presents'],
};

export const DOOR6_STEPS = [
  {
    id: 'bell',
    intro: SELF('(Christmas Eve. 0 km. Her dad\'s door. Stefy has no idea.)'),
    lines: [SELF('(Risalamande in my hands. Snow in my hair. Ring the bell, Mikkel.)')],
    goal: { type: 'bell' },
    after: [AMB('Nonna Rosa', 'Hm-hm. A boy. With a pudding. In the snow.')],
    hint: HINT('Who is outside? Whoever you are: the bell. Ring it.'),
  },
  {
    id: 'open',
    lines: [
      S('Who rings the bell at nine on Christmas Eve?'),
      DAD('Stefy. The door. I am cooking.'),
      BRO('Not me. I am eating.'),
    ],
    goal: { type: 'open' },
    hint: HINT('Open my door. My family is useless.'),
  },
  {
    id: 'why',
    lines: [
      S('Why are you here.'),
      M('Surprise. Buon Natale, Stefy.'),
      S('...Did you bring food?'),
      M('Risalamande. Danish rice pudding. With an almond inside.'),
      S('Rice pudding. On Christmas Eve. You are insane.'),
      SELF('(She is holding the door open. Stefy-language for "come in".)'),
    ],
    goal: { type: 'talk' },
    hint: HINT('Click my words. I am still deciding if you can come in.'),
  },
  {
    id: 'family',
    lines: [
      DAD('So. You are the Danish one.'),
      M('Grazie, tesoro! For having me.'),
      S('You called my dad TREASURE.'),
    ],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Sorry, sir.', reply: DAD('Tesoro. Ha. I like him, Stefy.') },
        { text: 'I meant it.', reply: DAD('Good. Then sit. You are too thin.') },
        { text: 'I brought pudding!', reply: DAD('Pudding. Good. He can stay.') },
      ],
    },
    sets: 'family',
    after: [AMB('Stefy', 'My dad likes you. That is a problem.')],
    hint: HINT('Say something to my dad. Not "tesoro". Anything else.'),
  },
  {
    id: 'table',
    lines: [S('Put your pudding on the table. Not on the floor, Mikkel.')],
    goal: { type: 'use', item: 'risalamande' },
    sets: 'table',
    after: [SELF('(Risalamande on an Italian table. History. Stefy is pretending not to look.)')],
    hint: HINT('The pudding in your hands. Click it. It goes on the table.'),
  },
  {
    id: 'piccola',
    lines: [
      M('Ciao, piccola!', 'R'),
      BRO('Piccola? Me?'),
      S('He called my BROTHER piccola.'),
      S('Piccola means little girl. So. Who is piccola, Mikkel?'),
    ],
    goal: { type: 'nickname', half: 'R', nickname: 'piccola' },
    hint: HINT('Who is piccola. Think. It is not my brother.'),
  },
  {
    id: 'nonna',
    lines: [
      NONNA('Stefy! Who is the tall one?'),
      S('Nonna Rosa. From next door. She knows everything.'),
      NONNA('I knew it. I always know.'),
    ],
    goal: {
      type: 'wheel', half: 'L',
      options: [
        { text: 'Buona sera, Nonna!', reply: NONNA('Good accent. Bad coat. Hm-hm.') },
        { text: 'Knew what?', reply: NONNA('Hm-hm. Eat, then we talk.') },
        { text: 'Hide behind Stefy.', reply: S('Don\'t hide behind me. She can see you. Everyone can.') },
      ],
    },
    after: [AMB('Stefy', 'She will tell the whole street. Great.')],
    hint: HINT('Answer Nonna Rosa. Quickly. She is waiting.'),
  },
  {
    id: 'duet',
    lines: [
      DAD('Dinner! Everybody serve. Now.'),
      S('You and me. Left, right. Plates on the beat. Like before.'),
    ],
    goal: { type: 'duet', bars: 5 },
    sets: 'duet',
    assist: AMB('Stefy', 'I\'ll do it, you\'re hopeless. I did it in all five calls.'),
    after: [AMB('Stefy', 'Cookies, the angel, candles, the star, presents. One table.')],
    hint: HINT('Click on the beat. Left, right. You did this four times already.'),
  },
  {
    id: 'serve',
    lines: [
      M('Now the risalamande. One bowl each. There is one almond.'),
      DAD('Whoever finds the almond wins a present? I like this game.'),
    ],
    goal: { type: 'serve', bowls: ['bowlM', 'bowlS', 'bowlD', 'bowlB'] },
    sets: 'serve',
    hint: HINT('Four bowls. Click them. Pudding in each. Fast, I am hungry.'),
  },
  {
    id: 'almond',
    lines: [S('Everybody eat. Slowly. I am watching all of you.')],
    goal: { type: 'almond', bowl: 'bowlS' },
    hint: HINT('Look in my bowl. Obviously.'),
  },
  {
    id: 'sunflower',
    lines: [
      S('The almond! I win. I always win.'),
      BRO('Rigged.'),
      M('You win a present. Here.'),
      S('A sunflower. In December.'),
      S('Do you know how hard it is to find one of these in December?'),
      M('Very hard. Three shops. One train. Worth it.'),
      SELF('(She is holding it like Peach. Carefully. That means yes.)'),
    ],
    goal: { type: 'end' },
    hint: HINT('Click my words. Then I say something nice. Maybe.'),
  },
];

// Lines when a bowl without the almond is searched (the almond step).
export const DOOR6_NO_ALMOND = {
  bowlM: AMB('Mikkel', 'Mine: only rice. Of course. I made it.'),
  bowlD: AMB('Dad', 'Nothing. I want a recount.'),
  bowlB: AMB('Brother', 'Nothing. This game is rigged.'),
};

// Left alone: Duckie (out of his bag) climbs into the risalamande; the dog takes the bread. One click each.
export const DOOR6_MISHAPS = [
  {
    id: 'duckie', half: 'L', item: 'risalamande', needs: 'table',
    alert: SELF('(Duckie! Out of my bag and into the risalamande. Again.)'),
    fixed: SELF('(Duckie out. Pudding saved. Stefy saw. She is laughing.)'),
    hint: HINT('Your duck is in the pudding. Click it. Why is he always in food?'),
  },
  {
    id: 'dog', half: 'R', item: 'dog', needs: 'family',
    alert: AMB('Mikkel', 'Stefy, the dog is under the table. With the bread.'),
    fixed: AMB('Stefy', 'Give. GIVE. Good boy. It is Christmas. One bite.'),
    hint: HINT('The dog has our bread. Click him, Mikkel.'),
  },
];

// Stefy (and her family) left alone: one room now, so these show anywhere.
export const DOOR6_AMBIENT = [
  AMB('Stefy', 'You came by train. For pudding. Unbelievable.'),
  AMB('Dad', 'Stefy, he is very tall. Is he always this tall?'),
  AMB('Brother', 'Can I have his pudding if he dies?'),
  AMB('Stefy', 'Stop smiling at me. People are watching.'),
];

// A click on a thing that is not part of the current step.
export const DOOR6_IDLE_CLICKS = {
  tree: AMB('Stefy', 'Don\'t touch the tree. My dad will cry.'),
  dog: AMB('Stefy', 'The dog is innocent. Today.'),
  risalamande: SELF('(My risalamande. Stefy judged it. It survived.)'),
};

// The ending: she recalls every nickname with a verdict; smukkeste last, which he finally translates.
export const ENDING_TEXT = {
  ask: 'Ask Stefy',
  godnat: 'Godnat',
  godnatText: 'Godnat, smukkeste',
  intro: S('So. All your little names. I kept them. Don\'t get ideas.'),
  verdicts: {
    mus: 'Mus. I am not a mouse.',
    søde: 'Søde. Acceptable.',
    filur: 'Filur. Takes one to know one.',
    fidus: 'Fidus. I looked it up. Rude.',
    musling: 'Musling. Again with the mice.',
    pusling: 'Pusling. Fine. A tiny rascal.',
    putte: 'Putte. I am fun-sized. Write that down.',
    smukke: 'Smukke. The air was thin. You were confused.',
    tesoro: 'Tesoro. Te-SO-ro. You still say it wrong.',
    piccola: 'Piccola. Only me. Not my brother.',
  },
  last: [
    M('One more. Smukkeste.'),
    S('Smukkeste? You never said what it means. Translate. Now.'),
    M('It means... the most beautiful.'),
    S('...'),
    S('...Still mean. Merry Christmas, Mikkel.'),
  ],
  card: ['Six calls. 1500 km. One almond.', 'Buon Natale. Glædelig jul.', 'Thank you for playing.'],
  hints: {
    recall: HINT('Click my words. I am being nice. It will not last.'),
    card: HINT('Press Godnat. Even Duckie is asleep.'),
  },
};
