/** tracks.js - Stefy 3 music in the engine's v2 track format: title, Advent and each door's track */
// Format: see the header of games/engine/audio.js. Two motifs sound in every track: the Danish one (his) and the
// Italian one (hers); the title states them in turn. 8 steps per bar (stepsPerBeat 2, 4 beats).

/** A section voice from `{ step: note | [note, lengthInSteps] }`; every other step is a rest. */
function at(steps, notes) {
  const out = new Array(steps).fill(0);
  for (const [s, n] of Object.entries(notes)) out[Number(s)] = n;
  return out;
}

/** The same notes every `every` steps across `steps` (for drums). */
function every(steps, step, offset, note) {
  return at(steps, Object.fromEntries(Array.from({ length: Math.ceil((steps - offset) / step) },
    (_, i) => [offset + i * step, note])));
}

/** Broken-chord eighths: one chord (4 notes) per bar. */
function arp(chords) {
  const out = [];
  for (const c of chords) out.push(c[0], c[1], c[2], c[1], c[3], c[1], c[2], c[1]);
  return out;
}

// Motifs as interval sequences from their first note (MIDI), used by the music data checks.
export const MOTIFS = {
  danish: [0, 2, 4, 7],
  italian: [0, 2, 0, -3],
};

const HAT = 96;

// The mix (M8): the two motif voices (box, bell) lead; the bass sits a few dB under them (it was the loudest voice
// and drove the master limiter), the kick and pad under that, the hat a light tick. These levels leave the limiter
// idle on the loops' loudness (under 0.1 dB of gain reduction), touching only rare chord peaks.
const VOICES = {
  box: { type: 'sine', vol: 0.18, len: 2, env: { a: 0.003, d: 0.35, s: 0.18, r: 0.35 } },
  bell: { type: 'triangle', vol: 0.18, len: 3, env: { a: 0.004, d: 0.4, s: 0.25, r: 0.45 } },
  bass: { type: 'triangle', vol: 0.115, len: 8, env: { a: 0.02, d: 0.2, s: 0.7, r: 0.2 } },
  pad: { type: 'sine', vol: 0.06, len: 8, env: { a: 0.25, d: 0.3, s: 0.8, r: 0.5 } },
  kick: { type: 'kick', vol: 0.15, len: 1, env: { a: 0.002, d: 0.12, s: 0, r: 0.03 } },
  hat: { type: 'noise', vol: 0.055, len: 0.5, env: { a: 0.002, d: 0.03, s: 0, r: 0.02 } },
};

/** VOICES with every level times `trim`: evens out the tracks' loudness (K-weighted, PLAN 7.4), balance unchanged. */
function mixed(trim) {
  return Object.fromEntries(Object.entries(VOICES).map(([name, v]) => [name, { ...v, vol: +(v.vol * trim).toFixed(4) }]));
}

const TITLE = {
  version: 2,
  bpm: 80,
  stepsPerBeat: 2,
  voices: mixed(1.32),
  sections: {
    intro: {
      steps: 16,
      bell: at(16, { 0: 84, 2: 88, 4: 91, 6: [96, 6], 12: [91, 4] }),
      bass: at(16, { 0: [48, 16] }),
      pad: at(16, { 0: [64, 16] }),
    },
    // His motif on the music box: C D E G, twice.
    danish: {
      steps: 32,
      box: at(32, { 0: 72, 2: 74, 4: 76, 6: [79, 2], 8: [76, 2], 10: 74, 12: [72, 4],
        16: 72, 18: 74, 20: 76, 22: [79, 2], 24: [81, 2], 26: 79, 28: [76, 4] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [64, 8], 8: [60, 8], 16: [57, 8], 24: [59, 8] }),
      kick: every(32, 8, 0, 36),
      hat: every(32, 4, 2, HAT),
    },
    // Her motif on the bell, lilting: G A G E, twice.
    italian: {
      steps: 32,
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 8: [77, 3], 11: 76, 12: [74, 4],
        16: 79, 19: 81, 20: 79, 22: [76, 2], 24: [74, 2], 26: 76, 28: [72, 4] }),
      bass: at(32, { 0: [41, 8], 8: [43, 8], 16: [40, 8], 24: [45, 4], 28: [43, 4] }),
      pad: at(32, { 0: [57, 8], 8: [59, 8], 16: [59, 8], 24: [60, 8] }),
      kick: every(32, 8, 0, 36),
      hat: every(32, 4, 2, HAT),
    },
  },
  order: ['intro', 'danish', 'italian'],
  loopFrom: 1,
};

const ADVENT = {
  version: 2,
  bpm: 92,
  stepsPerBeat: 2,
  voices: mixed(1),
  sections: {
    // A ticking calendar: music-box broken chords, his motif on the bell in the first bar.
    a: {
      steps: 32,
      box: arp([[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]),
      bell: at(32, { 0: 84, 2: 86, 4: 88, 6: [91, 4] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      hat: every(32, 2, 1, HAT),
      kick: every(32, 8, 0, 36),
    },
    // Her motif on the bell; in the last bar both motifs sound together.
    b: {
      steps: 32,
      box: [...arp([[53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 60, 64]]), ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 })],
      bell: at(32, { 0: 91, 3: 93, 4: 91, 6: [88, 2], 24: 91, 27: 93, 28: 91, 30: 88 }),
      bass: at(32, { 0: [41, 8], 8: [43, 8], 16: [40, 8], 24: [43, 8] }),
      hat: every(32, 2, 1, HAT),
      kick: every(32, 8, 0, 36),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

const DOOR1 = {
  version: 2,
  bpm: 96,
  stepsPerBeat: 2,
  voices: mixed(0.97),
  sections: {
    // His motif on the bell over a music-box kitchen bounce; her motif answers in the third bar.
    a: {
      steps: 32,
      box: arp([[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]),
      bell: at(32, { 0: 84, 2: 86, 4: 88, 6: [91, 2], 8: [89, 2], 10: 88, 12: [86, 4],
        16: 91, 19: 93, 20: 91, 22: [88, 2], 24: [86, 2], 26: 84, 28: [84, 4] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
    // Both motifs together in bars one and three: his on the music box, hers on the bell.
    b: {
      steps: 32,
      box: [...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[57, 60, 64, 69]]),
        ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[55, 59, 62, 67]])],
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 8: [77, 2], 10: 76, 12: [74, 4],
        16: 79, 19: 81, 20: 79, 22: [76, 2], 24: [74, 2], 26: 76, 28: [72, 4] }),
      bass: at(32, { 0: [41, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// Door 2, the night delivery: a minor-key march (the music box creeps, a pad hangs under it). Both motifs share
// the loop for most of it: his on the music box, hers on the bell.
const DOOR2 = {
  version: 2,
  bpm: 108,
  stepsPerBeat: 2,
  voices: mixed(0.93),
  sections: {
    // His motif on the bell in bar one, hers answering in bar two, over a creeping minor music box.
    a: {
      steps: 32,
      box: arp([[57, 60, 64, 69], [53, 57, 60, 65], [52, 55, 59, 64], [55, 59, 62, 67]]),
      bell: at(32, { 0: 84, 2: 86, 4: 88, 6: [91, 2], 8: 91, 11: 93, 12: 91, 14: [88, 2],
        16: [84, 4], 20: [86, 4], 24: [88, 4], 28: [84, 4] }),
      bass: at(32, { 0: [45, 8], 8: [41, 8], 16: [40, 8], 24: [43, 8] }),
      pad: at(32, { 0: [57, 16], 16: [52, 16] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
    // Both together in bars one, three and four: his on the music box, hers on the bell.
    b: {
      steps: 32,
      box: [...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[53, 57, 60, 65]]),
        ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 })],
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 8: [74, 4], 12: [72, 4],
        16: 79, 19: 81, 20: 79, 22: [76, 2], 24: 79, 27: 81, 28: 79, 30: [76, 2] }),
      bass: at(32, { 0: [41, 8], 8: [43, 8], 16: [45, 8], 24: [40, 8] }),
      pad: at(32, { 0: [53, 16], 16: [57, 16] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// Door 3, lights and hearts: slow and cold at first (a sparse bell and a pad, no drums), warmer in the second part
// where both motifs sound together.
const DOOR3 = {
  version: 2,
  bpm: 84,
  stepsPerBeat: 2,
  voices: mixed(1.12),
  sections: {
    // His motif alone on the bell in bar one, her motif alone in bar three; the rest is air.
    a: {
      steps: 32,
      bell: at(32, { 0: 84, 2: 86, 4: 88, 6: [91, 4], 16: 91, 19: 93, 20: 91, 22: [88, 4] }),
      box: at(32, { 8: 72, 12: 69, 24: 67, 28: 64 }),
      bass: at(32, { 0: [45, 16], 16: [41, 16] }),
      pad: at(32, { 0: [57, 16], 16: [53, 16] }),
    },
    // Warmer: his motif on the music box under her motif on the bell, a soft pulse.
    b: {
      steps: 32,
      box: [...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[53, 57, 60, 65]]),
        ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[55, 59, 62, 67]])],
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 16: 79, 19: 81, 20: 79, 22: [76, 2], 24: [74, 4], 28: [72, 4] }),
      bass: at(32, { 0: [41, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [53, 16], 16: [55, 16] }),
      kick: every(32, 8, 0, 36),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// Door 4, the summit: a bright climbing march in C (a steady kick, the music box stepping up). Both motifs sound
// together in half the bars, more than any door before: his on the music box, hers on the bell.
const DOOR4 = {
  version: 2,
  bpm: 100,
  stepsPerBeat: 2,
  voices: mixed(0.95),
  sections: {
    // Together in bar one; his motif alone on the bell in bar three, hers alone in bar four.
    a: {
      steps: 32,
      box: [...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...arp([[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]])],
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 8: [77, 8], 16: 84, 18: 86, 20: 88, 22: [91, 2],
        24: 91, 27: 93, 28: 91, 30: [88, 2] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [64, 16], 16: [60, 16] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
    // Climbing: together in bars one, two and four (the second time a step higher).
    b: {
      steps: 32,
      box: [...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 }), ...at(8, { 0: 74, 2: 76, 4: 78, 6: 81 }),
        ...arp([[53, 57, 60, 65]]), ...at(8, { 0: 72, 2: 74, 4: 76, 6: 79 })],
      bell: at(32, { 0: 79, 3: 81, 4: 79, 6: [76, 2], 8: 81, 11: 83, 12: 81, 14: [78, 2], 16: [77, 8],
        24: 79, 27: 81, 28: 79, 30: [76, 2] }),
      bass: at(32, { 0: [48, 8], 8: [50, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [64, 8], 8: [62, 8], 16: [57, 8], 24: [59, 8] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// Door 5, the moving flat: a night-train shuffle in F (the hat clatters three eighths in four, like wheels on rails;
// the kick on the beat). Both motifs sound together in six bars of eight, more than any door before: his on the
// music box, hers on the bell.
const TRAIN_HAT = Array.from({ length: 32 }, (_, i) => (i % 4 === 0 ? 0 : HAT));
const DOOR5 = {
  version: 2,
  bpm: 104,
  stepsPerBeat: 2,
  voices: mixed(1),
  sections: {
    // Together in bars one, two and four; his motif alone on the bell in bar three.
    a: {
      steps: 32,
      box: [...at(8, { 0: 65, 2: 67, 4: 69, 6: 72 }), ...at(8, { 0: 65, 2: 67, 4: 69, 6: 72 }),
        ...arp([[53, 57, 60, 65]]), ...at(8, { 0: 67, 2: 69, 4: 71, 6: 74 })],
      bell: at(32, { 0: 84, 3: 86, 4: 84, 6: [81, 2], 8: 84, 11: 86, 12: 84, 14: [81, 2], 16: 84, 18: 86, 20: 88,
        22: [91, 2], 24: 86, 27: 88, 28: 86, 30: [83, 2] }),
      bass: at(32, { 0: [41, 8], 8: [45, 8], 16: [46, 8], 24: [43, 8] }),
      pad: at(32, { 0: [57, 16], 16: [58, 16] }),
      kick: every(32, 4, 0, 36),
      hat: TRAIN_HAT,
    },
    // Together in bars one, two and four; her motif alone on the bell in bar three.
    b: {
      steps: 32,
      box: [...at(8, { 0: 65, 2: 67, 4: 69, 6: 72 }), ...at(8, { 0: 62, 2: 64, 4: 66, 6: 69 }),
        ...arp([[55, 59, 62, 67]]), ...at(8, { 0: 65, 2: 67, 4: 69, 6: 72 })],
      bell: at(32, { 0: 84, 3: 86, 4: 84, 6: [81, 2], 8: 81, 11: 83, 12: 81, 14: [78, 2], 16: 79, 19: 81, 20: 79,
        22: [76, 2], 24: 84, 27: 86, 28: 84, 30: [81, 2] }),
      bass: at(32, { 0: [41, 8], 8: [38, 8], 16: [43, 8], 24: [41, 8] }),
      pad: at(32, { 0: [57, 16], 16: [55, 16] }),
      kick: every(32, 4, 0, 36),
      hat: TRAIN_HAT,
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// Door 6, Christmas Eve: a warm carol in C at 96 bpm (the serving duet's beat). Both motifs sound together in every
// bar, for the first time: his on the music box, hers on the bell.
const BOTH_DK = (r = 72) => at(8, { 0: r, 2: r + 2, 4: r + 4, 6: r + 7 });
const DOOR6 = {
  version: 2,
  bpm: 96,
  stepsPerBeat: 2,
  voices: mixed(1.04),
  sections: {
    a: {
      steps: 32,
      box: [...BOTH_DK(72), ...BOTH_DK(69), ...BOTH_DK(65), ...BOTH_DK(67)],
      bell: at(32, { 0: 84, 3: 86, 4: 84, 6: [81, 2], 8: 81, 11: 83, 12: 81, 14: [78, 2], 16: 77, 19: 79, 20: 77,
        22: [74, 2], 24: 79, 27: 81, 28: 79, 30: [76, 2] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [64, 8], 8: [60, 8], 16: [57, 8], 24: [59, 8] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
    b: {
      steps: 32,
      box: [...BOTH_DK(65), ...BOTH_DK(67), ...BOTH_DK(72), ...BOTH_DK(72)],
      bell: at(32, { 0: 81, 3: 83, 4: 81, 6: [78, 2], 8: 79, 11: 81, 12: 79, 14: [76, 2], 16: 84, 19: 86, 20: 84,
        22: [81, 2], 24: 84, 27: 86, 28: 84, 30: [81, 2] }),
      bass: at(32, { 0: [41, 8], 8: [43, 8], 16: [45, 8], 24: [48, 8] }),
      pad: at(32, { 0: [57, 8], 8: [59, 8], 16: [60, 8], 24: [64, 8] }),
      kick: every(32, 4, 0, 36),
      hat: every(32, 2, 1, HAT),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

// The ending: slow and soft (76 bpm, a kick every bar, no hat), both motifs together in every bar, his an octave down.
const ENDING = {
  version: 2,
  bpm: 76,
  stepsPerBeat: 2,
  voices: mixed(1.08),
  sections: {
    a: {
      steps: 32,
      box: [...BOTH_DK(72), ...BOTH_DK(69), ...BOTH_DK(65), ...BOTH_DK(67)],
      bell: at(32, { 0: [84, 2], 3: 86, 4: [84, 2], 6: [81, 2], 8: [84, 2], 11: 86, 12: [84, 2], 14: [81, 2],
        16: [81, 2], 19: 83, 20: [81, 2], 22: [78, 2], 24: [79, 2], 27: 81, 28: [79, 2], 30: [76, 2] }),
      bass: at(32, { 0: [48, 8], 8: [45, 8], 16: [41, 8], 24: [43, 8] }),
      pad: at(32, { 0: [64, 8], 8: [60, 8], 16: [57, 8], 24: [59, 8] }),
      kick: every(32, 8, 0, 36),
    },
    b: {
      steps: 32,
      box: [...BOTH_DK(65), ...BOTH_DK(67), ...BOTH_DK(69), ...BOTH_DK(72)],
      bell: at(32, { 0: [81, 2], 3: 83, 4: [81, 2], 6: [78, 2], 8: [79, 2], 11: 81, 12: [79, 2], 14: [76, 2],
        16: [84, 2], 19: 86, 20: [84, 2], 22: [81, 2], 24: [84, 2], 27: 86, 28: [84, 2], 30: [81, 2] }),
      bass: at(32, { 0: [41, 8], 8: [43, 8], 16: [45, 8], 24: [48, 8] }),
      pad: at(32, { 0: [57, 8], 8: [59, 8], 16: [60, 8], 24: [64, 8] }),
      kick: every(32, 8, 0, 36),
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
};

export const TRACKS = {
  title: TITLE, advent: ADVENT, door1: DOOR1, 'night-deliver': DOOR2, door3: DOOR3, 'night-peaky': DOOR4, door5: DOOR5,
  door6: DOOR6, ending: ENDING,
};
