/** dreams.js - nap dreams 2-7 ('scene:dream<n>'): her dino doodle on the notebook page, each a hint at that day's afternoon */
// Painted by code at 320 x 180 like dream1 (its page reused). Two still frames each (the dino's step and the moving
// bits), and draw(ctx, t) for the moving version. 2 the check-in rush, 3 carbonara night, 4 the storm (the dino carries
// an umbrella, gate 4b), 5 game night's lanterns, 6 the night shift (a torch, the moon, Tom asleep), 7 the festa.
import { PALETTE as P } from '../../palette.js';
import { canvas, px, rect, ellipse, ring, line, blit, outlined, hsh } from './paint.js';
import { PAGE, W, H, RIDER_Y } from './dream1.js';

const GROUND = RIDER_Y + 50;

/** The dino standing on the road (64 x 100, its feet at the bottom), a step on frame 1; hand(s, k, x, y) draws what it holds at its hand. */
function dino(k, hand, armUp = false) {
  const s = canvas(64, 100);
  const d = canvas(64, 60);
  const by = 36 + (k ? -1 : 0);
  ellipse(d, 26, by, 10, 7, (nx, ny) => (ny > 0.35 ? P.G2 : P.G1));
  ellipse(d, 28, by + 2, 5.5, 4, (nx, ny) => (ny > 0.2 ? P.CHAR_Y : P.CHAR_Y_LC));
  for (let i = 0; i < 13; i++) {
    const half = Math.max(0, Math.round(3 - i / 4));
    for (let dy = -half; dy <= half; dy++) px(d, 16 - i, by + 2 + Math.floor(i / 3) + dy, dy > 0 ? P.G2 : P.G1);
  }
  for (let i = 0; i < 10; i++) for (let dx = -2; dx <= 2; dx++) px(d, 32 + i * 0.6 + dx, by - 4 - i, dx > 1 ? P.G2 : P.G1);
  ellipse(d, 40, by - 17, 6, 4.5, (nx, ny) => (ny > 0.45 ? P.G2 : P.G1));
  ellipse(d, 45, by - 16, 3, 2.5, (nx, ny) => (ny > 0.3 ? P.G2 : P.G1));
  for (const [x, step] of [[21, k], [30, 1 - k]]) {
    rect(d, x, by + 5, 3, 13 - step, P.G2);
    rect(d, x - 1, by + 17 - step, 5, 2, P.G3);
  }
  if (armUp) {
    line(d, 33, by - 5, 40, by - 14, P.G1);
    line(d, 34, by - 5, 41, by - 14, P.G2);
  } else {
    line(d, 33, by - 5, 40, by - 6, P.G1);
    line(d, 33, by - 4, 40, by - 5, P.G2);
  }
  for (const [sx, sy] of [[18, by - 6], [22, by - 8], [26, by - 8], [30, by - 7], [34, by - 11]]) {
    px(d, sx, sy, P.OL_PINK);
    px(d, sx + 1, sy, P.OL_DARK);
    px(d, sx, sy - 1, P.OL_LIGHT);
  }
  outlined(d);
  px(d, 41, by - 19, P.OUTLINE);
  px(d, 42, by - 19, P.OUTLINE);
  px(d, 41, by - 20, P.CHAR_N_LC);
  px(d, 41, by - 16, P.OL_PINK);
  line(d, 44, by - 15, 47, by - 15, P.OUTLINE);
  blit(s, d, 0, 40);
  if (hand) hand(s, k, 41, 40 + (armUp ? by - 15 : by - 6));
  return s;
}

/** An outlined doodle painted by fn(c) on a w x h canvas. */
function doodle(w, h, fn) {
  const c = canvas(w, h);
  fn(c);
  outlined(c);
  return c;
}

/** A speech bubble doodle with a tiny picture painted by fn(c, x, y). */
function bubble(fn) {
  return doodle(26, 22, (c) => {
    ellipse(c, 13, 9, 11, 8, P.ICON_BG);
    line(c, 6, 15, 3, 20, P.ICON_BG);
    line(c, 7, 15, 4, 20, P.ICON_BG);
    fn(c, 13, 9);
  });
}

const DREAMS = {
  // 2: the check-in rush: the dino at the gate with three bubbles, a bun, a bubble and a cross face (bolle, boble, bølle)
  2: {
    still(s, k) {
      blit(s, bubble((c, x, y) => ellipse(c, x, y, 5, 3.5, (nx, ny) => (ny > 0.3 ? P.W1 : P.W0))), 150, 40 - k);
      blit(s, bubble((c, x, y) => ring(c, x, y, 4, 4, P.TAP_WATER)), 182, 26 + k);
      blit(s, bubble((c, x, y) => {
        ellipse(c, x, y, 4, 4, P.CHAR_S_LC);
        line(c, x - 2, y - 2, x - 1, y - 1, P.OUTLINE);
        line(c, x + 2, y - 2, x + 1, y - 1, P.OUTLINE);
        line(c, x - 1, y + 2, x + 1, y + 2, P.OUTLINE);
      }), 214, 42 - k);
    },
    hand: null,
  },
  // 3: carbonara night: a big pan, an egg and the guanciale; a cream carton crossed out
  3: {
    still(s, k) {
      blit(s, doodle(20, 24, (c) => {
        rect(c, 3, 4, 12, 16, P.CHAR_V_LC);
        rect(c, 3, 4, 12, 3, P.CHAR_D);
        line(c, 0, 0, 19, 23, P.CHAR_E);
        line(c, 1, 0, 19, 22, P.CHAR_E);
      }), 220, 60);
      blit(s, doodle(14, 12, (c) => ellipse(c, 7, 6, 5, 4, (nx, ny) => (nx * nx + ny * ny < 0.25 ? P.GOLD : P.CHAR_V_LC))), 160, 70 - k);
      blit(s, doodle(18, 10, (c) => { for (let x = 1; x < 17; x++) for (let y = 1; y < 9; y++) px(c, x, y, (x >> 1) % 2 ? P.OL_LIGHT : P.OL_PINK); }), 186, 76 + k);
      for (let i = 0; i < 3; i++) px(s, 140 + i * 4, 92 - ((k + i) % 2) * 2, P.CHAR_N_LC);
    },
    hand(s, k, x, y) {
      const p = doodle(26, 12, (c) => {
        ellipse(c, 9, 5, 8, 3, (nx, ny) => (ny < -0.2 ? P.CHAR_Y_LC : P.CHAR_X));
        rect(c, 17, 4, 8, 2, P.CHAR_X_LC);
      });
      blit(s, p, x - 4, y - 6 + k);
    },
  },
  // 4: the storm: the dino carries an umbrella; rain lines over the page
  4: {
    still(s, k) {
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(hsh(i, 1, 4) * W);
        const y = (Math.floor(hsh(i, 2, 4) * 140) + k * 6) % 140;
        line(s, x, y, x - 2, y + 5, P.TAP_WATER);
      }
    },
    hand(s, k, x, y) {
      const u = doodle(40, 40, (c) => {
        ellipse(c, 20, 12, 18, 10, (nx, ny, xx) => (ny > 0 ? null : (xx >> 3) % 2 ? P.CHAR_D : P.OL_PINK));
        line(c, 20, 12, 20, 36, P.W2);
        line(c, 20, 36, 23, 38, P.W2);
      });
      blit(s, u, x - 20, y - 34);
    },
    armUp: true,
  },
  // 5: game night: a crate of lanterns, a string of them lit over the beach
  5: {
    still(s, k) {
      for (let x = 150; x < 290; x++) {
        const y = 40 + Math.round(10 * Math.sin(((x - 150) / 140) * Math.PI));
        px(s, x, y, P.WIRE);
        if (x % 14 === 0) {
          rect(s, x - 1, y + 1, 3, 4, (x / 14 + k) % 2 ? P.LAMP : P.GOLD);
          px(s, x, y + 1, P.BULB);
        }
      }
    },
    hand(s, k, x, y) {
      const c = doodle(22, 16, (cc) => {
        rect(cc, 1, 4, 20, 11, P.W1);
        rect(cc, 1, 4, 20, 1, P.W0);
        rect(cc, 1, 9, 20, 1, P.W2);
        for (const lx of [5, 11, 17]) rect(cc, lx - 1, 0, 3, 4, P.BULB_OFF);
      });
      blit(s, c, x - 6, y - 8 + k);
    },
  },
  // 6: the night shift: the page in the dark, the moon, a torch's beam, Tom asleep curled up
  6: {
    still(s, k) {
      for (let y = 0; y < 150; y++) for (let x = 0; x < W; x++) if ((x + y) % 3 === 0) px(s, x, y, P.UI_PANEL);
      blit(s, doodle(20, 20, (c) => ellipse(c, 10, 10, 8, 8, (nx, ny) => ((nx - 0.3) ** 2 + ny * ny < 0.4 ? P.MOON : P.MOON_CRATER))), 270, 20);
      blit(s, doodle(22, 12, (c) => {
        ellipse(c, 11, 7, 10, 4, (nx, ny, x) => ((x + k) % 3 ? P.BULB_OFF_D : P.PEG));
        rect(c, 3, 3, 3, 3, P.BULB_OFF_D);
      }), 200, GROUND - 12);
      for (let i = 0; i < 3; i++) px(s, 214 + i * 3, GROUND - 18 - i * 3 - k, P.CHAR_N_LC);
    },
    hand(s, k, x, y) {
      rect(s, x, y - 1, 6, 3, P.CHAR_X);
      for (let i = 0; i < 40; i++) {
        const half = Math.floor(i / 5);
        for (let dy = -half; dy <= half; dy++) if ((i + dy + k) % 3 === 0) px(s, x + 6 + i, y + dy, P.BULB);
      }
    },
  },
  // 7: the festa: fireworks over the hills, the dino carrying the cake
  7: {
    still(s, k) {
      for (const [cx, cy, c] of [[180, 40, P.OL_PINK], [240, 28, P.GOLD], [290, 50, P.CHAR_D]]) {
        const r = 8 + k * 3;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          line(s, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), cx + Math.cos(a) * r, cy + Math.sin(a) * r, c);
        }
      }
    },
    hand(s, k, x, y) {
      const c = doodle(20, 18, (cc) => {
        rect(cc, 2, 8, 16, 9, P.OL_LIGHT);
        rect(cc, 2, 8, 16, 2, P.CHAR_V_LC);
        rect(cc, 2, 13, 16, 1, P.OL_PINK);
        for (const cx of [6, 10, 14]) {
          rect(cc, cx, 4, 1, 4, P.CHAR_D);
          px(cc, cx, 3 - k, P.LAMP);
        }
      });
      blit(s, c, x - 6, y - 14);
    },
    armUp: false,
  },
};

/** Dream n's still frame k: the page, its doodles, the dino at x. */
function still(n, k, x = 120) {
  const s = canvas(W, H);
  blit(s, PAGE, 0, 0);
  const d = DREAMS[n];
  d.still(s, k);
  blit(s, dino(k, d.hand, d.armUp), x, GROUND - 98);
  return s;
}

/** Registers nap dreams 2-7 (put(ctx, sprite, x, y) draws a sprite; dream1 shows the same). */
export function registerDreams(registerArt, put) {
  for (const n of [2, 3, 4, 5, 6, 7]) {
    const frames = [still(n, 0), still(n, 1)];
    registerArt('scene:dream' + n, {
      frames,
      anchor: [0, 0],
      draw(ctx, t) {
        put(ctx, frames[Math.floor(t * 3) % 2], 0, 0);
      },
    });
  }
}
