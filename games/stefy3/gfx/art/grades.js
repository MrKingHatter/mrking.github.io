/** grades.js - art group "grades": extra grade parameter sets ('grade:morning', 'grade:storm'), read by name */
// Each set is finish()'s tint on the dusk/night formula (gfx/grade.js gradeParams), per channel r, g, b:
// t = c * mul + luma * luma + luma^2 * luma2 + (1 - luma) * dark + add. Lights relight and glow as at dusk and night.

/** Morning: soft gold. A little washed (some luma mixed in), warm highlights, shadows lifted warm, blues held back. */
export const MORNING = Object.freeze({
  mul: [0.9, 0.82, 0.64],
  luma: [0.08, 0.08, 0.08],
  luma2: [0.1, 0.07, 0.02],
  dark: [0.05, 0.035, 0.01],
  add: [0, 0, 0],
});

/** Storm: a darker tint. Half grey, dimmed between dusk and night, a cold slate cast; lights still read warm in it. */
export const STORM = Object.freeze({
  mul: [0.36, 0.4, 0.44],
  luma: [0.2, 0.2, 0.2],
  luma2: [0, 0, 0],
  dark: [0, 0.005, 0.02],
  add: [0.02, 0.035, 0.06],
});

/** Registers the grade sets (called once by the registry). */
export function register(registerArt) {
  registerArt('grade:morning', { params: MORNING });
  registerArt('grade:storm', { params: STORM });
}