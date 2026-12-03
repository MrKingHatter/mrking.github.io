/** frames.js - ui frames drawn by code in the sample's ui style: cut corners, 1 px outline, flat fill, one shade row */
// Every frame is draw(ctx, x, y, w, h, fill) (the uiBox seam); the greybox fill picks the palette fill (highlight,
// refused, white). Like the sample's chips and key bar, the frames are dark with a cream edge and carry light text
// (greybox inkOf); the polaroid, the album page and the guest book are paper and keep dark ink. The face chip and the
// need bubble port the sample's chip(); the moon its draw_moon.
import { PALETTE } from '../../palette.js';
import { spriteCanvas } from '../../art.js';

const P = PALETTE;
export const hex = (n) => '#' + n.toString(16).padStart(6, '0');

/** Greybox fills to palette fills: [fill, its shade row, edge]. */
const FILLS = {
  '#f6ecd8': [P.UI_PANEL, P.OUTLINE, P.CHIP_BORDER],
  '#ffe9a8': [P.INTERIOR, P.UI_PANEL, P.GOLD],
  '#f0c0c0': [P.T4, P.OUTLINE, P.OL_PINK],
  '#ffffff': [P.CHAR_N_LC, P.CHAR_V, P.OUTLINE],
  '#c0406a': [P.UI_PANEL, P.OUTLINE, P.UI_KEY],
};

function fillOf(fill) {
  return FILLS[String(fill).toLowerCase()] || FILLS['#f6ecd8'];
}

/** A filled rect with its corners cut by `cut` pixels (1: the sample's single corner pixel; 2: a rounder corner). */
export function rr(ctx, x, y, w, h, col, cut = 1) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = typeof col === 'number' ? hex(col) : col;
  for (let i = 0; i < h; i++) {
    const d = Math.max(0, cut - Math.min(i, h - 1 - i));
    if (w - 2 * d > 0) ctx.fillRect(x + d, y + i, w - 2 * d, 1);
  }
}

/** The base frame: edge, fill, and a shade row along the bottom inside. */
export function frame(ctx, x, y, w, h, fill, shade, { edge = P.OUTLINE, cut = 1 } = {}) {
  rr(ctx, x, y, w, h, edge, cut);
  rr(ctx, x + 1, y + 1, w - 2, h - 2, shade, cut - 1);
  rr(ctx, x + 1, y + 1, w - 2, h - 3, fill, cut - 1);
}

/** A chip, the "this?" icon box and the bag: the base frame. */
export function chip(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
}

/** The speech bubble: a rounder frame (its tail is ui:tail). */
export function bubble(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e, cut: 2 });
}

/** The bubble's tail at (tx, by) = the bubble's bottom edge, pointing down towards the speaker at tailY. */
const TAIL = ['OfffO', '.OfO.', '..O..'];
export function tail(ctx, tx, by, tailY) {
  const n = Math.max(1, Math.min(TAIL.length, tailY - by));
  for (let r = 0; r < n; r++) {
    for (let i = 0; i < 5; i++) {
      const ch = TAIL[r][i];
      if (ch === '.') continue;
      ctx.fillStyle = hex(ch === 'O' ? P.CHIP_BORDER : P.UI_PANEL);
      ctx.fillRect(tx - 1 + i, by + r, 1, 1);
    }
  }
}
/** A panel (the modal box, the nickname card): rounder, with a light inner ring. */
export function panel(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e, cut: 2 });
  ctx.fillStyle = hex(P.INTERIOR);
  ctx.fillRect(x + 3, y + 2, w - 6, 1);
  ctx.fillStyle = hex(P.OUTLINE);
  ctx.fillRect(x + 3, y + h - 3, w - 6, 1);
}

/** The key bar: a chip with a key-coloured nick on its left. */
export function keybar(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  ctx.fillStyle = hex(P.UI_KEY);
  ctx.fillRect(x + 1, y + 2, 1, h - 5);
}

/** An in-world key: a keycap, its front face darker. */
export function key(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h + 1, f, s, { edge: e });
  ctx.fillStyle = hex(s);
  ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
}

/** The hint: a gold chip with a gold-dark inner edge. */
export function hint(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  ctx.fillStyle = hex(P.GOLD_D);
  ctx.fillRect(x + 1, y + 1, 1, h - 3);
  ctx.fillRect(x + w - 2, y + 1, 1, h - 3);
}

/** The "this?" box over his head: a chip with a small point down to him. */
export function icon(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  const cx = x + Math.floor(w / 2) - 1;
  ctx.fillStyle = hex(f);
  ctx.fillRect(cx, y + h - 1, 3, 1);
  ctx.fillStyle = hex(e);
  ctx.fillRect(cx - 1, y + h - 1, 1, 1);
  ctx.fillRect(cx + 3, y + h - 1, 1, 1);
  ctx.fillRect(cx, y + h, 3, 1);
  ctx.fillRect(cx + 1, y + h + 1, 1, 1);
}

/** A social choice: a chip, ringed in gold when it is the chosen one. */
export function choice(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  if (f !== FILLS['#ffe9a8'][0]) return;
  ctx.fillStyle = hex(P.GOLD_D);
  ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 3);
  ctx.fillRect(x + w - 2, y + 1, 1, h - 3);
}

/** The bag on the HUD: a chip with a stitched seam. */
export function bag(ctx, x, y, w, h, fill) {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  ctx.fillStyle = hex(P.ST2);
  for (let i = x + 3; i < x + w - 3; i += 3) ctx.fillRect(i, y + 1, 1, 1);
}

/** The pause menu frame: a panel with a gold header band under "Paused". */
export function pause(ctx, x, y, w, h, fill) {
  panel(ctx, x, y, w, h, fill);
  ctx.fillStyle = hex(P.INTERIOR);
  ctx.fillRect(x + 3, y + 3, w - 6, 11);
  ctx.fillStyle = hex(P.GOLD);
  ctx.fillRect(x + 3, y + 14, w - 6, 1);
}

/** A polaroid: white card; a short one is the caption strip, a tall one has its photo window and a thick bottom. */
export function polaroid(ctx, x, y, w, h, fill = '#ffffff') {
  const [f, s, e] = fillOf(fill);
  frame(ctx, x, y, w, h, f, s, { edge: e });
  if (h < 24) return;
  const ph = h - 14;
  ctx.fillStyle = hex(P.INTERIOR);
  ctx.fillRect(x + 3, y + 3, w - 6, ph);
  ctx.fillStyle = hex(P.CHAR_V);
  ctx.fillRect(x + 3, y + 3 + ph, w - 6, 1);
  // a strip of tape over the top
  rr(ctx, x + Math.floor(w / 2) - 5, y - 2, 10, 4, P.OL_LIGHT, 0);
}

/** The album page: paper with ring holes down the left, photo corners and faint rules. */
export function album(ctx, x, y, w, h) {
  frame(ctx, x, y, w, h, P.P0, P.P1, { cut: 2 });
  ctx.fillStyle = hex(P.P1);
  for (let yy = y + 14; yy < y + h - 4; yy += 12) ctx.fillRect(x + 12, yy, w - 16, 1);
  ctx.fillStyle = hex(P.P2);
  ctx.fillRect(x + 9, y + 2, 1, h - 4);
  for (let yy = y + 6; yy < y + h - 5; yy += 10) {
    ctx.fillStyle = hex(P.UI_PANEL);
    ctx.fillRect(x + 4, yy, 2, 2);
    ctx.fillStyle = hex(P.ST1);
    ctx.fillRect(x + 4, yy + 2, 2, 1);
  }
}

/** The four dark corners an album photo is held by (around a w x h photo at x, y). */
export function photoCorners(ctx, x, y, w, h) {
  ctx.fillStyle = hex(P.UI_PANEL);
  for (const [cx, cy, dx, dy] of [[x - 1, y - 1, 1, 1], [x + w, y - 1, -1, 1], [x - 1, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.fillRect(Math.min(cx, cx + 2 * dx), cy, 3, 1);
    ctx.fillRect(cx, Math.min(cy, cy + 2 * dy), 1, 3);
  }
}

/** The guest-book page: an open book, leather cover, two pages, the spine and a ribbon. */
export function guestbook(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, P.OUTLINE, 2);
  rr(ctx, x + 1, y + 1, w - 2, h - 2, P.T3, 1);
  rr(ctx, x + 1, y + 1, w - 2, h - 3, P.T1, 1);
  const mid = x + Math.floor(w / 2);
  rr(ctx, x + 4, y + 3, mid - x - 4, h - 7, P.P0, 1);
  rr(ctx, mid, y + 3, x + w - 4 - mid, h - 7, P.P0, 1);
  ctx.fillStyle = hex(P.P1);
  ctx.fillRect(x + 4, y + h - 5, w - 8, 1);
  ctx.fillRect(mid - 2, y + 3, 2, h - 8);
  ctx.fillStyle = hex(P.P2);
  ctx.fillRect(mid, y + 3, 1, h - 8);
  ctx.fillStyle = hex(P.OL_PINK);
  ctx.fillRect(mid + 3, y + 1, 2, h - 2);
  ctx.fillStyle = hex(P.OL_DARK);
  ctx.fillRect(mid + 3, y + h - 1, 1, 2);
  ctx.fillRect(mid + 4, y + h - 1, 1, 1);
}

/** The camera flash, t seconds after it: a white flash, then sparkles fading at the corners. */
export function flash(ctx, x, y, w, h, t = 0) {
  if (t < 0.06) {
    ctx.fillStyle = hex(P.CHAR_N_LC);
    ctx.fillRect(x, y, w, h);
    return;
  }
  if (t < 0.12) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = hex(P.BULB);
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  if (t > 0.5) return;
  const r = Math.max(1, 4 - Math.floor(t * 8));
  for (const [sx, sy] of [[x + 12, y + 12], [x + w - 13, y + 12], [x + 12, y + h - 13], [x + w - 13, y + h - 13]]) {
    ctx.fillStyle = hex(P.BULB);
    ctx.fillRect(sx - r, sy, 2 * r + 1, 1);
    ctx.fillRect(sx, sy - r, 1, 2 * r + 1);
    ctx.fillStyle = hex(P.CHAR_N_LC);
    ctx.fillRect(sx, sy, 1, 1);
  }
}

/** Blits a compiled sprite (no-op until the scene gives a canvas factory). */
function blit(ctx, s, x, y) {
  const c = s ? spriteCanvas(s) : null;
  if (c) ctx.drawImage(c, Math.round(x), Math.round(y));
}

/**
 * The faces-row chip (the sample's chip()): 16 x 16 dark panel, cream border with cut corners, the face at (3, 3) and
 * the need bubble (8 x 8, outline, icon background) at the bottom right. face and need are compiled sprites or null.
 */
export function faceChip(ctx, x, y, face, need, blocked = false) {
  rr(ctx, x, y, 16, 16, blocked ? P.OL_PINK : P.CHIP_BORDER, 1);
  ctx.fillStyle = hex(P.UI_PANEL);
  ctx.fillRect(x + 1, y + 1, 14, 14);
  if (face) blit(ctx, face, x + 3, y + 3);
  if (!need) return;
  rr(ctx, x + 10, y + 9, 8, 8, P.OUTLINE, 1);
  ctx.fillStyle = hex(P.ICON_BG);
  ctx.fillRect(x + 11, y + 10, 6, 6);
  blit(ctx, need, x + 11 + Math.floor((6 - need.w) / 2), y + 10 + Math.floor((6 - need.h) / 2));
}

/** The faces-row arrow towards an off-screen guest: the sprite for the angle, centred on (cx, cy). */
export function arrowAt(ctx, frames, cx, cy, ang) {
  const i = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  const s = frames[i];
  blit(ctx, s, cx - Math.floor(s.w / 2), cy - Math.floor(s.h / 2));
}
