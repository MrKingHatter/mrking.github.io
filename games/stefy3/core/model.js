/** model.js - the camp's live state built from data: objects, zones, people, the two leads and the walk mask */
import { WalkMask, CELL, nearestWalkable, findPath, clearLine } from './nav.js';

export const REACH = 20;
export const ZONE_EDGE = 12;
export const STEFY_SPEED = 60;
export const MIKKEL_SPEED = 84;

const T = 16;

export const DIRS = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];

/** The way from one point to another (dx, dy in px, y down) as the nearest of eight screen directions. */
export function dirWord(dx, dy) {
  return DIRS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
}

/**
 * @param {{ map: object, objects: object[], people: object[], zones: object[] }} data
 */
export function createModel(data) {
  const { map } = data;
  const m = {
    map,
    w: map.MAP_W * T,
    h: map.MAP_H * T,
    objects: new Map(),
    zones: new Map(),
    people: new Map(),
    stefy: { id: 'S', x: 0, y: 0, fx: 0, fy: 1, carrying: null, pose: null, busy: null, sit: false, w: 10, h: 18, moved: 0 },
    mikkel: { id: 'M', x: 0, y: 0, fx: 0, fy: 1, present: false, held: null, carrying: null, order: null, pending: null,
      orderSeq: 0, pose: null, path: null, stuck: 0, stuckCount: 0, progressT: 0, w: 10, h: 24, lifted: false },
    done: new Set(),
    built: new Set(),
    tents: new Set(),
    mask: null,
    maskVersion: 0,
  };
  for (const o of data.objects) {
    m.objects.set(o.id, { ...o, x: o.at[0] * T, y: o.at[1] * T, w: o.size[0], h: o.size[1], visible: !o.from, heldBy: null,
      home: { x: o.at[0] * T, y: o.at[1] * T } });
  }
  for (const z of data.zones) {
    m.zones.set(z.id, { ...z, x: z.rect[0] * T, y: z.rect[1] * T, w: z.rect[2] * T, h: z.rect[3] * T });
  }
  for (const p of data.people) {
    m.people.set(p.id, { ...p, x: -100, y: -100, w: p.size[0], h: p.size[1], visible: false, path: null, moveSeq: 0, pose: null });
  }
  rebuildMask(m);
  return m;
}

/** Re-derives the walk mask from the map, solids, barriers, places' footprints and the pitched tents. */
export function rebuildMask(m) {
  const { map } = m;
  const mask = new WalkMask(m.w / CELL, m.h / CELL);
  for (const r of map.WALK) mask.fillPx(r.rect[0] * T, r.rect[1] * T, r.rect[2] * T, r.rect[3] * T, 1);
  for (const b of map.BARRIERS || []) {
    if (!m.done.has(b.until)) mask.fillPx(b.rect[0] * T, b.rect[1] * T, b.rect[2] * T, b.rect[3] * T, 0);
  }
  // the buildings that stand in the ground (the reception): their drawn footprint (blind D8 C9: she stood in its wall)
  for (const r of map.SOLID || []) mask.fillPx(r.rect[0] * T, r.rect[1] * T, r.rect[2] * T, r.rect[3] * T, 0);
  for (const o of m.objects.values()) {
    if (!o.visible || o.heldBy) continue;
    // `solid`: [dx, dy, w, h] px from the box's top left, the whole drawn base of a building, tent or stage (her feet
    // never stand inside it); a thing (Emma's tent) only once it is pitched on a pitch: put down anywhere else it never
    // covers a stand point or the only way past
    if (o.solid && (o.tag !== 'thing' || m.zones.get(o.placed)?.kind === 'pitch')) {
      const [dx, dy, w, h] = o.solid;
      mask.fillPx(o.x + dx, o.y + dy, w, h, 0);
      continue;
    }
    if (!o.foot) continue;
    // `feet`: [dx, w] spans along the bottom where it really stands (a board's two legs, a pole), else its full width
    if (o.feet) for (const [dx, w] of o.feet) mask.fillPx(o.x + dx, o.y + o.h - o.foot, w, o.foot, 0);
    else mask.fillPx(o.x, o.y + o.h - o.foot, o.w, o.foot, 0);
  }
  // a pitch with a tent up (m.tents, kept by the game from the check-ins): the tent's drawn dome
  for (const id of m.tents || []) {
    const z = m.zones.get(id);
    if (z?.tent) mask.fillPx(z.x + z.tent[0], z.y + z.tent[1], z.tent[2], z.tent[3], 0);
  }
  const before = m.mask;
  m.mask = mask;
  m.maskVersion++;
  // the game's hook: whoever a new footprint caught steps out of it (core/walk.js stepOutOfSolid)
  m.afterMask?.(before);
}

export const feetOf = (a) => ({ x: a.x, y: a.y });

/** The hit box of a target ref { type, id } as a pixel rect. */
export function boxOf(m, ref) {
  if (!ref) return null;
  if (ref.type === 'obj') {
    const o = m.objects.get(ref.id);
    return o ? { x: o.x, y: o.y, w: o.w, h: o.h } : null;
  }
  if (ref.type === 'zone') {
    const z = m.zones.get(ref.id);
    return z ? { x: z.x, y: z.y, w: z.w, h: z.h } : null;
  }
  const a = ref.type === 'mikkel' ? m.mikkel : ref.type === 'stefy' ? m.stefy : m.people.get(ref.id);
  return a ? { x: a.x - a.w / 2, y: a.y - a.h, w: a.w, h: a.h } : null;
}

export function distToBox(x, y, b) {
  const dx = Math.max(b.x - x, 0, x - (b.x + b.w));
  const dy = Math.max(b.y - y, 0, y - (b.y + b.h));
  return Math.hypot(dx, dy);
}

/**
 * A spot beside an actor (never on them): on a ring round their feet, the nearest to `from` where feet fit and nobody else
 * stands within 14 px (`wide`: nor so close that the two bodies would be drawn over each other). Null when the ring is
 * all blocked.
 */
export function besideActor(m, a, from, radii = [16, 22, 28], wide = false) {
  const others = [m.stefy, ...m.people.values()].filter(p => p !== a && p.visible !== false);
  const near = (p, x, y) => Math.hypot(x - p.x, y - p.y) < 14 || (wide && ((x - p.x) / 16) ** 2 + ((y - p.y) / 20) ** 2 < 1);
  let best = null;
  for (const r of radii) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const x = a.x + Math.cos(ang) * r;
      const y = a.y + Math.sin(ang) * r * 0.6;
      if (!m.mask.fits(x, y) || Math.hypot(x - a.x, y - a.y) < 14 || onActor(a, x, y) || others.some(p => near(p, x, y))) continue;
      const d = Math.hypot(x - from.x, y - from.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    if (best) return { x: best.x, y: best.y };
  }
  return null;
}

// the way to a target is read this far along her walk there (blind D8: the first 24 px turned at every hedge corner)
const WAY_AHEAD_PX = 96;
const wayCache = new WeakMap();
const legCache = new WeakMap();

/**
 * Which way she walks to a ref, as a vector from her: the point WAY_AHEAD_PX along her path there (the end when nearer),
 * else the straight bearing. Cached per her 16 px cell and the mask. The hint banner, the HUD arrow and the porch line
 * read `firstLeg` instead (the first leg of the walk); this is its fallback.
 */
export function wayTo(g, ref) {
  const m = g.m;
  const s = m.stefy;
  const key = `${ref.type}:${ref.id}:${Math.floor(s.x / 16)}:${Math.floor(s.y / 16)}:${m.maskVersion}`;
  let c = wayCache.get(m);
  if (!c || c.version !== m.maskVersion) wayCache.set(m, c = { version: m.maskVersion, map: new Map() });
  if (c.map.has(key)) return c.map.get(key);
  const b = boxOf(m, ref);
  let v = b ? { dx: b.x + b.w / 2 - s.x, dy: b.y + b.h / 2 - s.y } : { dx: 0, dy: 0 };
  const goal = b && standPoint(m, ref, false);
  const path = goal && findPath(m.mask, s, goal);
  if (path?.length) {
    let px = s.x;
    let py = s.y;
    let left = WAY_AHEAD_PX;
    let at = path[path.length - 1];
    for (const p of path) {
      const d = Math.hypot(p.x - px, p.y - py);
      if (d >= left) {
        at = { x: px + ((p.x - px) * left) / d, y: py + ((p.y - py) * left) / d };
        break;
      }
      left -= d;
      px = p.x;
      py = p.y;
    }
    if (Math.hypot(at.x - s.x, at.y - s.y) >= 4) v = { dx: at.x - s.x, dy: at.y - s.y };
  }
  c.map.set(key, v);
  return v;
}

/**
 * The point of her walk the hint words and the arrow name: the first path point 24 px or more off, but never one the walk
 * cannot reach in a straight line (a corner nearer than 24 px: "down" through the wall while the walk goes left first,
 * D9-full-16), then the last point she can walk to straight.
 */
export function legPoint(m, from, path) {
  const far = path.findIndex(p => Math.hypot(p.x - from.x, p.y - from.y) >= 24);
  if (far < 0) return path[path.length - 1];
  for (let i = far; i > 0; i--) if (clearLine(m.mask, from, path[i])) return path[i];
  return Math.hypot(path[0].x - from.x, path[0].y - from.y) >= 4 ? path[0] : path[far];
}

/** The first leg of her walk to a ref (see `legPoint`): what a hint's direction word and the HUD arrow name; else `wayTo`. */
export function firstLeg(g, ref) {
  const m = g.m;
  const s = m.stefy;
  const key = `${Math.floor(s.x)}:${Math.floor(s.y)}:${m.maskVersion}`;
  let c = legCache.get(m);
  if (c?.key !== key) legCache.set(m, c = { key, map: new Map() });
  const at = `${ref.type}:${ref.id}`;
  if (c.map.has(at)) return c.map.get(at);
  const goal = boxOf(m, ref) && standPoint(m, ref, false);
  const path = goal && findPath(m.mask, s, goal);
  let v;
  if (!path?.length) v = wayTo(g, ref);
  else {
    const p1 = legPoint(m, s, path);
    v = { dx: p1.x - s.x, dy: p1.y - s.y };
  }
  c.map.set(at, v);
  return v;
}

/** Where someone stands to act on a ref: the nearest walkable point below its box (beside a guest, never on them; clear moves it off whoever stands on it). */
export function standPoint(m, ref, clear = true) {
  const b = boxOf(m, ref);
  const free = clear ? p => clearOfActors(m, p) : p => p;
  if (!b) return null;
  if (ref.type === 'person') {
    // handing a guest something he stands clear of Stefy beside them, not drawn over her (the chair to Emma)
    const p = m.people.get(ref.id);
    const spot = besideActor(m, p, m.mikkel, undefined, true) || besideActor(m, p, m.mikkel);
    if (spot) return spot;
  }
  if (ref.type === 'zone') {
    const z = m.zones.get(ref.id);
    if (z.kind === 'sea') return free(nearestWalkable(m.mask, b.x + b.w / 2, b.y - 6, 20) || { x: b.x, y: b.y });
    return free(nearestWalkable(m.mask, b.x + b.w / 2, b.y + b.h / 2, 20));
  }
  if (ref.type === 'obj' && m.objects.get(ref.id)?.standAbove) return free(nearestWalkable(m.mask, b.x + b.w / 2, b.y - 4, 20));
  return free(nearestWalkable(m.mask, b.x + b.w / 2, b.y + b.h + 4, 20));
}

/** A feet point stands on actor `a`: inside an ellipse round their feet (a body is tall, so closer in y than in x counts). */
export function onActor(a, x, y) {
  const dx = (x - a.x) / 12;
  const dy = (y - a.y) / 18;
  return dx * dx + dy * dy < 1;
}

/** A stand point someone else already stands on (Stefy at the shower) moves to the nearest free spot beside it. */
export function clearOfActors(m, p) {
  if (!p) return p;
  const others = [m.stefy, ...m.people.values()].filter(a => a.visible !== false);
  const free = (x, y) => others.every(a => Math.hypot(x - a.x, y - a.y) >= 14 && !onActor(a, x, y));
  if (free(p.x, p.y)) return p;
  for (const r of [10, 16, 22, 28, 34]) {
    let best = null;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const x = p.x + Math.cos(ang) * r;
      const y = p.y + Math.sin(ang) * r * 0.6;
      if (!m.mask.fits(x, y) || !free(x, y)) continue;
      const d = Math.hypot(x - m.mikkel.x, y - m.mikkel.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    if (best) return { x: best.x, y: best.y };
  }
  return p;
}

export function refName(m, ref) {
  if (!ref) return '';
  if (ref.type === 'obj') return m.objects.get(ref.id)?.name || ref.id;
  if (ref.type === 'zone') return m.zones.get(ref.id)?.name || ref.id;
  if (ref.type === 'mikkel') return 'Mikkel';
  if (ref.type === 'stefy') return 'Stefy';
  return m.people.get(ref.id)?.name || ref.id;
}

export const sameRef = (a, b) => !!a && !!b && a.type === b.type && a.id === b.id;

/** The area id a pixel point is in (first match). */
export function areaAt(m, x, y) {
  for (const a of m.map.AREAS) {
    const [ax, ay, aw, ah] = a.rect;
    if (x >= ax * T && x < (ax + aw) * T && y >= ay * T && y < (ay + ah) * T) return a.id;
  }
  return null;
}

export function areaName(m, id) {
  return m.map.AREAS.find(a => a.id === id)?.name || id;
}
