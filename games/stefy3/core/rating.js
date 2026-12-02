/** rating.js - Stefy's end-of-door rating card (doors 1-5): the score, big, and her verdict */
import { SHARED, MENU } from '../gfx/palette.js';
import { fillRoundRect, hexAlpha } from '../gfx/shapes.js';
import { font } from './layout.js';
import { wrapText } from './bubbles.js';

export const RATING_TEXT = { titleSize: 20, scoreSize: 72, verdictSize: 24, verdictLineH: 30, pad: 28 };

/** Wraps the verdict for the card's text box (at most 3 lines). */
export function ratingLines(ctx, verdict, rect) {
  ctx.save();
  ctx.font = font(RATING_TEXT.verdictSize, 700);
  const r = wrapText(ctx, verdict, rect.w - RATING_TEXT.pad * 2);
  ctx.restore();
  return r;
}

/** The card, scaled in from 0.85 over `k` 0..1. */
export function drawRatingCard(ctx, rect, { title, score, verdict }, k = 1) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const s = 0.85 + 0.15 * k;
  ctx.save();
  ctx.globalAlpha = Math.min(1, k * 1.5);
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
  fillRoundRect(ctx, rect.x + 6, rect.y + 10, rect.w, rect.h, 22, hexAlpha(SHARED.ink, 0.35));
  fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 22, SHARED.bubble);
  fillRoundRect(ctx, rect.x + 10, rect.y + 10, rect.w - 20, rect.h - 20, 16, hexAlpha(MENU.doorRed, 0.08));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(RATING_TEXT.titleSize, 800);
  ctx.fillStyle = SHARED.name;
  ctx.fillText(title, cx, rect.y + 46);
  ctx.font = font(RATING_TEXT.scoreSize, 800);
  ctx.fillStyle = MENU.doorRed;
  ctx.fillText(score, cx, rect.y + 126);
  const lines = ratingLines(ctx, verdict, rect).lines.slice(0, 3);
  ctx.font = font(RATING_TEXT.verdictSize, 700);
  ctx.fillStyle = SHARED.bubbleText;
  lines.forEach((l, i) => ctx.fillText(l, cx, rect.y + 172 + i * RATING_TEXT.verdictLineH));
  ctx.restore();
}
