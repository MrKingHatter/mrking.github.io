/** kit.js - the sample's Spr for the places' procedural art: px, rect, hard-alpha blit and the code outline */
import { makeSprite, pixelOf, addOutline, decodeGrid } from '../../sprites.js';
import { PALETTE } from '../../palette.js';

export const P = PALETTE;
export { hsh } from '../../ground.js';

/** A w x h sprite with the sample's drawing calls (set, rect, blit, outline); colours are packed palette colours. */
export function spr(w, h) {
  const o = makeSprite(w, h);
  o.set = (x, y, c) => {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && x < w && y >= 0 && y < h) o.px[y * w + x] = pixelOf(c);
  };
  o.rect = (x, y, rw, rh, c) => {
    for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) o.set(xx, yy, c);
  };
  o.has = (x, y) => x >= 0 && x < w && y >= 0 && y < h && o.px[y * w + x] !== 0;
  o.blit = (src, x, y) => {
    for (let yy = 0; yy < src.h; yy++) {
      for (let xx = 0; xx < src.w; xx++) {
        const p = src.px[yy * src.w + xx];
        const X = x + xx;
        const Y = y + yy;
        if (p && X >= 0 && X < w && Y >= 0 && Y < h) o.px[Y * w + X] = p;
      }
    }
  };
  o.outline = (c = P.OUTLINE) => addOutline(o, c);
  return o;
}

/** A key-map grid decoded (outlined unless outline is null) as a kit sprite. */
export function grid(rows, opts) {
  const s = decodeGrid(rows, opts);
  const o = spr(s.w, s.h);
  o.px.set(s.px);
  return o;
}

/** True when pixel (x, y) lies in the ellipse at (cx, cy) with radii rx, ry. */
export function inEllipse(x, y, cx, cy, rx, ry) {
  const nx = (x + 0.5 - cx) / rx;
  const ny = (y + 0.5 - cy) / ry;
  return nx * nx + ny * ny <= 1;
}

/** The sample's 3x5 sign font (the reception board and the camp sign). */
export const FONT3 = {
  R: ['##.', '#.#', '##.', '#.#', '#.#'], E: ['###', '#..', '##.', '#..', '###'],
  C: ['.##', '#..', '#..', '#..', '.##'], P: ['##.', '#.#', '##.', '#..', '#..'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'], I: ['#', '#', '#', '#', '#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], S: ['.##', '#..', '.#.', '..#', '##.'],
  F: ['###', '#..', '##.', '#..', '#..'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  ' ': ['..', '..', '..', '..', '..'],
};

/** The width of a text in FONT3 (one px between glyphs). */
export function font3Width(text) {
  return [...text].reduce((a, ch) => a + FONT3[ch][0].length + 1, 0) - 1;
}

/**
 * Draws a text in FONT3 at (x, y); skip(i) leaves a glyph out (its place kept). board: the board's inner rect
 * { x, y, w, h } the text is written on, kept on the sprite (s.texts) so the text-fit check sees every board's text.
 */
export function font3(s, text, x, y, c, skip = () => false, board = null) {
  (s.texts = s.texts || []).push({ text, x, y, w: font3Width(text), h: 5, board });
  [...text].forEach((ch, i) => {
    const g = FONT3[ch];
    if (!skip(i, ch)) g.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) if (row[xx] === '#') s.set(x + xx, y + yy, c); });
    x += g[0].length + 1;
  });
}
