/** specials.js - the cooking card and the credits frame (A2 special scenes), and the effects: rain, the torch, fireworks */
// Full-screen pieces are 320 x 180 sprites (the game writes their words over them with its own font, so no line lives
// in the art); effects are soft (no outline) and loop at fps.
import { PALETTE as P } from '../../palette.js';
import { decodeGrid } from '../../sprites.js';
import { canvas, px, rect, ellipse, ring, line, blit, outlined, hsh } from './paint.js';
import { ICONS2 } from '../ui/icons2.js';
import { UI_KEYS } from '../ui/icons.js';

const W = 320;
const H = 180;

/** An icon grid stamped at a scale. */
function icon(s, name, x, y, k = 3) {
  const g = decodeGrid(ICONS2[name], { keys: UI_KEYS, outline: null, name });
  for (let yy = 0; yy < g.h; yy++) {
    for (let xx = 0; xx < g.w; xx++) {
      const p = g.px[yy * g.w + xx];
      if (p) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s.px[(y + yy * k + a) * s.w + x + xx * k + b] = p;
    }
  }
}

/** The cooking card (day 3, job 13): her recipe card on the bar, five numbered steps with pictures, her NO CREAM stamp. */
export function makeCookingCard() {
  const s = canvas(W, H);
  const card = canvas(240, 150);
  rect(card, 2, 2, 236, 146, P.ICON_BG);
  rect(card, 2, 2, 236, 22, P.CHAR_D);
  rect(card, 2, 24, 236, 1, P.CHAR_D_LC);
  for (let y = 40; y < 146; y += 22) for (let x = 8; x < 232; x++) if (hsh(x, y, 5) > 0.1) px(card, x, y, P.CHIP_BORDER);
  const steps = ['pot', 'guanciale', 'pan', 'egg', 'plate'];
  steps.forEach((name, i) => {
    const y = 30 + i * 22;
    ellipse(card, 16, y + 8, 7, 7, P.CHAR_D);
    const dots = i + 1;
    for (let d = 0; d < dots; d++) px(card, 13 + (d % 3) * 3, y + 6 + Math.floor(d / 3) * 3, P.CHAR_N_LC);
    icon(card, name, 30, y + 1, 3);
  });
  // her stamp, a little crooked: a red ring round a crossed-out carton
  ring(card, 196, 112, 24, 24, P.CHAR_E);
  ring(card, 196, 112, 23, 23, P.CHAR_E);
  rect(card, 188, 100, 16, 22, P.CHAR_V_LC);
  rect(card, 188, 100, 16, 5, P.CHAR_D);
  line(card, 178, 94, 214, 130, P.CHAR_E);
  line(card, 179, 94, 214, 129, P.CHAR_E);
  // a doodled dino in the corner, her signature
  ellipse(card, 214, 50, 8, 5, P.G1);
  ellipse(card, 222, 42, 4, 3, P.G1);
  line(card, 206, 52, 200, 56, P.G2);
  outlined(card);
  blit(s, card, 40, 15);
  return s;
}

// the garland's flower colours, one per day (day 1 first); found flowers hang 36 px apart, centred on the string
const GARLAND = [P.OL_PINK, P.CHAR_E, P.CHAR_V_LC, P.CHAR_M_LC, P.CHAR_L, P.MOON, P.CHAR_D];
const WEEK = [1, 2, 3, 4, 5, 6, 7];

/**
 * The credits (after the ending, over the album): a dark page with the album's corners, a garland of the flowers she
 * found this week (days: the days whose hidden flower she found; all seven by default).
 */
export function makeCredits(days = WEEK) {
  const s = canvas(W, H);
  rect(s, 0, 0, W, H, P.UI_PANEL);
  // no corner marks: they framed the whole screen like an empty photo (blind d7-1d)
  for (let x = 40; x < 280; x++) {
    const y = 18 + Math.round(4 * Math.sin(((x - 40) / 240) * Math.PI));
    px(s, x, y, P.G3);
  }
  days.forEach((day, i) => {
    const x = 160 + Math.round((i - (days.length - 1) / 2) * 36);
    const y = 18 + Math.round(4 * Math.sin(((x - 40) / 240) * Math.PI));
    const f = canvas(9, 9);
    for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) ellipse(f, 4 + dx, 4 + dy, 1.6, 1.6, GARLAND[day - 1]);
    px(f, 4, 4, P.GOLD);
    outlined(f);
    blit(s, f, x - 4, y);
  });
  // Duckie at the foot, with the light-blue tulip
  const d = canvas(20, 16);
  ellipse(d, 8, 9, 6, 5, P.CHAR_V_LC);
  rect(d, 5, 3, 5, 2, P.GOLD);
  px(d, 6, 8, P.OUTLINE);
  rect(d, 2, 9, 3, 1, P.CHAR_O);
  rect(d, 15, 6, 1, 8, P.G2);
  rect(d, 14, 3, 3, 3, P.CHAR_L_LC);
  outlined(d);
  blit(s, d, 150, 156);
  return s;
}

/** Rain (day 4): a 64 x 64 tile of streaks, 4 frames falling (the scene tiles it over the view). */
export function makeRain(k) {
  const s = canvas(64, 64);
  for (let i = 0; i < 18; i++) {
    const x = Math.floor(hsh(i, 1, 44) * 64);
    const y = (Math.floor(hsh(i, 2, 44) * 64) + k * 16) % 64;
    for (let t = 0; t < 5; t++) px(s, (x - Math.floor(t / 2) + 64) % 64, (y + t) % 64, t < 2 ? P.TAP_WATER_LIGHT : P.TAP_WATER);
  }
  return s;
}

/** His torch (day 6): the beam's pool on the ground ahead of him, a soft warm ellipse that flickers (2 frames). */
export function makeTorchPool(k) {
  const s = canvas(48, 24);
  ellipse(s, 24, 12, 22 - k, 10 - k * 0.5, (nx, ny, x, y) => {
    const r = nx * nx + ny * ny;
    if (r > 0.8) return (x + y) % 2 ? null : P.GLOW;
    return r > 0.4 ? P.GLOW : P.BULB;
  });
  return s;
}

/** Fireworks (the festa): a burst in three colours, 6 frames from the rising spark to the fading stars. */
export function makeFireworks() {
  const out = [];
  const cols = [P.OL_PINK, P.GOLD, P.CHAR_D];
  for (let k = 0; k < 6; k++) {
    const s = canvas(48, 64);
    if (k < 2) {
      for (let t = 0; t < 4; t++) px(s, 24, 60 - k * 22 - t, t ? P.LAMP : P.BULB);
    } else {
      const r = 4 + (k - 2) * 5;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const c = cols[i % 3];
        const x = 24 + Math.cos(a) * r;
        const y = 20 + Math.sin(a) * r + (k > 3 ? k - 3 : 0);
        px(s, x, y, k === 5 && i % 2 ? P.CHAR_L_LC : c);
        if (k < 5) px(s, 24 + Math.cos(a) * (r - 2), 20 + Math.sin(a) * (r - 2), P.BULB);
      }
      if (k === 2) ellipse(s, 24, 20, 2, 2, P.BULB);
    }
    out.push(s);
  }
  return out;
}

/** Registers the special scenes and the effects (put(ctx, sprite, x, y) draws a sprite). */
export function registerSpecials(registerArt, put) {
  const card = makeCookingCard();
  registerArt('scene:cooking', { frames: [card], anchor: [0, 0], draw: (ctx) => put(ctx, card, 0, 0) });
  const credits = makeCredits();
  // one page per set of found flowers, made the first time it is drawn (a run draws one)
  const pages = new Map([[WEEK.join(), credits]]);
  const page = (flowers) => {
    const days = WEEK.filter(d => flowers.includes(d));
    if (!pages.has(days.join())) pages.set(days.join(), makeCredits(days));
    return pages.get(days.join());
  };
  registerArt('scene:credits', { frames: [credits], anchor: [0, 0],
    draw: (ctx, opts = {}) => put(ctx, opts.flowers ? page(opts.flowers) : credits, 0, 0) });
  registerArt('scene:rain', { frames: [0, 1, 2, 3].map(makeRain), fps: 12, outline: null, anchor: [0, 0], tile: 64 });
  registerArt('scene:torch', { frames: [makeTorchPool(0), makeTorchPool(1)], fps: 6, on: 'M', anchor: [24, 12] });
  registerArt('scene:fireworks', { frames: makeFireworks(), fps: 6, anchor: [24, 63] });
}
