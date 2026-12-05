/** leads2.js - Stefy's and Mikkel's poses for days 2-7 (A2), drawn over their signed frames; day 1's frames are untouched */
// Stefy: stamp (her `!impissed` foot), squashed (flat, a comic beat). Mikkel: wobble, hammer, cook, torch (held, idle
// and walk). A facing without its own frames falls back to the front (gfx/art.js actorFrame).
import { paint, column, shift } from './kit.js';
import { STEFY } from './stefy.js';
import { MIKKEL } from './mikkel.js';

const S = STEFY.actions;
const M = MIKKEL.actions;
const SF = S.idle.front[0];
const SB = S.idle.back[0];
const SL = S.idle.left[0];
const MF = M.idle.front[0];
const MB = M.idle.back[0];

// her fists on her hips, elbows out; the left foot up, then stamped down
const FISTS = [...column(3, 12, 15, '.'), ...column(12, 12, 15, '.'), [2, 12, 'ss'], [2, 13, 's'], [2, 14, 'sss'],
  [12, 12, 'ss'], [13, 13, 's'], [11, 14, 'sss']];
const FOOT_UP = [[0, 22, '.....zz..ss.....'], [0, 23, '.........zz.....']];

// squashed flat: every other row of her (the eyes and feet kept), a pancake
const FLAT_ROWS = [0, 1, 2, 4, 5, 7, 9, 11, 13, 15, 17, 20, 23, 24];
const flat = (g) => FLAT_ROWS.map((y) => g[y]);

/** Stefy's A2 actions (merged over her signed def). */
export const STEFY_A2 = {
  stamp: { front: [paint(paint(SF, FISTS), FOOT_UP), paint(SF, FISTS)], back: [paint(paint(SB, FISTS), FOOT_UP), paint(SB, FISTS)] },
  squashed: { front: [flat(SF)], back: [flat(SB)], left: [flat(SL)] },
};

// Mikkel's arms out for balance, the body rocking a pixel each way over his planted legs
const ARMS_OUT = [...column(3, 14, 19, '.'), ...column(12, 14, 19, '.'), [1, 13, 'ss'], [13, 13, 'ss']];
const rock = (g) => [shift(paint(g, ARMS_OUT), 1, 20, 1), shift(paint(g, ARMS_OUT), 1, 20, -1)];
// the hammer: up over his head, then down at arm's length
const HAMMER_UP = [...column(12, 14, 19, '.'), ...column(13, 9, 13, 's'), ...column(13, 6, 8, 'K'), [12, 5, 'XXX']];
const HAMMER_DOWN = [...column(12, 14, 19, '.'), [13, 14, 'ss'], [15, 14, 'K'], [15, 15, 'K'], [13, 16, 'XXX']];
// a pot held at his belt, the spoon going round, a wisp of steam
const POT = [[3, 17, 'VVVVVVVVVV'], [3, 18, 'XXXXXXXXXX'], [4, 19, 'XXXXXXXX'], [5, 16, 'v']];
const SPOON = (x) => [[x, 15, 'W'], [x, 16, 'W']];
// the torch in his right hand, pointing ahead (gold lens)
const TORCH_F = [[13, 19, 'XF']];
const TORCH_B = [[13, 19, 'X']];
const TORCH_L = [...column(7, 14, 18, 'p'), [7, 19, 'K'], [4, 19, 'FXX']];
const withTorch = (frames, edits) => frames.map((g) => paint(g, edits));

/** Mikkel's A2 actions (merged over his signed def). */
export const MIKKEL_A2 = {
  wobble: { front: rock(MF), back: rock(MB) },
  hammer: { front: [paint(MF, HAMMER_UP), paint(MF, HAMMER_DOWN)], back: [paint(MB, HAMMER_UP), paint(MB, HAMMER_DOWN)] },
  cook: { front: [paint(MF, [...POT, ...SPOON(6)]), paint(MF, [...POT, ...SPOON(9)])] },
  torch: { front: withTorch(M.idle.front, TORCH_F), back: withTorch(M.idle.back, TORCH_B), left: withTorch(M.idle.left, TORCH_L) },
  torchWalk: { front: withTorch(M.walk.front, TORCH_F), back: withTorch(M.walk.back, TORCH_B), left: withTorch(M.walk.left, TORCH_L) },
};
