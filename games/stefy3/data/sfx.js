/** sfx.js - Stefy 3 sound effects in the engine's v2 SFX format (base set: click, pop, ringtone, doorbell) */
// { version: 2, voice: { type, vol, env: { a, d, s, r } }, notes: [[midi, startSec, lenSec], ...], loop?: periodSec }

export const SFX = {
  // A soft wooden tick for buttons.
  click: {
    version: 2,
    voice: { type: 'triangle', vol: 0.22, env: { a: 0.002, d: 0.03, s: 0, r: 0.02 } },
    notes: [[88, 0, 0.025]],
  },
  // A bubble appearing: two quick rising notes.
  pop: {
    version: 2,
    voice: { type: 'sine', vol: 0.24, env: { a: 0.003, d: 0.05, s: 0.2, r: 0.04 } },
    notes: [[79, 0, 0.035], [86, 0.04, 0.05]],
  },
  // The video-call ringtone: a little marimba figure, looped until stop().
  ringtone: {
    version: 2,
    voice: { type: 'sine', vol: 0.26, env: { a: 0.003, d: 0.08, s: 0.4, r: 0.06 } },
    notes: [[84, 0, 0.09], [88, 0.12, 0.09], [91, 0.24, 0.09], [88, 0.36, 0.09], [84, 0.6, 0.09], [88, 0.72, 0.18]],
    loop: 1.8,
  },
  // Ding-dong.
  doorbell: {
    version: 2,
    voice: { type: 'sine', vol: 0.3, env: { a: 0.004, d: 0.3, s: 0.35, r: 0.45 } },
    notes: [[76, 0, 0.32], [72, 0.42, 0.6]],
  },
};
