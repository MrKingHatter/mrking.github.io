/** seagull.js - the seagull's stash on the rocks and what it stole each day (S: Stefy, M: Mikkel) */
import { line } from './line.js';
import { weather } from './lines-pools.js';

const STASH = [
  [2, 'Joel\'s penguin. In the nest. Seagull!', 'The seagull has a plush. Boss, it\'s a thief.'],
  [3, 'A spoon, a sock, a button. A collector.', 'It took my pen. My good pen.'],
  [4, 'The storm scattered the stash. Sad.', 'Rain. Wind. A seagull. Boss, this is a horror film.'],
];
const STEAL = [
  [2, 'Hey! Not my penguin! Come back!', 'It flew off with the plush. Boss, run.'],
  [3, 'It took the spoon. It took the sock. Rude.', 'My pen. It took my pen. Boss, I need it.'],
  [4, 'A seagull screaming in the wind. Very dramatic.', 'Seagull in the storm. Boss, why are we here?'],
];

export const SEAGULL_LINES = [
  ...STASH.flatMap(([d, s, m]) => [
    line(`sg_stash_${d}_s`, 'S', s, { kind: 'seagull', area: 'beach', obj: 'stash', day: d, ...weather(d, s) }),
    line(`sg_stash_${d}_m`, 'M', m, { kind: 'seagull', area: 'beach', obj: 'stash', day: d, ...weather(d, m) }),
  ]),
  ...STEAL.flatMap(([d, s, m]) => [
    line(`sg_steal_${d}_s`, 'S', s, { kind: 'seagull', area: 'beach', obj: 'seagull', day: d, ...weather(d, s) }),
    line(`sg_steal_${d}_m`, 'M', m, { kind: 'seagull', area: 'beach', obj: 'seagull', day: d, ...weather(d, m) }),
  ]),
];
