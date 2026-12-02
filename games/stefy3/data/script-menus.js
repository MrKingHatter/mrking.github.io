/** script-menus.js - the words of the title and the Advent calendar (plain, short English) */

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
  // The finished calendar (all six doors done).
  headingDone: 'Buon Natale. Glædelig jul.',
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

