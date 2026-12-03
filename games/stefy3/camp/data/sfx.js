/** sfx.js - Camping Stefy's greybox sounds in the engine's v2 SFX format (the bell, pick up, place, the flash, the stamp) */

const V = (type, vol, a, d, s, r) => ({ type, vol, env: { a, d, s, r } });

export const SFX = {
  bell: { version: 2, voice: V('sine', 0.3, 0.002, 0.3, 0.2, 0.4), notes: [[88, 0, 0.5]] },
  pickup: { version: 2, voice: V('triangle', 0.3, 0.002, 0.05, 0.2, 0.03), notes: [[76, 0, 0.04], [83, 0.05, 0.05]] },
  place: { version: 2, voice: V('triangle', 0.3, 0.002, 0.06, 0.1, 0.03), notes: [[67, 0, 0.06]] },
  flash: { version: 2, voice: V('noise', 0.2, 0.002, 0.08, 0, 0.05), notes: [[96, 0, 0.08]] },
  stamp: { version: 2, voice: V('kick', 0.4, 0.002, 0.08, 0, 0.05), notes: [[40, 0, 0.1]] },
  phone: { version: 2, voice: V('sine', 0.25, 0.003, 0.08, 0.4, 0.06), notes: [[84, 0, 0.1], [88, 0.12, 0.1], [84, 0.4, 0.1], [88, 0.52, 0.1]] },
  this: { version: 2, voice: V('square', 0.12, 0.002, 0.05, 0.2, 0.03), notes: [[72, 0, 0.05]] },
};
