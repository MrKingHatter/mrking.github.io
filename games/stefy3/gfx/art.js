/** art.js - the art registry: art by id, compiled once from grids to typed-array sprites; null where nothing is drawn yet */
// Ids: 'actor:<stefy|mikkel|person id>', 'obj:<object id>', 'icon:<name>', 'ui:<frame>', 'ground:<kind>', 'scene:<name>',
// 'grade:<name>'. Each art group registers from its own module under gfx/art/, so groups never edit one shared file.
import { decodeGrid, mirror, frameIndex, FACINGS } from './sprites.js';
import { isPaletteColor } from './palette.js';
import * as cast from './art/cast.js';
import * as places from './art/places.js';
import * as ui from './art/ui.js';
import * as scenes from './art/scenes.js';
import * as grades from './art/grades.js';

export const ART_GROUPS = [cast, places, ui, scenes, grades];
const REG = new Map();
let loaded = false;
let enabled = true;
let makeCanvas = null;
const canvases = new WeakMap();

function isSprite(f) {
  return f && typeof f === 'object' && f.px instanceof Uint32Array;
}

/** Every opaque pixel of a ready-made sprite must be a palette colour. */
function checkPixels(id, s) {
  const d = s.data;
  for (let p = 0; p < d.length; p += 4) {
    if (d[p + 3] && !isPaletteColor([d[p], d[p + 1], d[p + 2]])) {
      throw new Error(`${id}: pixel ${(p / 4) % s.w},${Math.floor(p / 4 / s.w)} is outside the palette`);
    }
  }
}

function compileFrames(id, frames, def) {
  return frames.map((f, i) => {
    if (isSprite(f)) {
      checkPixels(id, f);
      return f;
    }
    const opts = { name: `${id}#${i}`, outline: def.outline === undefined ? undefined : def.outline };
    if (def.keys) opts.keys = def.keys;
    return decodeGrid(f, opts);
  });
}

function compileActions(id, actions, def) {
  const out = {};
  for (const [action, byFacing] of Object.entries(actions)) {
    const set = {};
    for (const f of FACINGS) if (byFacing[f]) set[f] = compileFrames(`${id}.${action}.${f}`, byFacing[f], def);
    if (set.left && !set.right) set.right = set.left.map(mirror);
    if (set.right && !set.left) set.left = set.right.map(mirror);
    out[action] = set;
  }
  return out;
}

/**
 * Registers art under an id (see the header for the id scheme). def may hold:
 * frames: [grid | sprite] - objects, icons, ui frames, scene pieces; actions: { <action>: { <facing>: [grid | sprite] } }
 * for actors (a missing right or left is the other one mirrored); keys: a key map (default CHAR_PAL); outline: a packed
 * colour or null (default OUTLINE); anchor: [ax, ay], the sprite pixel set on the feet / the box's bottom centre (default
 * [floor(w / 2), h - 1]); bake: true for a map object drawn once into the static layer (drawn again over whatever stands
 * behind it); overhead: its art outside its own box's columns hangs over everyone (a wire); deck: a baked place walked
 * on (the pier's planks), ground for whoever stands on it, never drawn over them; frame(g, o): an object's frame
 * index; draw(ctx, ...): a ui frame or scene piece drawn by code; pixels(x0, y0, w, h): ground; params: a grade set.
 * Grids are validated (key map and palette); a bad one throws.
 */
export function registerArt(id, def) {
  if (typeof id !== 'string' || !/^(actor|obj|icon|ui|ground|scene|grade):[A-Za-z0-9_-]+$/.test(id)) throw new Error(`bad art id ${id}`);
  const c = { ...def, id };
  if (def.frames) c.frames = compileFrames(id, def.frames, def);
  if (def.actions) c.actions = compileActions(id, def.actions, def);
  REG.set(id, c);
  return c;
}

/** Loads every group once (each module's register()); a group that throws is reported and skipped. */
export function loadArt() {
  if (loaded) return;
  loaded = true;
  for (const g of ART_GROUPS) {
    try {
      g.register?.(registerArt);
    } catch (e) {
      console.warn('art group failed to register:', e.message);
    }
  }
}

/** The art under an id, or null when nothing is drawn for it yet (the greybox draws it then). */
export function getArt(id) {
  if (!enabled) return null;
  loadArt();
  return REG.get(id) || null;
}

/** Switches all art off (true greybox) or back on; for tests and comparisons. */
export function setArtEnabled(on) {
  enabled = !!on;
}

/** Drops every registration (the next getArt loads the groups again). */
export function clearArt() {
  REG.clear();
  loaded = false;
}

/** A sprite's anchor: the def's, else its bottom-centre pixel. */
export function anchorOf(def, s) {
  return def.anchor || [Math.floor(s.w / 2), s.h - 1];
}

/**
 * The frame an actor shows for an action and facing at time t: { sprite, ax, ay } or null without art. Falls back to the
 * action's front, then idle in that facing, then idle front.
 */
export function actorFrame(id, action, facing, t) {
  const a = getArt('actor:' + id);
  if (!a || !a.actions) return null;
  const tries = [[action, facing], [action, 'front'], ['idle', facing], ['idle', 'front']];
  for (const [act, f] of tries) {
    const frames = a.actions[act]?.[f];
    if (!frames || !frames.length) continue;
    const s = frames[frameIndex(act, frames.length, t)];
    const [ax, ay] = anchorOf(a, s);
    return { sprite: s, ax, ay, action: act, facing: f };
  }
  return null;
}

/** A map object's art frame: { sprite, ax, ay, i (frame index), bake, overhead, deck } or null. */
export function objectFrame(o, g) {
  const a = getArt('obj:' + o.id);
  if (!a || !a.frames || !a.frames.length) return null;
  const i = a.frame ? Math.max(0, Math.min(a.frames.length - 1, a.frame(g, o) | 0)) : 0;
  const s = a.frames[i];
  const [ax, ay] = anchorOf(a, s);
  return { sprite: s, ax, ay, i, bake: !!a.bake, overhead: !!a.overhead, deck: !!a.deck };
}

/** Where a canvas comes from for ui sprites (set once by the scene; the page and the tests make canvases differently). */
export function setCanvasFactory(fn) {
  makeCanvas = fn;
}

/** An ungraded sprite as a canvas (made once per sprite), for ui and icons; null without a canvas factory. */
export function spriteCanvas(s) {
  let c = canvases.get(s);
  if (c || !makeCanvas) return c || null;
  c = makeCanvas(s.w, s.h);
  const cx = c.getContext('2d');
  const img = cx.createImageData(s.w, s.h);
  img.data.set(s.data);
  cx.putImageData(img, 0, 0);
  canvases.set(s, c);
  return c;
}
