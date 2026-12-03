/** disasters.js - day 1's disaster pieces ('scene:<disasterId>'): looping props and effects drawn at the actor or the moved thing */
// Each def: frames (looped from the disaster's start at fps), on: 'S' | 'M' | a moved thing or guest id, anchor: the
// sprite pixel set on the actor's feet / the thing's bottom centre. Effects have no outline (water and dust are soft).
import { PALETTE as P } from '../../palette.js';
import { canvas, px, ellipse, ring, line, hsh, fromGrid } from './paint.js';

// wrapped (j2): the string lights coiled round her three times, the rest in a heap at her feet; the bulbs twinkle.
// 20 wide over her 16 (her feet at 10, 25); 3 = wire, 1 / 2 = lit bulbs.
const COIL = [
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '.31333313...........',
  '.........333213333..',
  '....................',
  '....................',
  '....................',
  '....................',
  '..33213333..........',
  '..........3331333...',
  '....................',
  '....................',
  '...313333...........',
  '.........3331332....',
  '...............33...',
  '............313321..',
  '...........3.3313.3.',
  '...........1.3..3.2.',
  '............331333..',
];

const swapBulbs = (g) => g.map(r => r.replace(/[12]/g, c => (c === '1' ? '2' : '1')));

/** stuckPine (j3): needles and a twig shaken loose, falling past her. */
function needles(k) {
  const s = canvas(24, 40);
  for (let i = 0; i < 9; i++) {
    const x = 1 + Math.floor(hsh(i, 1, 31) * 22);
    const y = Math.floor(hsh(i, 2, 31) * 36 + k * 4) % 36;
    const c = i % 3 === 0 ? P.G3 : P.G2;
    if (i % 2) {
      px(s, x, y, c);
      px(s, x + 1, y + 1, c);
    } else {
      px(s, x, y + 1, c);
      px(s, x + 1, y, c);
    }
  }
  const ty = (8 + k * 5) % 34;
  const tx = 4 + ((k * 3) % 14);
  px(s, tx, ty, P.W1);
  px(s, tx + 1, ty, P.W1);
  px(s, tx + 2, ty + 1, P.W2);
  px(s, tx + 1, ty - 1, P.G2);
  return s;
}

/** tentSea (j4): the tent's foot under water, a ring of ripples and the splash's drops rising and falling. */
function splash(k) {
  const s = canvas(40, 18);
  const cx = 20;
  const wl = 12;
  ring(s, cx, wl + 1.5, 14 + k * 2, 3 + k * 0.6, P.TAP_WATER_LIGHT, 0, Math.PI);
  ellipse(s, cx, wl + 1.5, 11, 3, (nx, ny, x) => (ny < -0.45 ? ((x + k) % 3 ? P.CHAR_N_LC : P.TAP_WATER_LIGHT) : ny < 0.2 ? P.TAP_WATER_LIGHT : P.TAP_WATER));
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const p = (k / 3 + i / 6) % 1;
    const x = cx + side * (7 + p * 9 + (i >> 1));
    const y = wl - 1 - p * (1 - p) * 4 * (7 + (i % 3) * 2);
    px(s, x, y, P.TAP_WATER_LIGHT);
    px(s, x, y + 1, P.TAP_WATER);
    if (p < 0.3) px(s, x, y - 1, P.CHAR_N_LC);
  }
  return s;
}

/**
 * ciaoBolle (j5): the gate road's dust puffing up behind his wheels, and over his head the cross-shaped anger mark
 * (pulsing), so the cause reads at a glance: Mikkel's greeting offended him.
 */
function dust(k) {
  const s = canvas(40, 48);
  for (let i = 0; i < 6; i++) {
    const a = (k / 4 + i / 6) % 1;
    const side = i % 2 ? 1 : -1;
    const x = 20 + side * (2 + a * 14);
    const y = 45 - a * 6;
    const r = 0.9 + 2.6 * Math.sin(Math.PI * a);
    ellipse(s, x, y, r, r * 0.8, (nx, ny) => (ny > 0.35 ? P.S2 : nx < -0.2 && ny < -0.2 ? P.S0 : P.S1));
  }
  // the anger mark: four bent strokes round an empty middle, a pixel further out on every other frame
  const o = k % 2;
  const cx = 30;
  const cy = 20;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = cx + sx * (2 + o);
    const y = cy + sy * (2 + o);
    px(s, x, y, P.T3);
    px(s, x + sx, y, P.T1);
    px(s, x, y + sy, P.T1);
  }
  return s;
}

/** soaked (j6): the leak's spray falling on her, its splashes and a puddle at her feet. */
function spray(k) {
  const s = canvas(26, 36);
  for (let i = 0; i < 8; i++) {
    const x = 2 + Math.floor(i * 3 + hsh(i, 5, 17) * 2);
    const y = (Math.floor(hsh(i, 3, 17) * 32) + k * 8) % 32;
    px(s, x, y, P.TAP_WATER);
    px(s, x, y + 1, P.TAP_WATER_LIGHT);
    px(s, x, y + 2, P.TAP_WATER_LIGHT);
  }
  ellipse(s, 13, 34, 10, 1.6, (nx, ny, x) => (ny < 0 && (x + k) % 4 === 0 ? P.TAP_WATER_LIGHT : P.TAP_WATER));
  const b = k % 2;
  px(s, 3 + b, 31 - b, P.TAP_WATER_LIGHT);
  px(s, 22 - b, 31 - b, P.TAP_WATER_LIGHT);
  px(s, 6 - b, 32, P.TAP_WATER);
  px(s, 19 + b, 32, P.TAP_WATER);
  line(s, 2, 0, 3, 1, P.TAP_WATER_LIGHT);
  line(s, 23, 0, 22, 1, P.TAP_WATER_LIGHT);
  return s;
}

const range = (n, f) => Array.from({ length: n }, (_, k) => f(k));

/** Registers day 1's disaster pieces. */
export function registerDisasters(registerArt) {
  registerArt('scene:wrapped', { on: 'S', fps: 3, frames: [fromGrid(COIL, 'wrapped#0', null), fromGrid(swapBulbs(COIL), 'wrapped#1', null)],
    anchor: [10, 24] });
  registerArt('scene:stuckPine', { on: 'S', fps: 6, frames: range(4, needles), anchor: [12, 39] });
  registerArt('scene:tentSea', { on: 'tent', fps: 5, frames: range(3, splash), anchor: [20, 13] });
  registerArt('scene:ciaoBolle', { on: 'cyclist', fps: 8, frames: range(4, dust), anchor: [20, 47] });
  registerArt('scene:soaked', { on: 'S', fps: 10, frames: range(4, spray), anchor: [13, 35] });
}

