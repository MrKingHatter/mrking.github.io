/** ui.js - art group "ui": icons ('icon:<name>') and ui frames ('ui:<bubble|chip|panel|keybar|icon|hint|key|polaroid|choice>') */
// Frames are drawn by code (draw(ctx, x, y, w, h, fill), the uiBox seam) in the sample's ui style; icons, faces and arrows
// are grids (gfx/art/ui/icons.js). Extra pieces the HUD can ask for: ui:tail, ui:face, ui:arrow, ui:bag, ui:pause,
// ui:album, ui:guestbook, ui:flash, ui:title (see each def's draw signature below).
import { ICONS, FACES, UI_KEYS, arrowGrids } from './ui/icons.js';
import { ICONS2, FACES2 } from './ui/icons2.js';
import * as F from './ui/frames.js';
import * as GB from './ui/guestbook.js';
import { drawTitle, drawMoon } from './ui/title.js';

/** Registers the ui art (called once by the registry). */
export function register(registerArt) {
  const icons = {};
  for (const [name, grid] of Object.entries({ ...ICONS, ...ICONS2 })) {
    icons[name] = registerArt('icon:' + name, { frames: [grid], keys: UI_KEYS, outline: null }).frames[0];
  }
  const faces = {};
  for (const [name, grid] of Object.entries({ ...FACES, ...FACES2 })) {
    faces[name] = registerArt('icon:face-' + name, { frames: [grid], keys: UI_KEYS, outline: null }).frames[0];
  }
  for (const kind of ['bubble', 'chip', 'panel', 'keybar', 'icon', 'hint', 'key', 'choice', 'bag', 'pause']) {
    registerArt('ui:' + kind, { draw: F[kind] });
  }
  // draw(ctx, x, y, w, h, fill): a short one is the caption strip, a tall one a full polaroid with its photo window
  registerArt('ui:polaroid', { draw: F.polaroid, corners: F.photoCorners });
  registerArt('ui:album', { draw: F.album, corners: F.photoCorners });
  // draw(ctx, x, y, w, h): the open book; entry(ctx, x, y, w, h, e): the day's entry written in it (ui/guestbook.js)
  registerArt('ui:guestbook', { draw: GB.book, entry: GB.entry });
  // draw(ctx, x, y, w, h, t): t seconds after the shutter
  registerArt('ui:flash', { draw: F.flash });
  // draw(ctx, tx, by, tailY): by is the bubble's bottom edge
  registerArt('ui:tail', { draw: F.tail });
  // draw(ctx, x, y, faceId, needName, blocked): the 16 x 16 faces-row chip
  registerArt('ui:face', {
    draw: (ctx, x, y, face, need, blocked) => F.faceChip(ctx, x, y, faces[face] || null, icons[String(need || '').toLowerCase()] || null, blocked),
  });
  // frames by direction (0 right, then clockwise by 45 degrees); draw(ctx, cx, cy, ang)
  const arrow = registerArt('ui:arrow', { frames: arrowGrids(), keys: UI_KEYS });
  arrow.draw = (ctx, cx, cy, ang) => F.arrowAt(ctx, arrow.frames, cx, cy, ang);
  // draw(ctx, t): the title background; moon(ctx): the sample's screen-anchored moon alone
  registerArt('ui:title', { draw: drawTitle, moon: drawMoon });
}
