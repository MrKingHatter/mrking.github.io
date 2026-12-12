/** sfx.js - Campeggio Gara's sounds in the engine's v2 SFX format: day 1's actions, his blips, the disasters, ambience */

const V = (type, vol, a, d, s, r) => ({ type, vol, env: { a, d, s, r } });

export const SFX = {
  // her steps, by the ground under her (core/sound.js picks one)
  stepGrass: { version: 2, voice: V('noise', 0.46, 0.004, 0.04, 0, 0.03), notes: [[100, 0, 0.04]] },
  stepSand: { version: 2, voice: V('noise', 0.6, 0.003, 0.05, 0.1, 0.03), notes: [[86, 0, 0.05]] },
  stepWood: { version: 2, voice: V('triangle', 0.23, 0.002, 0.05, 0, 0.02), notes: [[64, 0, 0.03]] },
  bell: { version: 2, voice: V('sine', 0.3, 0.002, 0.3, 0.2, 0.4), notes: [[88, 0, 0.5]] },
  pickup: { version: 2, voice: V('triangle', 0.3, 0.002, 0.05, 0.2, 0.03), notes: [[76, 0, 0.04], [83, 0.05, 0.05]] },
  place: { version: 2, voice: V('triangle', 0.3, 0.002, 0.06, 0.1, 0.03), notes: [[67, 0, 0.06]] },
  flash: { version: 2, voice: V('noise', 0.2, 0.002, 0.08, 0, 0.05), notes: [[96, 0, 0.04], [103, 0.05, 0.1]] },
  stamp: { version: 2, voice: V('kick', 0.4, 0.002, 0.08, 0, 0.05), notes: [[40, 0, 0.1]] },
  phone: { version: 2, voice: V('sine', 0.25, 0.003, 0.08, 0.4, 0.06), notes: [[84, 0, 0.1], [88, 0.12, 0.1], [84, 0.4, 0.1], [88, 0.52, 0.1]] },
  // his "This?" (rising) and "There!" (falling)
  this: { version: 2, voice: V('square', 0.12, 0.002, 0.05, 0.3, 0.03), notes: [[72, 0, 0.05], [79, 0.06, 0.07]] },
  there: { version: 2, voice: V('square', 0.12, 0.002, 0.05, 0.3, 0.03), notes: [[79, 0, 0.05], [72, 0.06, 0.09]] },
  hammer: { version: 2, voice: V('kick', 0.3, 0.002, 0.06, 0, 0.03), notes: [[55, 0, 0.05], [55, 0.28, 0.05], [55, 0.56, 0.05]] },
  splash: { version: 2, voice: V('noise', 0.3, 0.01, 0.25, 0.3, 0.3), notes: [[86, 0, 0.15], [96, 0.05, 0.35]] },
  quack: { version: 2, voice: V('sawtooth', 0.12, 0.003, 0.04, 0.6, 0.03), notes: [[66, 0, 0.05], [63, 0.05, 0.1]] },
  // ambience (loops): crickets in the evening; the waves louder the nearer she is to the sea (`of`: a quieter state of)
  crickets: { version: 2, voice: V('sine', 0.09, 0.003, 0.01, 0.8, 0.01), loop: 1.7,
    notes: [[105, 0, 0.025], [105, 0.05, 0.025], [105, 0.1, 0.025], [106, 0.8, 0.025], [106, 0.85, 0.025], [106, 0.9, 0.025]] },
  wavesNear: { version: 2, voice: V('noise', 0.24, 1.2, 0.5, 0.6, 1.5), loop: 4.2, notes: [[70, 0, 1.6], [79, 0.4, 0.8]] },
  wavesMid: { version: 2, of: 'wavesNear', voice: V('noise', 0.12, 1.2, 0.5, 0.6, 1.5), loop: 4.2, notes: [[70, 0, 1.6], [79, 0.4, 0.8]] },
  wavesFar: { version: 2, of: 'wavesNear', voice: V('noise', 0.06, 1.2, 0.5, 0.6, 1.5), loop: 4.2, notes: [[70, 0, 1.6], [79, 0.4, 0.8]] },
  // the storm (day 4): a steady hiss of rain, and the wind rising and falling under it
  rain: { version: 2, voice: V('noise', 0.1, 0.6, 0.2, 0.9, 0.6), loop: 2, notes: [[110, 0, 1.4], [116, 1, 1.4]] },
  wind: { version: 2, voice: V('noise', 0.14, 1.8, 0.8, 0.5, 2), loop: 6.4, notes: [[52, 0, 2.6], [58, 2.8, 2.2]] },
  // the box typing a line: one short tick (core/sound.js sets its pitch by the speaker)
  blip: { version: 2, voice: V('square', 0.05, 0.002, 0.02, 0, 0.01), notes: [[76, 0, 0.03]] },
};
