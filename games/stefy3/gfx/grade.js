/** grade.js - the port of the signed sample's finish(): time grades (dusk, night; morning, storm from art/grades.js) and the relight by lights (plan 2.3) */
// finish() is a per-pixel function of the colour and the light sums at that pixel, so the static and the dynamic lights
// add into the same sums (exp(-S_static) x exp(-S_dyn) = exp(-(S_static + S_dyn))) and can be split without changing a pixel.
import { getArt } from './art.js';

const NIGHT_BLUE = [26 / 255 * 0.55 * 0.8, 38 / 255 * 0.55 * 0.8, 100 / 255 * 0.55 * 0.8];

/** The times with a grade built into the port (the signed three); any other time is a registered 'grade:<name>' set. */
export const PORT_TIMES = ['noon', 'dusk', 'night'];

/**
 * A registered grade set by time name, or null (graded as noon then). A set is finish()'s tint on the same formula, per
 * channel: t = c * mul + luma * luma + luma^2 * luma2 + (1 - luma) * dark + add, luma = 0.3 r + 0.55 g + 0.15 b (dusk is
 * mul [0.882, 0.792, 0.828], luma2 [0.17, 0.04, 0.09], dark [0, 0, 0.035]; night is mul 0.21, luma 0.21, add NIGHT_BLUE).
 */
export function gradeParams(time) {
  return getArt('grade:' + time)?.params || null;
}

/** True when a time can be stepped to: one of the signed three or a registered grade set. */
export function isGradeTime(time) {
  return PORT_TIMES.includes(time) || !!gradeParams(time);
}

/** Adds one light's falloff into the sums over the pixel box [x0, x1) x [y0, y1) of a w-wide buffer. */
export function addLight(light, w, x0, y0, x1, y1, sr, sadd, ox = 0, oy = 0) {
  const [gx, gy, r, col, k] = light;
  const lx = gx - ox;
  const ly = gy - oy;
  const cr = col[0] / 255 * k;
  const cg = col[1] / 255 * k;
  const cb = col[2] / 255 * k;
  const k2 = k * 2;
  const ys = Math.max(y0, Math.floor(ly - r / 1.15) - 1);
  const ye = Math.min(y1, Math.ceil(ly + r / 1.15) + 1);
  const xs = Math.max(x0, Math.floor(lx - r) - 1);
  const xe = Math.min(x1, Math.ceil(lx + r) + 1);
  for (let y = ys; y < ye; y++) {
    const dy = (y + 0.5 - ly) * 1.15;
    for (let x = xs; x < xe; x++) {
      const dx = x + 0.5 - lx;
      const d = Math.sqrt(dx * dx + dy * dy) / r;
      if (d >= 1) continue;
      const f = (1 - d) * (1 - d);
      const i = y * w + x;
      sr[i] += f * k2;
      sadd[i * 3] += f * cr;
      sadd[i * 3 + 1] += f * cg;
      sadd[i * 3 + 2] += f * cb;
    }
  }
}

/** The bounding box of a light in pixels (where its falloff is non-zero). */
export function lightBox(light) {
  const [lx, ly, r] = light;
  return { x0: Math.floor(lx - r) - 1, y0: Math.floor(ly - r / 1.15) - 1, x1: Math.ceil(lx + r) + 1, y1: Math.ceil(ly + r / 1.15) + 1 };
}

/**
 * Grades one pixel (0..255 in) for time 'noon' | 'dusk' | 'night' | a registered grade (gradeParams) with light sums
 * sr (relight) and a0..a2 (add); writes 0..255 ints into out[o..o+2] (numpy's astype(uint8): truncation after the clip).
 */
export function gradePixel(r8, g8, b8, time, sr, a0, a1, a2, out, o) {
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  let tr = r;
  let tg = g;
  let tb = b;
  if (time === 'dusk') {
    const l = r * 0.3 + g * 0.55 + b * 0.15;
    const l2 = l * l;
    tr = r * 0.98 * 0.9 + l2 * 0.17;
    tg = g * 0.88 * 0.9 + l2 * 0.04;
    tb = b * 0.92 * 0.9 + l2 * 0.09 + (1 - l) * 0.035;
  } else if (time === 'night') {
    const l = r * 0.3 + g * 0.55 + b * 0.15;
    tr = (r * 0.5 + l * 0.5) * 0.42 + NIGHT_BLUE[0];
    tg = (g * 0.5 + l * 0.5) * 0.42 + NIGHT_BLUE[1];
    tb = (b * 0.5 + l * 0.5) * 0.42 + NIGHT_BLUE[2];
  } else if (time !== 'noon') {
    const p = gradeParams(time);
    if (p) {
      const l = r * 0.3 + g * 0.55 + b * 0.15;
      const l2 = l * l;
      const il = 1 - l;
      const { mul, luma, luma2, dark, add } = p;
      tr = r * mul[0] + l * luma[0] + l2 * luma2[0] + il * dark[0] + add[0];
      tg = g * mul[1] + l * luma[1] + l2 * luma2[1] + il * dark[1] + add[1];
      tb = b * mul[2] + l * luma[2] + l2 * luma2[2] + il * dark[2] + add[2];
    }
  }
  if (sr > 0 || a0 > 0 || a1 > 0 || a2 > 0) {
    const rl = (1 - Math.exp(-sr)) * 0.9;
    tr = tr + (r - tr) * rl + (1 - Math.exp(-a0)) * 0.5;
    tg = tg + (g * 0.9 - tg) * rl + (1 - Math.exp(-a1)) * 0.5;
    tb = tb + (b * 0.75 - tb) * rl + (1 - Math.exp(-a2)) * 0.5;
  }
  out[o] = Math.max(0, Math.min(255, Math.trunc(Math.min(1, Math.max(0, tr)) * 255)));
  out[o + 1] = Math.max(0, Math.min(255, Math.trunc(Math.min(1, Math.max(0, tg)) * 255)));
  out[o + 2] = Math.max(0, Math.min(255, Math.trunc(Math.min(1, Math.max(0, tb)) * 255)));
}

/** A solid colour graded at one spot (greybox sprites drawn as boxes take the grade at their feet). */
export function gradeColor(hex, time, sums = null) {
  if (time === 'noon' && !sums) return hex;
  const n = parseInt(hex.slice(1), 16);
  const out = [0, 0, 0];
  gradePixel((n >> 16) & 255, (n >> 8) & 255, n & 255, time, sums ? sums.sr : 0, sums ? sums.a[0] : 0, sums ? sums.a[1] : 0,
    sums ? sums.a[2] : 0, out, 0);
  return '#' + ((1 << 24) | (out[0] << 16) | (out[1] << 8) | out[2]).toString(16).slice(1);
}

/** The light sums at one pixel for a list of lights. */
export function sumsAt(lights, x, y) {
  let sr = 0;
  const a = [0, 0, 0];
  for (const [lx, ly, r, col, k] of lights) {
    const dx = x + 0.5 - lx;
    const dy = (y + 0.5 - ly) * 1.15;
    const d = Math.sqrt(dx * dx + dy * dy) / r;
    if (d >= 1) continue;
    const f = (1 - d) * (1 - d);
    sr += f * k * 2;
    a[0] += f * k * col[0] / 255;
    a[1] += f * k * col[1] / 255;
    a[2] += f * k * col[2] / 255;
  }
  return { sr, a };
}
