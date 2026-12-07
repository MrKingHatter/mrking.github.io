/** disasters2.js - the disaster pieces of days 2-7 (A2; 'scene:<id>'): looping props and effects drawn at the actor or the moved thing */
// Same shape as day 1's (disasters.js): frames looped at fps, on: 'S' | 'M' | a thing or guest id, anchor: the sprite
// pixel set on the actor's feet / the thing's bottom centre. Props are outlined; water, wind, smoke and fire are soft.
import { PALETTE as P } from '../../palette.js';
import { canvas, px, rect, ellipse, ring, line, hsh, outlined } from './paint.js';

const range = (n, f) => Array.from({ length: n }, (_, k) => f(k));

/** hammerSpin (day 2, job 8, S): the sledgehammer too heavy for her, swinging her round; a whoosh ring at her waist. */
function hammerSpin(k) {
  const s = canvas(44, 34);
  const a = (k / 4) * Math.PI * 2;
  ring(s, 22, 20, 18, 5, P.CHAR_N_LC, a + 0.6, a + 2.4);
  const hx = 22 + Math.cos(a) * 18;
  const hy = 20 + Math.sin(a) * 5;
  const h = canvas(44, 34);
  line(h, 22, 20, hx, hy, P.W1);
  rect(h, Math.round(hx) - 2, Math.round(hy) - 2, 5, 4, P.CHAR_X);
  rect(h, Math.round(hx) - 2, Math.round(hy) - 2, 5, 1, P.ST1);
  outlined(h);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 44; x++) if (h.px[y * 44 + x]) s.px[y * 44 + x] = h.px[y * 44 + x];
  return s;
}

/** hedgePicked (day 2, job 11, M): the whole oleander hedge in his arms, petals dropping. */
function hedgePicked(k) {
  const s = canvas(26, 40);
  const b = canvas(26, 40);
  ellipse(b, 13, 16, 11, 8, (nx, ny, x, y) => (hsh(x, y, 61) > 0.72 ? (hsh(x, y, 62) > 0.5 ? P.OL_PINK : P.OL_LIGHT) : ny > 0.3 ? P.G3 : P.G2));
  outlined(b);
  for (let i = 0; i < b.px.length; i++) if (b.px[i]) s.px[i] = b.px[i];
  for (let i = 0; i < 4; i++) px(s, 4 + i * 6, 26 + ((k * 5 + i * 3) % 12), i % 2 ? P.OL_PINK : P.OL_LIGHT);
  return s;
}

/** penguinSea (day 2, job 10, M scares the gull): Joel's penguin bobbing in a ring of ripples. */
function penguinSea(k) {
  const s = canvas(20, 14);
  ring(s, 10, 10, 8 + k, 2.4, P.TAP_WATER_LIGHT);
  const b = k % 2;
  rect(s, 8, 4 + b, 4, 5, P.CHAR_X_LC);
  rect(s, 9, 5 + b, 2, 3, P.CHAR_V_LC);
  px(s, 10, 6 + b, P.CHAR_O);
  ellipse(s, 10, 10, 5, 1.4, P.TAP_WATER);
  return s;
}

/** creamFire (day 3, job 13, M at the pan): cream boiling over, then flames from the pan he holds. */
function creamFire(k) {
  const s = canvas(24, 40);
  for (let i = 0; i < 5; i++) {
    const x = 6 + i * 3;
    const hgt = 4 + Math.round(hsh(i, k, 71) * 6);
    for (let y = 0; y < hgt; y++) rect(s, x, 16 - y, y > hgt - 3 ? 1 : 2, 1, y > hgt - 3 ? P.GOLD : y > 2 ? P.LAMP : P.CHAR_E);
  }
  rect(s, 5, 17, 14, 1, P.CHAR_W_LC);
  px(s, 6 + k, 18, P.CHAR_W_LC);
  return s;
}

/** burntPizza (day 3, job 14, S at the oven): black smoke rolling out of the oven's mouth. */
function burntPizza(k) {
  const s = canvas(30, 40);
  for (let i = 0; i < 4; i++) {
    const p = (k / 3 + i / 4) % 1;
    ellipse(s, 15 + Math.sin(p * 6 + i) * 3, 34 - p * 30, 3 + p * 4, 2.5 + p * 3, (nx, ny) => (ny < -0.3 ? P.CHAR_X : P.CHAR_X_LC));
  }
  return s;
}

/** planksFloat (day 3, job 15, the wrong order): the planks drifting off down the stream. */
function planksFloat(k) {
  const s = canvas(40, 30);
  for (let i = 0; i < 3; i++) {
    const y = 4 + i * 9 + k * 2;
    const x = 4 + i * 6 + k;
    rect(s, x, y, 18, 3, P.W1);
    rect(s, x, y + 2, 18, 1, P.W2);
    ring(s, x + 9, y + 3, 11, 1.6, P.TAP_WATER_LIGHT, 0, Math.PI);
  }
  return s;
}

/** wasps (day 3, job 16, a fight): three wasps buzzing round the jam in loops. */
function wasps(k) {
  const s = canvas(30, 24);
  for (let i = 0; i < 3; i++) {
    const a = (k / 4 + i / 3) * Math.PI * 2;
    const x = Math.round(15 + Math.cos(a) * 10);
    const y = Math.round(10 + Math.sin(a * 2) * 5);
    rect(s, x, y, 3, 2, P.GOLD);
    px(s, x + 1, y, P.CHAR_X_LC);
    px(s, x, y - 1 - (k % 2), P.CHAR_L_LC);
    px(s, x + 2, y - 1 - ((k + 1) % 2), P.CHAR_L_LC);
  }
  return s;
}

/** eggsWobble (day 4, job 17, M alone): the nest held high over his head, its eggs rocking. */
function eggsWobble(k) {
  const s = canvas(22, 44);
  const t = k % 2 ? 1 : -1;
  const n = canvas(22, 44);
  ellipse(n, 11 + t, 6, 8, 3, (nx, ny, x) => ((x + k) % 3 ? P.W1 : P.W2));
  for (const x of [7, 11, 15]) {
    rect(n, x + t * (x === 11 ? -1 : 1), 2, 2, 3, P.CHAR_L_LC);
    px(n, x + t * (x === 11 ? -1 : 1), 2, P.CHAR_N_LC);
  }
  outlined(n);
  for (let i = 0; i < n.px.length; i++) if (n.px[i]) s.px[i] = n.px[i];
  px(s, 2, 4 - (k % 2), P.CHAR_N_LC);
  px(s, 19, 5 + (k % 2), P.CHAR_N_LC);
  return s;
}

/** inBush (day 4, job 18): Charmie barked him into a bush; the bush shaking over him, his shoes sticking out. */
function inBush(k) {
  const s = canvas(32, 30);
  const b = canvas(32, 30);
  ellipse(b, 16 + (k % 2), 15, 14, 12, (nx, ny, x, y) => (ny > 0.4 ? P.G4 : hsh(x >> 1, y, 81 + k) > 0.6 ? P.G1 : nx + ny > 0.2 ? P.G3 : P.G2));
  rect(b, 9, 26, 4, 3, P.CHAR_Z);
  rect(b, 19, 26, 4, 3, P.CHAR_Z);
  outlined(b);
  for (let i = 0; i < b.px.length; i++) if (b.px[i]) s.px[i] = b.px[i];
  return s;
}

/** blownAway (day 4, job 19, S holds a tent): the storm's wind streaks past her as she lifts off a little. */
function blownAway(k) {
  const s = canvas(40, 34);
  for (let i = 0; i < 6; i++) {
    const y = 3 + i * 5;
    const x = ((k * 9 + i * 13) % 30) - 4;
    line(s, x, y, x + 8 + (i % 3) * 3, y, i % 2 ? P.CHAR_N_LC : P.CHAR_L_LC);
  }
  ellipse(s, 20, 32, 6, 1.2, P.SSH);
  return s;
}

/** underPillow (day 4, job 20, M): he hides under Charmie's pillow himself, the pillow trembling on his head. */
function underPillow(k) {
  const s = canvas(22, 40);
  const b = canvas(22, 40);
  ellipse(b, 11, 6 + (k % 2), 10, 5, (nx, ny) => (ny > 0.3 ? P.CHAR_V : nx < -0.3 ? P.CHAR_N_LC : P.CHAR_V_LC));
  outlined(b);
  for (let i = 0; i < b.px.length; i++) if (b.px[i]) s.px[i] = b.px[i];
  px(s, 0, 4 + (k % 2), P.CHAR_N_LC);
  px(s, 21, 5 - (k % 2), P.CHAR_N_LC);
  return s;
}

/** cactus (day 4, job 22, M picks the wrong plant): the cactus in his hands, and the "ouch" spark. */
function cactus(k) {
  const s = canvas(24, 40);
  const b = canvas(24, 40);
  rect(b, 10, 10, 4, 10, P.G2);
  rect(b, 12, 10, 2, 10, P.G3);
  rect(b, 6, 13, 3, 2, P.G2);
  rect(b, 6, 10, 2, 3, P.G2);
  rect(b, 15, 12, 3, 2, P.G2);
  rect(b, 16, 9, 2, 3, P.G2);
  rect(b, 8, 20, 8, 4, P.T1);
  outlined(b);
  for (let i = 0; i < b.px.length; i++) if (b.px[i]) s.px[i] = b.px[i];
  const o = k % 2;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(s, 20 + sx * (2 + o), 6 + sy * (2 + o), P.GOLD);
  return s;
}

/** gullBad (day 5, job 29, M ends the boss fight badly): feathers everywhere, falling and turning. */
function gullBad(k) {
  const s = canvas(36, 40);
  for (let i = 0; i < 8; i++) {
    const x = 2 + Math.floor(hsh(i, 1, 91) * 32);
    const y = (Math.floor(hsh(i, 2, 91) * 34) + k * 4) % 36;
    px(s, x, y, P.CHAR_V_LC);
    px(s, x + ((i + k) % 2 ? 1 : -1), y, P.CHAR_V);
  }
  return s;
}

/** towelFace (day 6, job 32, M): the towel meant for the mannequin over her face, its stripes hanging down. */
function towelFace(k) {
  const s = canvas(20, 30);
  const b = canvas(20, 30);
  for (let y = 1; y < 14 + (k % 2); y++) {
    const half = y < 4 ? 4 + y : 8;
    for (let x = 10 - half; x < 10 + half; x++) px(b, x, y, (y >> 1) % 2 ? P.CHAR_D : P.CHAR_N_LC);
  }
  outlined(b);
  for (let i = 0; i < b.px.length; i++) if (b.px[i]) s.px[i] = b.px[i];
  return s;
}

/** tomHiss (day 6, job 34, M grabs Duckie): Tom's hiss, three jagged strokes beside him. */
function tomHiss(k) {
  const s = canvas(24, 16);
  const o = k % 2;
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 4;
    rect(s, 17 + o + (i % 2), y, 5, 1, P.CHAR_E);
  }
  return s;
}

/** Registers the disaster pieces of days 2-7. */
export function registerDisasters2(registerArt) {
  registerArt('scene:hammerSpin', { on: 'S', fps: 8, frames: range(4, hammerSpin), anchor: [22, 33] });
  registerArt('scene:hedgePicked', { on: 'M', fps: 4, frames: range(3, hedgePicked), anchor: [13, 39] });
  registerArt('scene:penguinSea', { on: 'penguin', fps: 4, frames: range(3, penguinSea), anchor: [10, 13] });
  registerArt('scene:creamFire', { on: 'M', fps: 8, frames: range(4, creamFire), anchor: [12, 39] });
  registerArt('scene:burntPizza', { on: 'oven', fps: 5, frames: range(3, burntPizza), anchor: [15, 39] });
  registerArt('scene:planksFloat', { on: 'planks', fps: 3, frames: range(3, planksFloat), anchor: [20, 29] });
  registerArt('scene:wasps', { on: 'jam', fps: 10, frames: range(4, wasps), anchor: [15, 23] });
  registerArt('scene:eggsWobble', { on: 'M', fps: 4, frames: range(2, eggsWobble), anchor: [11, 43] });
  registerArt('scene:inBush', { on: 'M', fps: 6, frames: range(2, inBush), anchor: [16, 29] });
  registerArt('scene:blownAway', { on: 'S', fps: 8, frames: range(4, blownAway), anchor: [20, 33] });
  registerArt('scene:underPillow', { on: 'M', fps: 6, frames: range(2, underPillow), anchor: [11, 39] });
  registerArt('scene:cactus', { on: 'M', fps: 4, frames: range(2, cactus), anchor: [12, 39] });
  registerArt('scene:gullBad', { on: 'M', fps: 6, frames: range(4, gullBad), anchor: [18, 39] });
  // day 5's boss fight given to him: the same feathers
  registerArt('scene:gullBoss', { on: 'M', fps: 6, frames: range(4, gullBad), anchor: [18, 39] });
  registerArt('scene:towelFace', { on: 'S', fps: 3, frames: range(2, towelFace), anchor: [10, 29] });
  registerArt('scene:tomHiss', { on: 'tom', fps: 6, frames: range(2, tomHiss), anchor: [12, 15] });
  // day 7's mix-ups are the week's own again: the cream on fire, the feathers, him under the dog's pillow
  registerArt('scene:festaCream', { on: 'M', fps: 8, frames: range(4, creamFire), anchor: [12, 39] });
  registerArt('scene:gullBoss7', { on: 'M', fps: 6, frames: range(4, gullBad), anchor: [18, 39] });
  registerArt('scene:pillowAgain', { on: 'M', fps: 6, frames: range(2, underPillow), anchor: [11, 39] });
}
