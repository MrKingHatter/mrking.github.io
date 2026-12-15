/** kitchen.js - the cooking card's pictures (playtest 4, 3.2): the counter, pan, knob, tomato timer, ingredients, her note */
// Drawn straight onto the 320 x 180 frame with rects (no sheet): each ingredient its own silhouette, the pan its states and
// messes, the note her handwriting on taped paper. Lowercase hex, the palette's warm kitchen tones.
import { drawText, textWidth } from '../../../core/font.js';

const R = (ctx, c, x, y, w, h) => {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

/** The counter backdrop: tiles over a wooden top, the stove ring at (cx, cy). */
export function drawCounter(ctx, x, y, w, h) {
  R(ctx, '#e8dcc0', x, y, w, h);
  for (let ty = y; ty < y + h - 34; ty += 12) {
    for (let tx = x + ((ty - y) / 12 % 2 ? 6 : 0); tx < x + w; tx += 12) R(ctx, '#f2e8d0', tx + 1, ty + 1, 10, 10);
  }
  R(ctx, '#8a5a3a', x, y + h - 34, w, 34);
  R(ctx, '#a8744a', x, y + h - 34, w, 3);
  for (let gx = x + 9; gx < x + w; gx += 23) R(ctx, '#7a4e32', gx, y + h - 30, 1, 30);
}

/** The ring and its flame (3 frames on t), the pan on it: state empty | oil | raw | crispy | pepper | pasta | done | eggs. */
export function drawBigPan(ctx, cx, cy, state, heat, t, mess) {
  R(ctx, '#3a3a40', cx - 26, cy + 8, 52, 6);
  if (heat) {
    const f = Math.floor(t * 9) % 3;
    for (let i = 0; i < 7; i++) R(ctx, (i + f) % 2 ? '#f08030' : '#f0c040', cx - 21 + i * 6, cy + 4 - ((i + f) % 3), 3, 4 + ((i + f) % 3));
  }
  R(ctx, '#2a2228', cx - 28, cy - 6, 56, 12);
  R(ctx, '#4a3e46', cx - 26, cy - 8, 52, 4);
  R(ctx, '#2a2228', cx + 28, cy - 4, 22, 4);
  R(ctx, '#6a4a3a', cx + 42, cy - 5, 10, 6);
  const fills = { oil: ['#c8a040'], raw: ['#e8a0a0', '#c05a4a'], crispy: ['#c06a3a', '#7a3a20'], pepper: ['#c06a3a', '#2a2228'],
    pasta: ['#f0d080', '#c06a3a'], done: ['#f4dc90', '#c06a3a'], eggs: ['#f8e070', '#c06a3a'], rice: ['#fff4e8', '#e0d8c8'],
    stock: ['#d8a050', '#fff4e8'], creamy: ['#f4e8c8', '#fff4e8'] };
  const f = fills[state];
  if (f) {
    R(ctx, f[0], cx - 24, cy - 7, 48, 4);
    if (f[1]) for (let i = 0; i < 9; i++) R(ctx, f[1], cx - 22 + ((i * 11) % 44), cy - 7 + (i % 2), 3, 2);
  }
  if (heat && state && state !== 'empty') {
    const k = (t * 1.2) % 1;
    R(ctx, '#f4ecd8', cx - 8 + Math.sin(t * 3) * 3, cy - 12 - k * 14, 2, 2);
    R(ctx, '#f4ecd8', cx + 8 + Math.sin(t * 2) * 3, cy - 16 - k * 10, 2, 2);
  }
  // a mess shows in the pan: a cream swirl, scrambled lumps, raw pink, the wrong cheese
  if (mess) {
    const c = { cream: '#fffaf0', scrambled: '#f8e070', raw: '#f0a0b0', parmesan: '#f0d890', order: '#9a6a4a' }[mess.kind === 'decoy' ? mess.thing : mess.kind] || '#fffaf0';
    for (let i = 0; i < 6; i++) R(ctx, c, cx - 18 + i * 7, cy - 9 - (i % 2) * 2, 5, 3);
  }
}

/** The heat knob, 12 x 12, its mark up (off) or turned right (on). */
export function drawKnob(ctx, x, y, on) {
  R(ctx, '#3a3a40', x + 1, y, 10, 12);
  R(ctx, '#3a3a40', x, y + 1, 12, 10);
  R(ctx, '#6a6a74', x + 2, y + 2, 8, 8);
  if (on) R(ctx, '#f08030', x + 7, y + 5, 4, 2);
  else R(ctx, '#f4ecd8', x + 5, y + 1, 2, 4);
}

/** The tomato timer: 16 x 16, its dial turned by `left / total`, shaking as it rings. */
export function drawTimer(ctx, x, y, left, total, ringing, t) {
  const sx = ringing ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0;
  R(ctx, '#d84a3a', x + 2 + sx, y + 3, 12, 12);
  R(ctx, '#d84a3a', x + 1 + sx, y + 5, 14, 8);
  R(ctx, '#f07a5a', x + 4 + sx, y + 5, 3, 3);
  R(ctx, '#4a8a3a', x + 6 + sx, y, 4, 3);
  const a = (total ? Math.max(0, left) / total : 0) * Math.PI * 2 - Math.PI / 2;
  R(ctx, '#f4ecd8', x + 8 + sx + Math.cos(a) * 4, y + 9 + Math.sin(a) * 4, 2, 2);
}

// an ingredient's picture, 20 x 16: a list of rects [colour, x, y, w, h]
const PICS = {
  guanciale: [['#8a5a3a', 0, 10, 20, 6], ['#f4dcd0', 3, 3, 14, 8], ['#c05a4a', 3, 5, 14, 2], ['#c05a4a', 3, 8, 14, 2]],
  pecorino: [['#c8a050', 2, 6, 16, 9], ['#f4e4b0', 4, 4, 14, 9], ['#8a8a94', 12, 0, 6, 4], ['#5a5a64', 14, 4, 2, 6]],
  pepper: [['#5a3a2a', 7, 2, 6, 13], ['#3a2a24', 6, 0, 8, 3], ['#7a5a40', 8, 5, 4, 2], ['#2a2228', 2, 14, 2, 1], ['#2a2228', 15, 13, 1, 1]],
  pasta: [['#e0c070', 2, 2, 16, 3], ['#f0d080', 1, 5, 18, 7], ['#c8a050', 3, 7, 14, 1], ['#4a6a9a', 6, 6, 8, 4]],
  eggs: [['#c8d0d8', 1, 9, 18, 7], ['#fff4d6', 3, 3, 6, 8], ['#fff4d6', 10, 2, 6, 9], ['#e8dcc0', 4, 9, 12, 2]],
  cream: [['#f4f4f8', 4, 3, 12, 13], ['#4a7ac0', 4, 7, 12, 4], ['#f4f4f8', 6, 0, 8, 3], ['#ffffff', 6, 8, 2, 2]],
  parmesan: [['#d8b860', 1, 5, 18, 10], ['#f0d890', 3, 6, 14, 7], ['#a87a3a', 1, 5, 18, 2], ['#a87a3a', 6, 9, 3, 1], ['#a87a3a', 11, 9, 3, 1]],
  rice: [['#c8a070', 4, 3, 12, 12], ['#fff4e8', 5, 4, 10, 5], ['#e0d8c8', 7, 6, 6, 2]],
  stock: [['#c8d0d8', 3, 2, 12, 13], ['#d8a050', 4, 6, 10, 8], ['#c8d0d8', 15, 5, 3, 6]],
  butter: [['#e8e0c8', 1, 10, 18, 5], ['#f8e878', 4, 4, 12, 7], ['#fff4a8', 5, 5, 6, 2]],
};
const LABEL = { cream: 'PANNA' };

/** One ingredient on the board at (x, y), 20 x 16; `used`: in the pan already (a faint ghost left). */
export function drawPic(ctx, x, y, thing, used) {
  for (const [c, rx, ry, w, h] of PICS[thing] || [['#d0d0c0', 2, 2, 16, 12]]) R(ctx, used ? '#d8ccb0' : c, x + rx, y + ry, w, h);
  if (LABEL[thing] && !used) drawText(ctx, LABEL[thing], x + 10 - textWidth(LABEL[thing]) / 2, y + 17, '#4a7ac0');
}

/** The cursor: a hand-drawn bracket round a w x h slot at (x, y). */
export function drawCursor(ctx, x, y, w, h, t) {
  const p = Math.floor(t * 3) % 2;
  const c = '#3a6ab0';
  for (const [ax, ay, dx, dy] of [[x - 3 - p, y - 3 - p, 1, 1], [x + w + 2 + p, y - 3 - p, -1, 1], [x - 3 - p, y + h + 2 + p, 1, -1], [x + w + 2 + p, y + h + 2 + p, -1, -1]]) {
    R(ctx, c, Math.min(ax, ax + dx * 4), ay, 5, 1);
    R(ctx, c, ax, Math.min(ay, ay + dy * 4), 1, 5);
  }
}

/** Her note: taped paper at (x, y), w wide; lines [{ text, done }], each wrapped to the paper, struck in pencil once done. */
export function drawPaper(ctx, x, y, w, h, title, lines, footer) {
  R(ctx, '#b8a888', x + 2, y + 2, w, h);
  R(ctx, '#fffaf0', x, y, w, h);
  for (let i = 0; i < w; i += 6) R(ctx, '#fffaf0', x + i, y - 1 - (i % 4 ? 1 : 0), 4, 2);
  R(ctx, '#e8e0a8', x + w / 2 - 10, y - 4, 20, 6);
  const ink = '#2a4a9a';
  drawText(ctx, title, x + 5, y + 4, ink);
  let ly = y + 16;
  for (const l of lines) {
    const words = l.text.split(' ');
    const rows = [];
    let row = '';
    for (const wd of words) {
      const next = row ? row + ' ' + wd : wd;
      if (textWidth(next) > w - 10 && row) {
        rows.push(row);
        row = wd;
      } else row = next;
    }
    rows.push(row);
    for (const r of rows) {
      drawText(ctx, r, x + 5, ly, l.done ? '#8a96b8' : ink);
      if (l.done) R(ctx, '#6a6a6a', x + 4, ly + 3, textWidth(r) + 2, 1);
      ly += 9;
    }
    ly += 1;
  }
  if (footer) {
    drawText(ctx, footer, x + 5, y + h - 16, '#c03a3a');
    R(ctx, '#c03a3a', x + 4, y + h - 8, textWidth(footer) + 2, 1);
    R(ctx, '#c03a3a', x + 4, y + h - 6, textWidth(footer) + 2, 1);
  }
  // a basil doodle in the corner
  R(ctx, '#4a8a3a', x + w - 12, y + h - 26, 4, 3);
  R(ctx, '#4a8a3a', x + w - 8, y + h - 29, 4, 3);
  R(ctx, '#3a6a2a', x + w - 9, y + h - 26, 1, 6);
}
