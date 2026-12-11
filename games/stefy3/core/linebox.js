/** linebox.js - the line box: the fixed 1-row slot at the view's bottom every worded line is said in, and its layout */
// Mikkel's ask (10 Dec) and the prototype gate (11 Dec): one line at a time, full width, the speaker's name first in their
// own ink, no key to advance and no stop to walking. Overheard talk and chatter stay small bubbles in the world.
import { wrap } from './font.js';

export const BOX_X = 2;
export const BOX_W = 316;
export const BOX_PAD = 4;
export const BOX_INNER_W = BOX_W - 2 * BOX_PAD;
export const BOX_ROWS = 1;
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

/** A line that stays a small bubble in the world: overheard talk and its reply, and chatter. Every other line is boxed. */
export function inWorld(item) {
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
