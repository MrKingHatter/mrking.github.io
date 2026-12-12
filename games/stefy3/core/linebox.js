/** linebox.js - the line box: the fixed slot at the view's bottom every worded line is said in, and its layout */
// Mikkel's ask (10 Dec) and the prototype gate (11 Dec): one line at a time, full width, the speaker's name first in their
// own ink, no stop to walking. Playtest 3 (12 Dec): overheard talk and chatter are said here too (no world bubbles), the
// speaker's portrait (their face from their own sprite) sits at the box's left, and the line types out.
import { wrap } from './font.js';

export const BOX_X = 2;
export const BOX_W = 316;
export const BOX_PAD = 4;
// the portrait: a FACE_PX square of the speaker's sprite drawn PORTRAIT_SCALE times, in a frame at the box's left
export const FACE_PX = 10;
export const PORTRAIT_SCALE = 2;
export const PORTRAIT_W = FACE_PX * PORTRAIT_SCALE + 4;
export const BOX_INNER_W = BOX_W - 2 * BOX_PAD - PORTRAIT_W;
export const BOX_ROWS = 2;
export const BOX_H = BOX_ROWS * 10 + 4;
export const BOX_Y = 180 - 2 - BOX_H;
// the key bar's bottom row sits on a fixed row just above the slot, whether a line is up or not (never a jump)
export const KEYBAR_Y = BOX_Y - 14;
// the camera keeps her this much higher in the view (fixed, never moved by a line), and may look this far past the
// map's south edge, so she is never under the slot or the key bar
export const CAM_BIAS = Math.round(BOX_H / 2);
export const CAM_SOUTH = BOX_H + 2;

// each speaker's name ink on the box's dark frame: light, and a hue of their own (no two of one day's cast alike)
export const NAME_INK = {
  S: '#7fb0ff', M: '#ffa040', emma: '#ff9cf0', cyclist: '#7ee07e', joel: '#5ee0d8', ollie: '#ffe08a', andri: '#ff7f8f',
  fisherman: '#c8c890', germanKid: '#c0ff60', dutchWoman: '#c8a8ff', dutchMan: '#c8a8ff', ricky: '#d0d0e0', tom: '#c8f070',
  liiv: '#a8f0d8', brambuska: '#e8b080', charmie: '#ffffff', frenchGuest: '#a890ff', ju: '#ffc8a8', yguest: '#9ad0d0',
};
const NAME_INK_ELSE = '#faf0de';

/** A line heard only near its speaker: overheard talk and its reply, and chatter (said in the box while they are in view). */
export function heardNear(item) {
  return !!item && (item.kind === 'overheard' || item.kind === 'chatter' || String(item.conv || '').startsWith('amb:'));
}

/** The name the box leads a line with: 'Stefy', 'Mikkel', or the guest's name ('The cyclist'). */
export function speakerName(who, people) {
  if (who === 'S') return 'Stefy';
  if (who === 'M') return 'Mikkel';
  return String(people?.get(who)?.name || who).replace(/^the /, 'The ');
}

/** The ink a speaker's name is drawn in. */
export function nameInk(who) {
  return NAME_INK[who] || NAME_INK_ELSE;
}

/** The box's rows for a line: its text wrapped at the inner width after the "Name: " lead. */
export function boxRows(name, text) {
  return wrap(name + ': ' + text, BOX_INNER_W);
}

/**
 * Where a speaker's face lies in their sprite: the top-left of the FACE_PX square from the top of the head (its first
 * opaque row), centred on the head's opaque columns. Read from the sprite's own pixels, so the portrait is always the face
 * the player sees walking about.
 */
export function faceRect(sprite) {
  const { w, h, data } = sprite;
  const opaque = (x, y) => data[(y * w + x) * 4 + 3] > 0;
  let top = 0;
  while (top < h - 1 && ![...Array(w).keys()].some(x => opaque(x, top))) top++;
  let x0 = w;
  let x1 = -1;
  for (let y = top; y < Math.min(h, top + FACE_PX); y++) {
    for (let x = 0; x < w; x++) {
      if (!opaque(x, y)) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
    }
  }
  const cx = x1 >= x0 ? (x0 + x1 + 1) / 2 : w / 2;
  const x = Math.max(0, Math.min(w - FACE_PX, Math.round(cx - FACE_PX / 2)));
  const y = Math.max(0, Math.min(h - FACE_PX, top));
  return { x, y, w: Math.min(FACE_PX, w), h: Math.min(FACE_PX, h) };
}
