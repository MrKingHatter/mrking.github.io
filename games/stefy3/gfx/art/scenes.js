/** scenes.js - art group "scenes": disasters, the nap dream, the sit glow, the bell and special shapes ('scene:<name>') */
// Pieces live under gfx/art/scenes/. Disaster pieces: { frames, fps, on, anchor } drawn by camp.js at the actor ('S',
// 'M') or the moved thing / guest (on = its id) while the disaster is open. Full-screen pieces (dream1, shapes) have
// still frames and a draw(ctx, t) for the moving version.
import { registerDisasters } from './scenes/disasters.js';
import { registerDisasters2 } from './scenes/disasters2.js';
import { registerDreams } from './scenes/dreams.js';
import { registerSpecials } from './scenes/specials.js';
import { drawGlow } from './scenes/glow.js';
import { PAGE, RIDERS, RIDER_Y, composite, riderAt } from './scenes/dream1.js';
import { sheet, pieces, SHEET_LAYOUT, PIECE_X, moon } from './scenes/shapes.js';
import { drawSprite } from './scenes/paint.js';
import { getArt, spriteCanvas } from '../art.js';
import { drawText } from '../../core/font.js';

const INK = '#462e2a';
const INK_SOFT = '#847664';
const THEIRS = ['obj:sign', 'obj:letterC', 'obj:duckie', 'scene:moon', 'scene:heart', 'scene:tulip'];

/** A sprite onto a 2d context: through the art registry's canvas cache when there is one, else pixel runs. */
function put(ctx, s, x, y) {
  const c = spriteCanvas(s);
  if (c) ctx.drawImage(c, x, y);
  else drawSprite(ctx, s, x, y);
}

let sheetSprite = null;

/** The shapes sheet with its labels and, where another group has drawn the same thing, theirs beneath. */
function drawShapes(ctx) {
  put(ctx, sheetSprite, 0, 0);
  drawText(ctx, 'special shapes, game size', 8, 4, INK);
  for (const [name] of pieces()) drawText(ctx, name, PIECE_X[name], 50, INK_SOFT);
  drawText(ctx, 'x3', 8, SHEET_LAYOUT.zoomTop - 14, INK);
  let x = 8;
  for (const id of THEIRS) {
    const s = getArt(id)?.frames?.[0];
    if (!s) continue;
    if (x === 8) drawText(ctx, 'drawn by the other groups', 8, 132, INK);
    put(ctx, s, x, 146);
    x += s.w + 8;
  }
}

/** Registers the scene pieces (called once by the registry). */
export function register(registerArt) {
  registerDisasters(registerArt);
  registerDisasters2(registerArt);
  registerArt('scene:glow', { draw: drawGlow });
  registerArt('scene:dream1', {
    frames: [composite(0), composite(1)],
    anchor: [0, 0],
    draw(ctx, t) {
      put(ctx, PAGE, 0, 0);
      const r = riderAt(t);
      put(ctx, RIDERS[r.k], r.x, RIDER_Y);
    },
  });
  registerArt('scene:dream1Rider', { frames: RIDERS, fps: 6 });
  registerDreams(registerArt, put);
  registerSpecials(registerArt, put);
  // The night moon (plan 2.3): the sample's disc, screen-anchored with its centre at (300, 30), just under the HUD's
  // Stars chip (at the sample's (300, 13) the chip hid it). `at` is the
  // sea pixel it hangs over in the cove's view (camera at its bottom clamp, 300 px right of the view's left edge).
  registerArt('scene:moon', { frames: [moon()], anchor: [6, 6], screen: [300, 30], at: [796, 520] });
  sheetSprite = sheet();
  registerArt('scene:shapes', { frames: [sheetSprite], anchor: [0, 0], draw: drawShapes });
}
