/** sfx.js - Stefy 3 sound effects in the engine's v2 SFX format (base set, then each door's own) */
// { version: 2, voice: { type, vol, env: { a, d, s, r } }, notes: [[midi, startSec, lenSec], ...], loop?: periodSec }

export const SFX = {
  // A soft wooden tick for buttons (M8: lower and a little longer, so it is heard over the music without a sting).
  click: {
    version: 2,
    voice: { type: 'triangle', vol: 0.36, env: { a: 0.002, d: 0.04, s: 0, r: 0.025 } },
    notes: [[84, 0, 0.03]],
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
  // Door 1: Duckie falls in the dough. A soft crocheted flop (two low, round thumps), not a squeak.
  flop: {
    version: 2,
    voice: { type: 'triangle', vol: 0.45, env: { a: 0.004, d: 0.08, s: 0.3, r: 0.06 } },
    notes: [[55, 0, 0.06], [48, 0.05, 0.12]],
  },
  // Door 1: the expensive oven's smoke alarm, three polite beeps.
  alarm: {
    version: 2,
    voice: { type: 'sine', vol: 0.24, env: { a: 0.004, d: 0.04, s: 0.6, r: 0.03 } },
    notes: [[93, 0, 0.12], [93, 0.2, 0.12], [93, 0.4, 0.12]],
  },
  // Door 1: showing something to the webcam, a little camera shutter.
  shutter: {
    version: 2,
    voice: { type: 'noise', vol: 1, env: { a: 0.002, d: 0.025, s: 0, r: 0.02 } },
    notes: [[100, 0, 0.02], [96, 0.06, 0.03]],
  },
  // Door 1: a dough ball rolled on the beat (a duet hit).
  roll: {
    version: 2,
    voice: { type: 'sine', vol: 0.26, env: { a: 0.003, d: 0.06, s: 0.2, r: 0.05 } },
    notes: [[79, 0, 0.05], [84, 0.03, 0.06]],
  },
  // Door 1: the cookies are done.
  ding: {
    version: 2,
    voice: { type: 'triangle', vol: 0.22, env: { a: 0.003, d: 0.25, s: 0.3, r: 0.4 } },
    notes: [[91, 0, 0.3], [96, 0.12, 0.45]],
  },
  // Door 2: the angel's end bumps, a short crystal clink (value drops).
  clink: {
    version: 2,
    voice: { type: 'triangle', vol: 0.28, env: { a: 0.002, d: 0.12, s: 0.2, r: 0.15 } },
    notes: [[93, 0, 0.06], [100, 0.05, 0.12]],
  },
  // Door 2: the ghost scares an end, a falling wail.
  scare: {
    version: 2,
    voice: { type: 'sine', vol: 0.22, env: { a: 0.02, d: 0.2, s: 0.5, r: 0.25 } },
    notes: [[84, 0, 0.15], [81, 0.14, 0.15], [77, 0.28, 0.15], [72, 0.42, 0.3]],
  },
  // Door 2: someone falls down the stairs, soft thumps.
  thud: {
    version: 2,
    voice: { type: 'triangle', vol: 0.45, env: { a: 0.004, d: 0.08, s: 0.3, r: 0.06 } },
    notes: [[52, 0, 0.06], [48, 0.1, 0.06], [43, 0.2, 0.12]],
  },
  // Door 2: a bark at the door (the dog wants out), two short barks.
  bark: {
    version: 2,
    voice: { type: 'triangle', vol: 0.3, env: { a: 0.003, d: 0.06, s: 0.3, r: 0.05 } },
    notes: [[60, 0, 0.08], [57, 0.2, 0.1]],
  },
  // Door 3: the storm cuts the power, a falling hum.
  blackout: {
    version: 2,
    voice: { type: 'sine', vol: 0.25, env: { a: 0.01, d: 0.2, s: 0.4, r: 0.25 } },
    notes: [[79, 0, 0.12], [72, 0.12, 0.14], [64, 0.26, 0.3]],
  },
  // Door 3: a light switches on (a duet hit), one bright rising tick.
  lightOn: {
    version: 2,
    voice: { type: 'triangle', vol: 0.24, env: { a: 0.003, d: 0.08, s: 0.2, r: 0.1 } },
    notes: [[88, 0, 0.05], [95, 0.04, 0.12]],
  },
  // Door 3: the power comes back, three rising notes.
  powerBack: {
    version: 2,
    voice: { type: 'sine', vol: 0.26, env: { a: 0.005, d: 0.2, s: 0.4, r: 0.3 } },
    notes: [[72, 0, 0.12], [79, 0.12, 0.12], [84, 0.24, 0.4]],
  },
  // Door 4: Mikkel slips on the rock, a quick falling whistle (then the rope catches).
  slip: {
    version: 2,
    voice: { type: 'sine', vol: 0.22, env: { a: 0.004, d: 0.1, s: 0.5, r: 0.12 } },
    notes: [[86, 0, 0.06], [81, 0.06, 0.06], [76, 0.12, 0.06], [69, 0.18, 0.12]],
  },
  // Door 4: out of stamina, a soft slide down the snow to the ledge.
  slide: {
    version: 2,
    voice: { type: 'triangle', vol: 0.3, env: { a: 0.01, d: 0.15, s: 0.4, r: 0.15 } },
    notes: [[67, 0, 0.1], [64, 0.1, 0.1], [60, 0.2, 0.2]],
  },
  // Door 4: the star goes up a little on the beat (a duet hit), a bright chime.
  starOn: {
    version: 2,
    voice: { type: 'triangle', vol: 0.24, env: { a: 0.003, d: 0.1, s: 0.2, r: 0.15 } },
    notes: [[91, 0, 0.05], [96, 0.05, 0.12]],
  },
  // Door 4: fireworks in both strips, a low pop and a sparkle.
  firework: {
    version: 2,
    voice: { type: 'triangle', vol: 0.22, env: { a: 0.003, d: 0.12, s: 0.2, r: 0.2 } },
    notes: [[48, 0, 0.08], [96, 0.18, 0.04], [100, 0.24, 0.04], [93, 0.3, 0.04], [98, 0.36, 0.08]],
  },
  // Door 5: something is hidden from the webcam (a bag pushed down, a curtain pulled, a poster pressed back), a swish.
  swish: {
    version: 2,
    voice: { type: 'noise', vol: 0.7, env: { a: 0.006, d: 0.06, s: 0.25, r: 0.06 } },
    notes: [[92, 0, 0.07], [98, 0.05, 0.08]],
  },
  // Door 5: a slip, she saw something: a doubtful "hm?" (two notes, the second higher).
  hmm: {
    version: 2,
    voice: { type: 'sine', vol: 0.28, env: { a: 0.01, d: 0.1, s: 0.5, r: 0.12 } },
    notes: [[72, 0, 0.14], [76, 0.18, 0.22]],
  },
  // Door 5: the champagne cork in first class.
  cork: {
    version: 2,
    voice: { type: 'triangle', vol: 0.4, env: { a: 0.002, d: 0.05, s: 0.15, r: 0.05 } },
    notes: [[62, 0, 0.04], [86, 0.04, 0.06]],
  },
  // Door 5: the train's whistle, two soft falling tones.
  whistle: {
    version: 2,
    voice: { type: 'sine', vol: 0.24, env: { a: 0.03, d: 0.1, s: 0.7, r: 0.15 } },
    notes: [[86, 0, 0.3], [82, 0.34, 0.45]],
  },
  // Door 5: the call drops in the tunnel, three falling beeps.
  callDrop: {
    version: 2,
    voice: { type: 'triangle', vol: 0.24, env: { a: 0.003, d: 0.08, s: 0.5, r: 0.1 } },
    notes: [[84, 0, 0.12], [79, 0.18, 0.12], [72, 0.36, 0.3]],
  },
  // Door 6: the divider slides away (the merge, once), a soft rising shimmer.
  divide: {
    version: 2,
    voice: { type: 'sine', vol: 0.24, env: { a: 0.02, d: 0.2, s: 0.5, r: 0.4 } },
    notes: [[72, 0, 0.25], [76, 0.2, 0.25], [79, 0.4, 0.25], [84, 0.6, 0.6]],
  },
  // Door 6: a plate set down on the beat (a serving duet hit), a soft china clink.
  serve: {
    version: 2,
    voice: { type: 'triangle', vol: 0.24, env: { a: 0.003, d: 0.08, s: 0.2, r: 0.1 } },
    notes: [[86, 0, 0.05], [93, 0.035, 0.1]],
  },
  // Door 6: she finds the almond, a little fanfare.
  almond: {
    version: 2,
    voice: { type: 'triangle', vol: 0.26, env: { a: 0.004, d: 0.15, s: 0.4, r: 0.3 } },
    notes: [[79, 0, 0.1], [84, 0.1, 0.1], [88, 0.2, 0.1], [91, 0.3, 0.45]],
  },
};
