/** tween.js - simple time-based animation: easing, bob, squash and stretch, wave and turn */

export const TURN_S = 0.15;
export const TURN_MIN_SCALE = 0.55;

export const clamp01 = v => Math.min(1, Math.max(0, v));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const easeOutCubic = k => 1 - Math.pow(1 - k, 3);
export const easeInOut = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

/** Progress 0..1 of a tween that started at `start` and lasts `dur` seconds, eased. */
export function progress(now, start, dur, ease = easeInOut) {
  return ease(clamp01((now - start) / dur));
}

/** A gentle vertical bob in pixels (negative = up). */
export function bob(now, amp = 3, period = 1.6, phase = 0) {
  return -Math.abs(Math.sin((now / period + phase) * Math.PI)) * amp;
}

/**
 * Squash and stretch after an event at `start`: a quick squash, an overshoot, then rest.
 * @returns {{ sx: number, sy: number }}
 */
export function squash(now, start, dur = 0.35, amount = 0.12) {
  const k = clamp01((now - start) / dur);
  if (k >= 1) return { sx: 1, sy: 1 };
  const s = Math.sin(k * Math.PI * 2) * (1 - k) * amount;
  return { sx: 1 + s, sy: 1 - s };
}

/** Wave: 0..1..0 swing for a waving arm, `rate` waves per second. */
export function wave(now, rate = 2) {
  return (Math.sin(now * rate * Math.PI * 2) + 1) / 2;
}

/**
 * Turn: squash scaleX to 0.2, swap facing at the midpoint, unsquash; 150 ms in total. `mid` marks the
 * midpoint frame, which silhouette and bounds checks exclude.
 * @returns {{ scaleX: number, facing: number, done: boolean, mid: boolean }}
 */
export function turn(now, start, fromFacing) {
  const k = clamp01((now - start) / TURN_S);
  const half = k < 0.5;
  const d = half ? k * 2 : (1 - k) * 2;
  return {
    scaleX: lerp(1, TURN_MIN_SCALE, d),
    facing: half ? fromFacing : -fromFacing,
    done: k >= 1,
    mid: Math.abs(k - 0.5) < 1e-6,
  };
}
