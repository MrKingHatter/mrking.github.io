/** music.js - Campeggio Gara's one summer theme (F major, by the sea), its variants by day and time, in the engine's v2 format */
// One tune, two halves: A (the hook) and B (the bridge), eight bars of eighth notes each (stepsPerBeat 2). Every
// variant plays the same hook; each day has its own bridge and key (the porch's dusk and night stay home). Each loops whole (loopFrom 0).

// The melody: a step is 0 (rest), a MIDI note, or [note, steps].
const MEL_A = [
  72, 0, 69, 72, [77, 3], 0, 0, 76,
  74, 0, 72, 69, [74, 4], 0, 0, 0,
  70, 0, 74, 77, [79, 2], 0, 77, 74,
  [76, 4], 0, 0, 0, 72, 0, 74, 76,
  77, 0, 76, 77, [81, 3], 0, 0, 79,
  [76, 2], 0, 72, [69, 3], 0, 0, 72,
  74, 0, 70, 74, 76, 0, 79, 76,
  [77, 6], 0, 0, 0, 0, 0, 0, 0,
];
const MEL_B = [
  74, 74, 0, 74, 77, 0, 74, 0,
  72, 72, 0, 72, 76, 0, 72, 0,
  69, 72, 76, 72, 81, 0, 79, 76,
  [74, 4], 0, 0, 0, 0, 0, 72, 74,
  77, 0, 77, 79, 81, 0, 79, 77,
  [79, 3], 0, 0, 76, 72, 0, 74, 76,
  77, 0, 74, 0, [76, 2], 0, 79, 0,
  [77, 4], 0, 0, 0, 0, 0, 0, 0,
];
// Each day its own bridge over the same chords (playtest 4, O.1: one tune read as the same on laptop speakers)
// day 2: busy repeated notes
const MEL_B2 = [
  74, 74, 74, 0, 77, 77, 74, 0,
  76, 76, 76, 0, 79, 79, 76, 0,
  72, 72, 76, 72, 81, 81, 79, 76,
  77, 77, 74, 74, [69, 2], 0, 72, 74,
  77, 77, 77, 0, 74, 74, 77, 79,
  79, 79, 76, 76, [72, 2], 0, 74, 76,
  76, 79, 76, 79, [84, 2], 0, 79, 0,
  [77, 4], 0, 0, 0, 72, 0, 77, 0,
];
// day 3: a lilting kitchen tune
const MEL_B3 = [
  [74, 3], 0, 0, 77, [74, 3], 0, 0, 70,
  [72, 3], 0, 0, 76, [79, 3], 0, 0, 76,
  [76, 3], 0, 0, 72, [69, 3], 0, 0, 72,
  [74, 6], 0, 0, 0, 0, 0, 77, 74,
  [77, 3], 0, 0, 74, [70, 3], 0, 0, 74,
  [76, 3], 0, 0, 79, [84, 3], 0, 0, 79,
  [76, 3], 0, 0, 72, [74, 3], 0, 0, 76,
  [77, 6], 0, 0, 0, 0, 0, 0, 0,
];
// day 4: a questioning rise
const MEL_B4 = [
  70, 0, 74, 0, 77, 0, [79, 2], 0,
  72, 0, 76, 0, 79, 0, [81, 2], 0,
  69, 0, 72, 0, 76, 0, [79, 2], 0,
  [74, 4], 0, 0, 0, [81, 4], 0, 0, 0,
  77, 0, 74, 0, 77, 0, [82, 2], 0,
  79, 0, 76, 0, 79, 0, [84, 2], 0,
  [79, 4], 0, 0, 0, 76, 0, [79, 2], 0,
  [77, 4], 0, 0, 0, [81, 4], 0, 0, 0,
];
// day 5: a long swell
const MEL_B5 = [
  [74, 8], 0, 0, 0, 0, 0, 0, 0,
  [76, 8], 0, 0, 0, 0, 0, 0, 0,
  [72, 4], 0, 0, 0, [76, 4], 0, 0, 0,
  [77, 8], 0, 0, 0, 0, 0, 0, 0,
  [74, 4], 0, 0, 0, [77, 4], 0, 0, 0,
  [79, 8], 0, 0, 0, 0, 0, 0, 0,
  [76, 4], 0, 0, 0, [79, 4], 0, 0, 0,
  [77, 8], 0, 0, 0, 0, 0, 0, 0,
];
// day 6: sparse, the night
const MEL_B6 = [
  74, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 76, 0, 0, 0, 0, 0,
  72, 0, 0, 0, 69, 0, 0, 0,
  [74, 4], 0, 0, 0, 0, 0, 0, 0,
  0, 0, 77, 0, 0, 0, 74, 0,
  76, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 79, 0, 76, 0, 0, 0,
  [77, 6], 0, 0, 0, 0, 0, 0, 0,
];
// day 7: a fanfare
const MEL_B7 = [
  70, 70, 74, 0, 77, 0, [82, 2], 0,
  79, 79, 76, 0, 72, 0, [79, 2], 0,
  81, 81, 76, 0, 72, 0, [76, 2], 0,
  [77, 3], 0, 0, 74, [77, 3], 0, 0, 81,
  82, 0, 81, 0, 79, 0, 77, 0,
  79, 0, [84, 2], 0, 79, 0, 76, 0,
  79, 79, 79, 0, [84, 3], 0, 0, 0,
  [89, 4], 0, 0, 0, [77, 4], 0, 0, 0,
];
const CHORDS_A = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'C', 'F'];
const CHORDS_B = ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'C', 'F'];

// Root (bass register) and the chord tones above middle C.
const CHORD = {
  F: { root: 41, tones: [65, 69, 72] },
  Dm: { root: 38, tones: [62, 65, 69] },
  Bb: { root: 46, tones: [62, 65, 70] },
  C: { root: 48, tones: [64, 67, 72] },
  Am: { root: 45, tones: [64, 69, 72] },
};

// One bar of a voice from a chord.
const BASS = {
  bounce: ({ root: r }) => [r, 0, r + 7, 0, r + 12, 0, r + 7, 0],
  walk: ({ root: r }) => [r, 0, 0, r, r + 7, 0, r + 12, 0],
  half: ({ root: r }) => [[r, 4], 0, 0, 0, [r + 7, 4], 0, 0, 0],
  long: ({ root: r }) => [[r, 8], 0, 0, 0, 0, 0, 0, 0],
  // a lilt in threes over the bar, like the swell on the shore (day 5's seaside)
  sway: ({ root: r }) => [[r, 2], 0, 0, [r + 7, 2], 0, 0, [r + 12, 2], 0],
  // a quiet tiptoe on every beat (day 6's night shift)
  tiptoe: ({ root: r }) => [r, 0, r + 7, 0, r, 0, r + 7, 0],
};
const HARM = {
  offbeat: ({ tones: [a, b, c] }) => [0, b, 0, c, 0, b, 0, a],
  arp: ({ tones: [a, b, c] }) => [a, b, c, a + 12, c, b, a, b],
  slow: ({ tones: [a, b, c] }) => [[a, 2], 0, [b, 2], 0, [c, 2], 0, [b, 2], 0],
  // rolling up and back down, the waves running in and out
  roll: ({ tones: [a, b, c] }) => [a, b, c, a + 12, [c + 12, 2], 0, b, c],
  // a short pluck off the beat, two to a bar
  pluck: ({ tones: [, b, c] }) => [0, 0, b, 0, 0, 0, c, 0],
};
const HAT = { off: () => [0, 96, 0, 96, 0, 96, 0, 96], soft: () => [0, 0, 0, 96, 0, 0, 0, 96] };
const KICK = { two: () => [36, 0, 0, 0, 36, 0, 0, 0] };

// hold: the section's last bass note rings through its final step, so the loop seam is not a bare rest
const held = (steps, hold) => (hold ? [...steps.slice(0, -2), [steps[steps.length - 2], 2]] : steps);
const bars = (chords, make) => chords.flatMap(c => make(CHORD[c]));
const lift = (steps, k) => steps.map(s => (Array.isArray(s) ? [s[0] + k, s[1]] : s ? s + k : 0));
const late = (steps, n) => steps.map((_, i) => steps[(i - n + steps.length) % steps.length]);
const V = (type, vol, len, a, d, s, r) => ({ type, vol, len, env: { a, d, s, r } });
// F major to F minor: the third, sixth and seventh of the scale (A, D, E) a semitone down; the storm's darker tune
const MINOR_DOWN = new Set([2, 4, 9]);
const minor = (steps) => steps.map(s => {
  const p = Array.isArray(s) ? s[0] : s;
  const q = p && MINOR_DOWN.has(p % 12) ? p - 1 : p;
  return Array.isArray(s) ? [q, s[1]] : q;
});

/**
 * One variant: `voices` by name; `parts` per voice: 'melody' | { bass } | { harm } | { hat } | { kick } | { echo: n }
 * (the melody n steps late) with an optional `lift` in semitones; `level` scales every voice (the loudness match);
 * `inMinor`: the tune in F minor (its tonal voices, not the drums); `bridge`: the day's B melody; `key`: every tonal part
 * lifted by that many semitones (the day's key).
 */
function variant({ bpm, voices, parts, order = ['A', 'B'], level = 1, inMinor = false, bridge = MEL_B, key = 0 }) {
  const section = (mel, chords) => {
    const out = { steps: mel.length };
    for (const [name, p] of Object.entries(parts)) {
      let steps = p.melody ? mel : p.echo ? late(mel, p.echo) : p.bass ? held(bars(chords, BASS[p.bass]), p.hold) :
        p.harm ? bars(chords, HARM[p.harm]) : p.hat ? bars(chords, HAT[p.hat]) : bars(chords, KICK[p.kick]);
      if (p.lift) steps = lift(steps, p.lift);
      if (inMinor && !p.hat && !p.kick) steps = minor(steps);
      if (key && !p.hat && !p.kick) steps = lift(steps, key);
      out[name] = steps;
    }
    return out;
  };
  const scaled = Object.fromEntries(Object.entries(voices).map(([k, v]) => [k, { ...v, vol: +(v.vol * level).toFixed(4) }]));
  return {
    version: 2, bpm, stepsPerBeat: 2, voices: scaled, order, loopFrom: 0,
    sections: { A: section(MEL_A, CHORDS_A), B: section(bridge, CHORDS_B) },
  };
}

export const TRACKS = {
  // The title: the whole band, bright and bouncy.
  title: variant({
    bpm: 116, level: 0.76,
    voices: {
      lead: V('square', 0.13, 0.8, 0.004, 0.1, 0.6, 0.05), bass: V('triangle', 0.3, 0.9, 0.003, 0.08, 0.7, 0.04),
      harm: V('square', 0.04, 0.6, 0.003, 0.05, 0.4, 0.03), hat: V('noise', 0.03, 0.25, 0.002, 0.03, 0, 0.02),
      kick: V('kick', 0.22, 0.5, 0.002, 0.08, 0, 0.04),
    },
    parts: { lead: { melody: true }, bass: { bass: 'bounce' }, harm: { harm: 'offbeat' }, hat: { hat: 'off' }, kick: { kick: 'two' } },
  }),
  // Morning: unhurried, a rounder lead and a rippling arpeggio.
  morning: variant({
    bpm: 100, level: 0.73,
    voices: {
      lead: V('triangle', 0.22, 0.9, 0.006, 0.12, 0.6, 0.08), bass: V('triangle', 0.26, 3.6, 0.006, 0.3, 0.5, 0.1),
      harm: V('sine', 0.08, 0.8, 0.004, 0.08, 0.5, 0.06),
    },
    parts: { lead: { melody: true }, bass: { bass: 'half' }, harm: { harm: 'arp' } },
  }),
  // Day 4 before the storm: the radio's morning (playtest 4, O.1): morning voices, a tiptoe bass, a soft hat, a questioning bridge.
  radio: variant({
    bridge: MEL_B4,
    bpm: 96, level: 0.73,
    voices: {
      lead: V('triangle', 0.22, 0.9, 0.006, 0.12, 0.6, 0.08), bass: V('triangle', 0.26, 0.9, 0.004, 0.1, 0.6, 0.06),
      harm: V('sine', 0.07, 0.8, 0.004, 0.08, 0.5, 0.06), hat: V('noise', 0.02, 0.25, 0.002, 0.03, 0, 0.02),
    },
    parts: { lead: { melody: true }, bass: { bass: 'tiptoe' }, harm: { harm: 'pluck' }, hat: { hat: 'soft' } },
  }),
  // Day: the working tune, light on its feet.
  day: variant({
    bpm: 108, level: 0.85,
    voices: {
      lead: V('square', 0.11, 0.8, 0.004, 0.1, 0.6, 0.05), bass: V('triangle', 0.28, 0.9, 0.003, 0.08, 0.7, 0.04),
      harm: V('triangle', 0.08, 0.7, 0.003, 0.06, 0.5, 0.04), hat: V('noise', 0.025, 0.25, 0.002, 0.03, 0, 0.02),
    },
    parts: { lead: { melody: true }, bass: { bass: 'walk' }, harm: { harm: 'arp' }, hat: { hat: 'soft' } },
  }),
  // Day 2, the check-in rush: the working tune hurried, the bass bouncing, a second voice answering the first (five
  // languages at the desk).
  rush: variant({
    bridge: MEL_B2, key: 2,
    bpm: 114, level: 0.8,
    voices: {
      lead: V('square', 0.11, 0.7, 0.004, 0.1, 0.6, 0.05), echo: V('triangle', 0.06, 0.6, 0.004, 0.1, 0.5, 0.05),
      bass: V('triangle', 0.28, 0.9, 0.003, 0.08, 0.7, 0.04), harm: V('triangle', 0.07, 0.6, 0.003, 0.06, 0.5, 0.04),
      hat: V('noise', 0.025, 0.25, 0.002, 0.03, 0, 0.02),
    },
    parts: { lead: { melody: true }, echo: { echo: 2, lift: 12 }, bass: { bass: 'bounce', hold: true }, harm: { harm: 'offbeat' }, hat: { hat: 'off' } },
  }),
  // Day 3, carbonara night: the working tune at a kitchen pace, a softer echo a fifth up, the bass still bouncing.
  cook: variant({
    bridge: MEL_B3, key: -2,
    bpm: 104, level: 0.8,
    voices: {
      lead: V('square', 0.1, 0.7, 0.004, 0.1, 0.6, 0.05), echo: V('triangle', 0.06, 0.6, 0.004, 0.1, 0.5, 0.05),
      bass: V('triangle', 0.28, 0.9, 0.003, 0.08, 0.7, 0.04), harm: V('triangle', 0.07, 0.6, 0.003, 0.06, 0.5, 0.04),
      hat: V('noise', 0.02, 0.25, 0.002, 0.03, 0, 0.02),
    },
    parts: { lead: { melody: true }, echo: { echo: 2, lift: 7 }, bass: { bass: 'bounce', hold: true }, harm: { harm: 'offbeat' }, hat: { hat: 'soft' } },
  }),
  // Dusk: slower and warmer; the lights come on.
  dusk: variant({
    bpm: 92, level: 0.7,
    voices: {
      lead: V('triangle', 0.22, 1.4, 0.01, 0.15, 0.6, 0.12), bass: V('triangle', 0.26, 3.8, 0.01, 0.3, 0.5, 0.15),
      harm: V('sine', 0.08, 1.6, 0.008, 0.1, 0.5, 0.1),
    },
    parts: { lead: { melody: true }, bass: { bass: 'half' }, harm: { harm: 'slow' } },
  }),
  // Night: the hook alone, slow and soft, for the porch.
  night: variant({
    bpm: 76, order: ['A'], level: 0.6,
    voices: {
      lead: V('sine', 0.24, 1.5, 0.015, 0.2, 0.6, 0.2), bass: V('triangle', 0.24, 7.6, 0.02, 0.5, 0.5, 0.3),
      harm: V('sine', 0.07, 1.6, 0.01, 0.15, 0.5, 0.15),
    },
    parts: { lead: { melody: true }, bass: { bass: 'long' }, harm: { harm: 'slow' } },
  }),
  // Day 7, the festa: the day tune at a party pace, a bright echo an octave up, kick and hat on every beat.
  festa: variant({
    bridge: MEL_B7, key: 5,
    bpm: 120, level: 0.82,
    voices: {
      lead: V('square', 0.11, 0.7, 0.004, 0.1, 0.6, 0.05), echo: V('triangle', 0.06, 0.6, 0.004, 0.1, 0.5, 0.05),
      bass: V('triangle', 0.28, 0.9, 0.003, 0.08, 0.7, 0.04), harm: V('square', 0.04, 0.6, 0.003, 0.05, 0.4, 0.03),
      hat: V('noise', 0.03, 0.25, 0.002, 0.03, 0, 0.02), kick: V('kick', 0.22, 0.5, 0.002, 0.08, 0, 0.04),
    },
    parts: { lead: { melody: true }, echo: { echo: 2, lift: 12 }, bass: { bass: 'bounce' }, harm: { harm: 'arp' }, hat: { hat: 'off' }, kick: { kick: 'two' } },
  }),
  // The ending, under the credits: the hook slow and warm, the dusk's voices with a soft echo.
  ending: variant({
    bpm: 80, level: 0.68,
    voices: {
      lead: V('triangle', 0.22, 1.4, 0.01, 0.15, 0.6, 0.12), echo: V('sine', 0.07, 0.5, 0.003, 0.2, 0.2, 0.3),
      bass: V('triangle', 0.24, 3.8, 0.01, 0.3, 0.5, 0.15), harm: V('sine', 0.08, 1.6, 0.008, 0.1, 0.5, 0.1),
    },
    parts: { lead: { melody: true }, echo: { echo: 3, lift: 12 }, bass: { bass: 'half' }, harm: { harm: 'slow' } },
  }),
  // Day 4, the storm: the tune slowed into F minor, low and soft, no drums; rain and wind under it (core/sound.js)
  storm: variant({
    bpm: 78, level: 0.62, inMinor: true,
    voices: {
      lead: V('triangle', 0.2, 1.4, 0.02, 0.2, 0.5, 0.2), bass: V('triangle', 0.26, 7.6, 0.03, 0.5, 0.5, 0.3),
      harm: V('sine', 0.07, 1.6, 0.02, 0.15, 0.5, 0.2),
    },
    parts: { lead: { melody: true, lift: -12 }, bass: { bass: 'long' }, harm: { harm: 'slow' } },
  }),
  // the siesta's dream: a music box an octave up with its own echo, over a soft floor
  dream: variant({
    bpm: 84, order: ['A'], level: 0.93,
    voices: {
      lead: V('sine', 0.18, 0.5, 0.003, 0.2, 0.2, 0.3), echo: V('sine', 0.07, 0.5, 0.003, 0.2, 0.2, 0.3),
      bass: V('triangle', 0.2, 7.6, 0.05, 0.6, 0.5, 0.4), harm: V('sine', 0.06, 1.6, 0.02, 0.2, 0.5, 0.2),
    },
    parts: { lead: { melody: true, lift: 12 }, echo: { echo: 3, lift: 12 }, bass: { bass: 'long' }, harm: { harm: 'slow' } },
  }),
  // Day 5, game night by the sea: the tune unhurried and swaying, the harmony rolling like the swell, a soft echo up an
  // octave like the light on the water
  seaside: variant({
    bridge: MEL_B5, key: 3,
    bpm: 96, level: 0.75,
    voices: {
      lead: V('triangle', 0.2, 0.9, 0.006, 0.12, 0.6, 0.08), echo: V('sine', 0.06, 0.6, 0.004, 0.15, 0.4, 0.12),
      bass: V('triangle', 0.26, 1.8, 0.006, 0.2, 0.6, 0.08), harm: V('sine', 0.08, 0.7, 0.004, 0.08, 0.5, 0.06),
      hat: V('noise', 0.018, 0.25, 0.002, 0.03, 0, 0.02),
    },
    parts: { lead: { melody: true }, echo: { echo: 3, lift: 12 }, bass: { bass: 'sway' }, harm: { harm: 'roll' }, hat: { hat: 'soft' } },
  }),
  // Day 6, the night shift: the tune low and on tiptoe in F minor, a quiet pluck and a ticking hat, the camp asleep
  nightShift: variant({
    bridge: MEL_B6,
    bpm: 88, level: 0.66, inMinor: true,
    voices: {
      lead: V('square', 0.08, 0.5, 0.004, 0.1, 0.4, 0.06), bass: V('triangle', 0.24, 0.6, 0.003, 0.08, 0.5, 0.04),
      harm: V('sine', 0.07, 0.4, 0.003, 0.08, 0.3, 0.05), hat: V('noise', 0.018, 0.2, 0.002, 0.02, 0, 0.02),
    },
    parts: { lead: { melody: true, lift: -12 }, bass: { bass: 'tiptoe' }, harm: { harm: 'pluck' }, hat: { hat: 'soft' } },
  }),
};

/** The music variant for a time of day (the grade's time names). */
export const MUSIC_BY_TIME = { morning: 'morning', noon: 'day', dusk: 'dusk', night: 'night', storm: 'storm' };

/**
 * The music by day and time of day (outline-week "Music"): a day's own variants for the times it plays them; the times
 * it leaves out play MUSIC_BY_TIME (the porch's dusk and night, the storm). A day's data `music` key, when it has one,
 * stands in for its row here (musicFor).
 */
export const MUSIC_BY_DAY = {
  1: { morning: 'morning', noon: 'day' },
  2: { morning: 'rush', noon: 'rush' },
  3: { morning: 'cook', noon: 'cook' },
  4: { morning: 'morning', noon: 'day' },
  5: { morning: 'seaside', noon: 'seaside' },
  6: { dusk: 'nightShift' },
  7: { noon: 'festa', dusk: 'festa' },
};

/**
 * The track for a day (its data: `day` number, optional `music`) at a time of day: the day data's `music` (a track name
 * for every time but the storm, or a { time: track } map), else MUSIC_BY_DAY, else MUSIC_BY_TIME, else the day tune.
 */
export function musicFor(day, time) {
  const own = day?.music;
  if (typeof own === 'string' && time !== 'storm') return own;
  const row = own && typeof own === 'object' ? own : MUSIC_BY_DAY[day?.day];
  return row?.[time] || MUSIC_BY_TIME[time] || 'day';
}