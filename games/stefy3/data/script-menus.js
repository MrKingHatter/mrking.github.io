/** script-menus.js - the words of the title, the Advent calendar and the stub door (plain, short English) */

export const TITLE_TEXT = {
  subtitle: 'Flowers for Stefy 3',
  title: 'Same Moon',
  prompt: 'Click to begin',
};

// Calendar doors: the day in December and the evening's name (shown once the door is unlocked).
export const DOORS = [
  { n: 1, day: 1, name: 'Bake-off' },
  { n: 2, day: 6, name: 'Haunted delivery' },
  { n: 3, day: 13, name: 'Lights and hearts' },
  { n: 4, day: 18, name: 'The summit' },
  { n: 5, day: 22, name: 'The moving flat' },
  { n: 6, day: 24, name: 'Christmas Eve' },
];

export const ADVENT_TEXT = {
  heading: 'December',
  ask: 'Ask Stefy',
  first: [
    { speaker: 'Stefy', kind: 'ambient', text: 'Six doors. Six calls. Six chances for you to ruin Christmas.' },
    { speaker: 'Mikkel', kind: 'self', text: '(One door a call. Stefy said yes. Stefy said "fine". Same thing.)' },
  ],
  back: [
    { speaker: 'Stefy', kind: 'ambient', text: 'You survived one. I am surprised. A little.' },
    { speaker: 'Stefy', kind: 'ambient', text: 'Another door? Fine. I have nothing better to do. Lie.' },
  ],
  allDone: { speaker: 'Stefy', kind: 'ambient', text: 'All six. Okay. You can stop smiling now, Mikkel.' },
  locked: { speaker: 'Stefy', kind: 'say', text: 'Not yet. December has rules, Mikkel.' },
  nudge: { speaker: 'Stefy', kind: 'hint', text: 'The door with the light, Mikkel. Click it. I will wait. Not long.' },
  hint: { speaker: 'Stefy', kind: 'hint', text: 'The glowing one. Even Duckie could do this, and Duckie has no hands.' },
};

// The stub door stands in for each evening until that door is built.
export const STUB_TEXT = {
  answer: 'Answer',
  godnat: 'Godnat',
  ask: 'Ask Stefy',
  ring: { speaker: 'Mikkel', kind: 'self', text: '(Calling Stefy. She always picks up. Eventually.)' },
  talk: [
    { speaker: 'Stefy', kind: 'say', text: 'What. I am busy.' },
    { speaker: 'Mikkel', kind: 'say', text: 'This evening is not built yet, søde. I just wanted to say hi.' },
    { speaker: 'Stefy', kind: 'say', text: 'Hi. Now go. Say godnat like a normal person.' },
  ],
  bye: { speaker: 'Mikkel', kind: 'self', text: '(She smiled first. I saw it. Stefy will deny it.)' },
  godnatText: 'Godnat, søde',
  hints: {
    ring: { speaker: 'Stefy', kind: 'hint', text: 'My phone is ringing, genius. Press Answer.' },
    talk: { speaker: 'Stefy', kind: 'hint', text: 'Click my words to go on. Reading is hard for you, I know.' },
    godnat: { speaker: 'Stefy', kind: 'hint', text: 'Press Godnat. Please. I need my sleep.' },
  },
};
