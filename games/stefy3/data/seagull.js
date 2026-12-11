/** seagull.js - the seagull's stash on the rocks and what it stole each day (S: Stefy, M: Mikkel) */
import { line } from './line.js';
import { weather } from './lines-pools.js';

const STASH = [
  [2, 'Joel\'s penguin. In the nest. Seagull!', 'The seagull has a plush. Boss, it\'s a thief.'],
  [3, 'A spoon, a sock, a button. A collector.', 'It took my pen. My good pen.'],
  [4, 'The storm blew the nest apart. Stash too.', 'Rain. Wind. Seagull. Boss, I\'m not fond of it.'],
  [5, 'Half the stash! Look, a lot of treasure.', 'It dived. I blocked. Boss, you stamped.'],
  [6, 'It hid the first-aid key in there. Clever bird.', 'The key shone on the rocks. Yours, boss. I light.'],
  [7, 'The stash. A whole week of stolen things. Not for long.', 'One last fight, boss. Then it all goes back.', 'j39'],
];
const STEAL = [
  [2, 'Hey! Not my penguin! Come back!', 'It flew off with the plush. Boss, run.'],
  [3, 'It took the spoon. It took the sock. Rude.', 'My pen. It took my pen. Boss, I need it.'],
  [4, 'In the wind, a seagull screams. Not good.', 'Seagull in the storm. Boss, why are you here?'],
  [5, 'Boss mode: I stamp. You block. Go.', 'On it, boss. Block coming.'],
  [6, 'It has the key. Of course it has the key.', 'Boss, the key. Let me. Let me get it.'],
  [7, 'Rematch! You, bird, are banned. Forever.', 'Boss, ban it. Please. Permanently.'],
];

export const SEAGULL_LINES = [
  ...STASH.flatMap(([d, s, m, until]) => [
    line(`sg_stash_${d}_s`, 'S', s, { kind: 'seagull', area: 'beach', obj: 'stash', day: d, until, ...weather(d, s) }),
    line(`sg_stash_${d}_m`, 'M', m, { kind: 'seagull', area: 'beach', obj: 'stash', day: d, until, ...weather(d, m) }),
  ]),
  ...STEAL.flatMap(([d, s, m]) => [
    line(`sg_steal_${d}_s`, 'S', s, { kind: 'seagull', area: 'beach', obj: 'seagull', day: d, ...weather(d, s) }),
    line(`sg_steal_${d}_m`, 'M', m, { kind: 'seagull', area: 'beach', obj: 'seagull', day: d, ...weather(d, m) }),
  ]),
];
