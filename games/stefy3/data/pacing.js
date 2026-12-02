/** pacing.js - timing values for hints, lines, mishaps and the duets, and the pacing bands (seconds) */

// Idle = time since the last step progress (Stefy 2 used 5 s / 12 s).
export const HINT_NUDGE_S = 10;
export const HINT_ARROW_S = 20;

// Scene fades.
export const FADE_S = 0.5;

// An Advent door opens this long before the fade into the door starts.
export const DOOR_OPEN_S = 0.45;

// Evenings: a mishap starts after its half has been left alone this long, and never sooner than the cool-down
// after the last mishap in that half. Per-door start: mishaps wait until a control is taught (door 1: "click").
export const MISHAP_DELAY_S = 3;
export const MISHAP_COOLDOWN_S = 15;
export const MISHAPS_AFTER = { 1: 'click', 2: 'carry', 3: 'point', 4: 'rope', 5: 'hide', 6: 'merge' };

// Game-night interrupts (doors 2 and 4) never block the world: an open one repeats its alert this often until fixed.
export const INTERRUPT_REPEAT_S = 20;

// Door 4: the English subtitle of an Italian line comes this late (a second too late, on purpose).
export const SUBTITLE_LAG_S = 1;

// Door 5: a threat (Duckie, a station sign, the conductor, the poster) creeps into his webcam frame over this long;
// still in sight after it, she notices (a slip: suspicion goes up, which only changes her lines).
export const HIDE_CREEP_S = 7;

// Stefy left alone: an aside every this many seconds (only while her half is inactive and nothing waits there).
export const ASIDE_EVERY_S = 14;

// Duet hit window (PLAN 2.3): starts at +-150 ms, widens by 50 ms after each repeated bar.
export const DUET_WINDOW_S = 0.15;
export const DUET_WIDEN_S = 0.05;

// Pacing bands (PLAN 7.2), set at M2 from door 1's runs (numbers in PLAN 7.2) and checked at every door
// milestone (M2-M7):
// - maxNothingS: the longest stretch with nothing to act on (no needed line, target, mishap, wheel or prompt);
// - actionsPerMin: required actions per minute over the whole door, happy path at reading speed: step goals,
//   mishap fixes, one per duet bar (clicking a needed line on and moving to a "!" badge count as reading time, as in
//   the play-time estimate);
// - mishapsPerMin / mishapGapS: mishaps per half in any 60 s window, and the shortest gap within one half;
// - badgesPerHalf: open "!" badges in one half at any moment.
export const BANDS = {
  maxNothingS: 20,
  actionsPerMin: [3, 12],
  mishapsPerMin: 2,
  mishapGapS: 15,
  badgesPerHalf: 1,
};
