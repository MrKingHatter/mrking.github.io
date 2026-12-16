/** walk.js - free 8-way walking for Stefy, path following for Mikkel and the guests, and his follow spot behind her */
import { findPath, nearestWalkable, WalkMask, CELL } from './nav.js';
import { STEFY_SPEED, MIKKEL_SPEED, besideActor, clearOfActors, parkFree } from './model.js';
import { candidates } from './targeting.js';

const FOLLOW_BACK = 32;
const FOLLOW_SIDE = 16;
const FOLLOW_EASE = 5;
const REPLAN_PX = 8;
const STUCK_S = 2;
// a body is still while it stays within this of where its window began: no progress is net displacement, never a per-frame
// test (P3-full H2: pushed back and forth, or sliding a pixel along a wall, read as progress and restarted the wait)
export const STILL_PX = 6;
// a corner she walks straight into is slipped round when the way is open within this many px to one side
const SLIP_PX = 6;
// a guest blocks her like a wall (playtest 3: guests no longer step out of her way): this ellipse round their feet
const FOOT_RX = 9;
const FOOT_RY = 6;

/** How far (x, y) is into the guest's feet ellipse: under 1 is inside it (a small animal, Charmie, by its size). */
function footDist(p, x, y) {
  const k = Math.min(1, (p.h || 20) / 20);
  return Math.hypot((x - p.x) / (FOOT_RX * k), (y - p.y) / (FOOT_RY * k));
}

/** The guest whose feet her step from (x0, y0) to (x, y) goes into, or null (out of them is always free). */
export function guestBlocks(m, x0, y0, x, y) {
  // at the festa she walks through the crowd (playtest 6, F2: the seated guests walled off the bench)
  if (m.built.has('festaOn')) return null;
  for (const p of m.people.values()) {
    if (p.visible === false) continue;
    const d = footDist(p, x, y);
    if (d < 1 && d < footDist(p, x0, y0)) return p;
  }
  return null;
}

/** Pushing straight into a guest she slides round them (they never move): a step across her way, away from their middle. */
function slideRound(m, s, p, ux, uy, step) {
  const px = -uy;
  const py = ux;
  const side = Math.sign((s.x - p.x) * px + (s.y - p.y) * py) || 1;
  const x = s.x + px * side * step;
  const y = s.y + py * side * step;
  if (m.mask.fits(x, y) && !guestBlocks(m, s.x, s.y, x, y)) {
    s.x = x;
    s.y = y;
  }
}

/**
 * Blocked head-on (ux, uy: a unit axis): if the way ahead is free a few px to one side only (the nearer side when both),
 * she sidesteps toward it by up to `step`, so the next frames carry her round the corner.
 */
function slipCorner(m, s, ux, uy, step) {
  const px = -uy;
  const py = ux;
  for (let k = 1; k <= SLIP_PX; k++) {
    for (const sg of [1, -1]) {
      const ax = s.x + px * k * sg;
      const ay = s.y + py * k * sg;
      if (!m.mask.fits(ax + ux * step, ay + uy * step)) continue;
      // the sidestep itself must be walkable all the way
      let ok = true;
      for (let j = 1; j <= k && ok; j++) ok = m.mask.fits(s.x + px * j * sg, s.y + py * j * sg);
      if (!ok) continue;
      const d = Math.min(step, k);
      s.x += px * d * sg;
      s.y += py * d * sg;
      return;
    }
  }
}

/** Moves Stefy by input (dx, dy in -1..1) with axis-separated collision; returns the pixels moved. */
export function walkStefy(m, dx, dy, dt) {
  const s = m.stefy;
  if (!dx && !dy) return 0;
  const l = Math.hypot(dx, dy);
  s.fx = dx / l;
  s.fy = dy / l;
  if (s.pose || s.sit || s.busy?.still) return 0;
  const step = STEFY_SPEED * dt;
  const nx = s.x + (dx / l) * step;
  const ny = s.y + (dy / l) * step;
  const ox = s.x;
  const oy = s.y;
  const free = !m.mask.fits(s.x, s.y);
  const gx = guestBlocks(m, s.x, s.y, nx, s.y);
  if ((free || m.mask.fits(nx, s.y)) && !gx) s.x = nx;
  const gy = guestBlocks(m, s.x, s.y, s.x, ny);
  if ((free || m.mask.fits(s.x, ny)) && !gy) s.y = ny;
  // walking straight into a corner (a stove's edge, a table's end) slips round it when it is open just to one side
  // (blind d7-1c: she snagged on the bar's stove twice on the way to the cove); a guest is not slipped round
  if (s.x === ox && s.y === oy && (!dx || !dy) && !gx && !gy) slipCorner(m, s, dx / l, dy / l, step);
  else if (s.x === ox && s.y === oy && (!dx || !dy) && (gx || gy)) slideRound(m, s, gx || gy, dx / l, dy / l, step);
  if (Math.abs(dx) === Math.abs(dy) && s.x !== ox && s.y !== oy) alignDiagonal(m, s, Math.sign(dx) * Math.sign(dy));
  const moved = Math.hypot(s.x - ox, s.y - oy);
  s.moved += moved;
  return moved;
}

/**
 * On a straight diagonal her y keeps the same fraction past its whole pixel as her x (mirrored going up-right), so both
 * drawn coordinates step on the same frame: a clean 1-1 stair instead of x and y stepping on different frames (judder).
 * The drawn pixel never changes here: the fraction is nudged only within the pixel she is drawn on.
 */
function alignDiagonal(m, s, sign) {
  const ex = s.x - Math.round(s.x);
  const ey = Math.min(0.499, ex * sign);
  const y = Math.round(s.y) + ey;
  if (Math.round(y) === Math.round(s.y) && m.mask.fits(s.x, y)) s.y = y;
}

// a walker routed round the others keeps off the 16 x 20 body ellipse they are drawn in (with a margin for the 8 px cells)
const BODY_RX = 16;
const BODY_RY = 20;
const BODY_PAD = 6;
const AVOID_REPLAN_S = 0.3;
const BODY_WAIT_S = 1;
const ROOM_WAIT_S = 2.5;
// one walking ahead the same way is trailed, not walked through, this long (playtest 4 B0: the festa invites' crowd)
const FLOW_WAIT_S = 6;

export const inBody = (p, x, y) => ((x - p.x) / BODY_RX) ** 2 + ((y - p.y) / BODY_RY) ** 2 < 1;

/** The nearest spot to `a` where its feet fit outside every other body ellipse (her and the visible guests), or null. */
export function clearOfBodies(m, a) {
  const others = [m.stefy, ...m.people.values()].filter(p => p !== a && p.visible !== false);
  const free = (x, y) => m.mask.fits(x, y) && others.every(p => ((x - p.x) / BODY_RX) ** 2 + ((y - p.y) / BODY_RY) ** 2 >= 1.05);
  if (free(a.x, a.y)) return { x: a.x, y: a.y };
  for (const r of [4, 8, 12, 16, 20, 26, 32]) {
    let best = null;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const x = a.x + Math.cos(ang) * r;
      const y = a.y + Math.sin(ang) * r;
      if (!free(x, y)) continue;
      const d = Math.hypot(x - a.x, y - a.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    if (best) return { x: best.x, y: best.y };
  }
  return null;
}

/** Her, him and the visible guests, except `self`: whoever a walker must not cross. */
function bodiesOf(m, self) {
  return [m.stefy, m.mikkel.present === false ? null : m.mikkel, ...m.people.values()].filter(p => p && p !== self && p.visible !== false);
}

/**
 * Whoever stood on open ground in the mask `before` and now stands inside a footprint made solid since (a tent pitched by
 * a check-in, Emma's tent put up round her) steps out, in one small nudge, to the nearest open ground clear of the others
 * (else the nearest open cell). Every mask rebuild runs it (model.js `afterMask`, set by the game).
 */
export function stepOutOfSolid(m, before) {
  if (!before) return;
  for (const a of bodiesOf(m, null)) {
    // a pose (Tom asleep in his basket, a nap, a seat) is a place on purpose, not a body caught by a new footprint
    if (a.sit || a.pose || !before.fits(a.x, a.y) || m.mask.fits(a.x, a.y)) continue;
    const at = clearOfBodies(m, a) || nearestWalkable(m.mask, a.x, a.y, 8);
    if (!at) continue;
    a.x = at.x;
    a.y = at.y;
    if ('path' in a) a.path = null;
  }
}

/** The walk mask with the cells under the others' bodies blocked, so the planned route goes round them (never the walker's own cell: a route starts there). */
export function maskAround(m, list, self, pad = BODY_PAD) {
  const c = new WalkMask(m.mask.w, m.mask.h);
  c.cells = m.mask.cells.slice();
  const rx = BODY_RX + pad;
  const ry = BODY_RY + pad;
  for (const p of list) {
    for (let cy = Math.max(0, Math.floor((p.y - ry) / CELL)); cy <= Math.min(c.h - 1, Math.floor((p.y + ry) / CELL)); cy++) {
      for (let cx = Math.max(0, Math.floor((p.x - rx) / CELL)); cx <= Math.min(c.w - 1, Math.floor((p.x + rx) / CELL)); cx++) {
        if ((((cx + 0.5) * CELL - p.x) / rx) ** 2 + (((cy + 0.5) * CELL - p.y) / ry) ** 2 < 1) c.cells[cy * c.w + cx] = 0;
      }
    }
  }
  if (self) {
    const i = Math.floor(self.y / CELL) * c.w + Math.floor(self.x / CELL);
    if (i >= 0 && i < c.cells.length) c.cells[i] = m.mask.cells[i];
  }
  return c;
}

/** The rest of the path passes through one of the bodies (not one he already stands in). */
function crossesBodies(a, list) {
  const live = list.filter(p => !inBody(p, a.x, a.y));
  if (!live.length) return false;
  let x = a.x;
  let y = a.y;
  for (const wp of a.path) {
    const n = Math.max(1, Math.ceil(Math.hypot(wp.x - x, wp.y - y) / 3));
    for (let i = 1; i <= n; i++) {
      const px = x + ((wp.x - x) * i) / n;
      const py = y + ((wp.y - y) * i) / n;
      if (live.some(p => inBody(p, px, py))) return true;
    }
    x = wp.x;
    y = wp.y;
  }
  return false;
}

/**
 * Follows a planned path at `speed`; returns 'arrived' | 'moving' | 'nopath'. A goal that moved under 8 px keeps the path.
 * With `avoid` the route goes round her and the guests, and is planned again (at most every 0.3 s) when one of them
 * walks onto it.
 */
export function followPath(a, m, goal, speed, dt, avoid = false) {
  const moved = a.pathGoal ? Math.hypot(goal.x - a.pathGoal.x, goal.y - a.pathGoal.y) : Infinity;
  const list = avoid ? bodiesOf(m, a).filter(typeof avoid === 'function' ? avoid : Boolean) : null;
  a.avoidIn = Math.max(0, (a.avoidIn || 0) - dt);
  let stale = !a.path || a.pathVersion !== m.maskVersion || moved >= REPLAN_PX || (moved > 0 && !a.path.length);
  if (!stale && list && a.path.length && a.avoidIn === 0 && crossesBodies(a, list)) {
    stale = true;
    a.avoidIn = AVOID_REPLAN_S;
  }
  if (stale) {
    // round the bodies with a margin; in a narrow way (the strip between the cove and its pitch) without it; else straight
    a.path = (list && (findPath(maskAround(m, list, a), a, goal) || findPath(maskAround(m, list, a, 0), a, goal))) || findPath(m.mask, a, goal);
    a.pathGoal = { x: goal.x, y: goal.y };
    a.pathVersion = m.maskVersion;
    if (!a.path) return 'nopath';
  }
  let budget = speed * dt;
  const x0 = a.x;
  const y0 = a.y;
  while (budget > 0 && a.path.length) {
    const wp = a.path[0];
    const dx = wp.x - a.x;
    const dy = wp.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d <= budget) {
      a.x = wp.x;
      a.y = wp.y;
      a.path.shift();
      budget -= d;
    } else {
      a.x += (dx / d) * budget;
      a.y += (dy / d) * budget;
      a.fx = dx / d;
      a.fy = dy / d;
      budget = 0;
    }
  }
  // someone stepped onto the route since it was planned (she walks across his way between re-plans): the step that
  // would take him into a body is not taken; he waits and the route is planned again round them. Not into one his goal
  // lies in, and not for long: after BODY_WAIT_S (she stands in the only way) he goes on as before. A guest standing in the
  // way is asked to step aside at BODY_WAIT_S and given ROOM_WAIT_S to do it: no walker goes through a guest standing still
  const into = list && list.find(p => inBody(p, a.x, a.y) && !inBody(p, x0, y0) && !inBody(p, goal.x, goal.y));
  a.bodyWait = into ? (a.bodyWait || 0) + dt : 0;
  const standing = !!into && into !== m.stefy && into !== m.mikkel && !into.goal && !into.pose && !into.sit;
  if (standing && a.bodyWait > BODY_WAIT_S && !into.next && !into.stay) {
    const l = Math.hypot(goal.x - x0, goal.y - y0) || 1;
    const spot = asideSpot(m, into, a, { x: (goal.x - x0) / l, y: (goal.y - y0) / l });
    if (spot) into.goal = spot;
  }
  const flowing = !!into && !!(into.goal || into.path?.length) && (into.fx * (a.x - x0) + into.fy * (a.y - y0)) > 0;
  if (into && (into._holding || a.bodyWait <= (flowing ? FLOW_WAIT_S : BODY_WAIT_S + (standing ? ROOM_WAIT_S : 0)))) {
    a.x = x0;
    a.y = y0;
    a.path = null;
    a.avoidIn = 0;
    return 'moving';
  }
  return a.path.length ? 'moving' : 'arrived';
}

/**
 * Seconds the body `o` has stayed within `px` of its anchor `o[key]` (set where it stood when the window began, set again
 * once it got further than `px`); `on` false lets the anchor go and returns 0.
 */
export function stillFor(o, key, dt, on = true, px = STILL_PX) {
  const a = o[key];
  if (!on || !a || Math.hypot(o.x - a.x, o.y - a.y) > px) {
    o[key] = on ? { x: o.x, y: o.y, t: 0 } : null;
    return 0;
  }
  a.t += dt;
  return a.t;
}

/** Mikkel walks to `goal` with the stuck rule (no net progress for 2 s: re-plan and say "...wait"; off-screen: skip a cell). */
export function walkMikkel(g, goal, dt) {
  const k = g.m.mikkel;
  // an end point never lies inside anyone's body (she or a guest may have walked onto it since it was chosen)
  goal = clearOfActors(g.m, goal);
  const r = followPath(k, g.m, goal, MIKKEL_SPEED, dt, true);
  k.stuck = stillFor(k, '_stuckAt', dt, r === 'moving');
  if (k.stuck >= STUCK_S) {
    k.stuck = 0;
    k._stuckAt = null;
    k.stuckCount++;
    const old = k.path;
    k.path = null;
    g.say('w_wait', 'work', 'M');
    if (!g.onScreen({ x: k.x, y: k.y }) && old?.length) {
      const wp = old[0];
      k.x = wp.x;
      k.y = wp.y;
    }
  }
  if (r === 'nopath') {
    const near = nearestWalkable(g.m.mask, goal.x, goal.y, 30);
    if (near && (near.x !== goal.x || near.y !== goal.y)) return walkMikkel(g, near, dt);
  }
  return r;
}

/** A follow spot this close to her or to a guest stands on them: he keeps out of it. */
const FOLLOW_GAP = 14;
// she turned or stepped this little since he settled: he stays where he is (no orbiting her on each tap of a key)
const FOLLOW_STAY_PX = 6;

/** A day's `keepClear` tile rects (a hedge gap she must pass): he never settles in one. */
function inKeepClear(g, x, y) {
  return (g.day?.keepClear || []).some(([rx, ry, rw, rh]) => x >= rx * 16 && x < (rx + rw) * 16 && y >= ry * 16 && y < (ry + rh) * 16);
}

/** His feet at (x, y) keep clear of her and of every guest: outside the 16 x 20 body ellipse they are drawn in. `park`: and off
 * what can be pressed and the lanes (model.js parkFree), for where he waits while she stands (P3-full H4, M11). */
function clearOfOthers(g, x, y, park = false) {
  const s = g.m.stefy;
  if (inKeepClear(g, x, y) || Math.hypot(x - s.x, y - s.y) < FOLLOW_GAP || inBody(s, x, y)) return false;
  for (const p of g.m.people.values()) if (p.visible && (Math.hypot(x - p.x, y - p.y) < FOLLOW_GAP || inBody(p, x, y))) return false;
  return !park || parkFree(g.m, x, y);
}

// she has stood this long: where he waits keeps off things and lanes (while she walks he only keeps clear of bodies, so
// he does not swap sides at every prop she passes)
const PARK_AFTER_S = 0.3;

/** Where he follows: behind her and to his side, else the other side, else beside her; a spot clear of everyone. */
function followSpot(g) {
  const s = g.m.stefy;
  const k = g.m.mikkel;
  const side = k.followSide || 1;
  const tries = [[FOLLOW_BACK, side], [FOLLOW_BACK, -side], [0, side * 1.5], [0, -side * 1.5], [FOLLOW_BACK / 2, side * 2]];
  for (const park of k.herStill >= PARK_AFTER_S ? [true, false] : [false]) {
    for (const [back, sd] of tries) {
      const tx = s.x - s.fx * back - s.fy * FOLLOW_SIDE * sd;
      const ty = s.y - s.fy * back + s.fx * FOLLOW_SIDE * sd;
      const spot = g.m.mask.fits(tx, ty) ? { x: tx, y: ty } : nearestWalkable(g.m.mask, tx, ty, 6);
      if (spot && clearOfOthers(g, spot.x, spot.y, park)) return spot;
    }
  }
  // against a prop or in a crowd none of those fit: any free spot on a ring round her
  return besideActor(g.m, s, g.m.mikkel);
}

// she stood still this long (facing one way) with him idle: he comes where she can talk to him (Round 16: "Mikkel always
// avoids standing in front of me, making it hard to talk to him")
const TALK_SETTLE_S = 1;
const TALK_SPEED = 50;
// the places round her he tries: degrees off the way she faces (front-side first, his side first), and feet distances
const TALK_ANGLES = [40, 55, 28, 70, 85];
const TALK_RADII = [20, 24, 17];
const FACES_COS = Math.cos((60 * Math.PI) / 180);

function faceHer(k, s) {
  const l = Math.hypot(s.x - k.x, s.y - k.y);
  if (l < 0.5) return;
  k.fx = (s.x - k.x) / l;
  k.fy = (s.y - k.y) / l;
}

// how near she comes facing him before he holds still for her (her talk reach and a step)
const HOLD_PX = 44;
// a walking guest she comes up to with a thing in hand waits for her this long at most (then walks on)
const GUEST_HOLD_S = 6;

/** She faces him (within 60 degrees) from HOLD_PX or nearer. */
function facesHim(s, k, d) {
  const fl = Math.hypot(s.fx, s.fy);
  if (d < 0.5 || d > HOLD_PX || !fl) return false;
  return ((k.x - s.x) * s.fx + (k.y - s.y) * s.fy) / (d * fl) >= FACES_COS;
}

/** Their drawn boxes (his 10 x 24, hers 10 x 18 over the feet) overlap: one would hide the other. */
function boxesMeet(k, s, x, y) {
  return Math.abs(x - s.x) < (k.w + s.w) / 2 && y - k.h < s.y && s.y - s.h < y;
}

/** Space now goes to him, or to a thing or guest she faces (he then keeps off it). */
function talkReady(m) {
  const c = candidates(m)[0];
  return !!c && (c.ref.type === 'mikkel' || (c.ref.type !== 'zone' && c.cos >= FACES_COS));
}

/** A spot in front of her to one side where the outline (Space) goes to him, path-tested, clear of every body; or null. */
function talkSpot(g) {
  const m = g.m;
  const s = m.stefy;
  const k = m.mikkel;
  const fl = Math.hypot(s.fx, s.fy) || 1;
  const fx = s.fx / fl;
  const fy = s.fy / fl;
  const side = (k.x - s.x) * -fy + (k.y - s.y) * fx >= 0 ? 1 : -1;
  const was = { x: k.x, y: k.y, path: k.path };
  let found = null;
  try {
    for (const park of [true, false]) {
      for (const a of TALK_ANGLES) {
        for (const sd of [side, -side]) {
          for (const r of TALK_RADII) {
            const ang = (a * sd * Math.PI) / 180;
            const x = s.x + (fx * Math.cos(ang) - fy * Math.sin(ang)) * r;
            const y = s.y + (fx * Math.sin(ang) + fy * Math.cos(ang)) * r;
            if (!m.mask.fits(x, y) || !clearOfOthers(g, x, y, park) || boxesMeet(k, s, x, y)) continue;
            k.x = x;
            k.y = y;
            k.path = null;
            const c = candidates(m)[0];
            if (c?.ref.type !== 'mikkel') continue;
            found = { x, y };
            break;
          }
          if (found) break;
        }
        if (found) break;
      }
      if (found) break;
    }
  } finally {
    k.x = was.x;
    k.y = was.y;
    k.path = was.path;
  }
  return found && findPath(m.mask, k, found) ? found : null;
}

/** Settled near her while she stands still: once per stand, he steps to a spot she can talk to him from, if he is not in one. */
function settleToTalk(g) {
  const m = g.m;
  const s = m.stefy;
  const k = m.mikkel;
  if (k.herStill < TALK_SETTLE_S || k.talkFor === k.herAt || s.sit || s.pose || s.busy) return;
  k.talkFor = k.herAt;
  if (talkReady(m) && parkFree(m, k.x, k.y)) return;
  k.talkTo = talkSpot(g);
}

/** With no order he follows two tiles behind her and one to the side, never onto her or a guest. */
export function followStefy(g, dt) {
  const k = g.m.mikkel;
  const s = g.m.stefy;
  // how long she has stood still facing one way (a step or a turn starts it again)
  const her = { x: s.x, y: s.y, fx: s.fx, fy: s.fy };
  if (!k.herAt || Math.hypot(s.x - k.herAt.x, s.y - k.herAt.y) > 0.5 || Math.hypot(s.fx - k.herAt.fx, s.fy - k.herAt.fy) > 0.01) {
    k.herAt = her;
    k.herStill = 0;
    k.talkTo = null;
  } else k.herStill += dt;
  if (k.talkTo) {
    const r = followPath(k, g.m, k.talkTo, TALK_SPEED, dt, true);
    if (r === 'moving') {
      k.following = true;
      return;
    }
    k.talkTo = null;
    k.following = false;
    k.path = null;
    k.followFrom = { x: s.x, y: s.y };
    faceHer(k, s);
    return;
  }
  const d0 = Math.hypot(k.x - s.x, k.y - s.y);
  // she comes up to him facing him: he holds still and turns to her, so Space reaches him (playtest 4, 3.4: he kept
  // walking round to his follow spot behind her as she turned to him)
  if (facesHim(s, k, d0) && !inBody(s, k.x, k.y)) {
    k.following = false;
    k.path = null;
    k.followFrom = { x: s.x, y: s.y };
    faceHer(k, s);
    return;
  }
  // a path that ended on her (a narrow place where his follow spot is cut off): he steps out of her body first
  if (inBody(s, k.x, k.y)) {
    const out = besideActor(g.m, s, k);
    if (out) {
      k.following = true;
      followPath(k, g.m, out, MIKKEL_SPEED * 0.85, dt, true);
      return;
    }
  }
  // she stands still and he has stopped, wherever that was (his follow spot, a spot farther off in a crowd, waiting with
  // no spot): he steps to where she can talk to him (Round 16 pass 2: the settle ran only within 1.8 follow lengths)
  if (!k.following && k.herStill >= TALK_SETTLE_S && k.talkFor !== k.herAt) {
    settleToTalk(g);
    if (k.talkTo) return;
  }
  const settled = !k.following && k.followFrom && Math.hypot(s.x - k.followFrom.x, s.y - k.followFrom.y) < FOLLOW_STAY_PX;
  if (settled && d0 <= FOLLOW_BACK * 1.8 && clearOfOthers(g, k.x, k.y, k.herStill >= PARK_AFTER_S)) {
    settleToTalk(g);
    return;
  }
  // the exact spot where his feet fit: a spot snapped to 8 px cell centres jumped a cell at a time while she walked a
  // diagonal, so he zigzagged (his facing flipping side to front) and stopped and started at every jump
  const spot = followSpot(g);
  if (!spot) {
    // no clear spot (a crowd round her): farther than his follow distance he still walks towards her and looks for a
    // spot again next tick; within it he waits where he is
    if (d0 > FOLLOW_BACK) {
      k.following = true;
      followPath(k, g.m, { x: s.x, y: s.y }, d0 > 64 ? MIKKEL_SPEED : Math.min(MIKKEL_SPEED * 0.85, d0 * FOLLOW_EASE), dt, true);
      return;
    }
    k.following = false;
    k.path = null;
    return;
  }
  const d = Math.hypot(spot.x - k.x, spot.y - k.y);
  // hysteresis: at rest he stays put until the spot is 14 px away (her small turns and steps), and once walking he
  // stops within 4 px, so he does not start and stop every frame; at rest on a thing or in a lane he steps to a spot
  // that is not, however near (P3-full H4: he stood on the jar's, the pot's stand point)
  const onThing = k.herStill >= PARK_AFTER_S && !parkFree(g.m, k.x, k.y) && parkFree(g.m, spot.x, spot.y);
  if (d < (k.following ? 4 : 14) && !inKeepClear(g, k.x, k.y) && (d < 4 || !onThing)) {
    k.following = false;
    k.followFrom = { x: s.x, y: s.y };
    k.path = null;
    return;
  }
  k.following = true;
  // near the spot he eases to her pace (speed grows with the gap) instead of catching up, stopping and falling behind
  // again, which drew him lurching back and forth beside her
  followPath(k, g.m, spot, d > 64 ? MIKKEL_SPEED : Math.min(MIKKEL_SPEED * 0.85, d * FOLLOW_EASE), dt, true);
}

// Guests never step out of her way (playtest 3: they ended up in odd places): a walking guest goes round whoever stands
// in its way, or waits, and she is blocked by a guest like by a wall. Only Mikkel, idle in her way while she pushes at him,
// steps aside, and a guest found standing on her (a placement, never a walk) steps off.
const ASIDE_RADII = [20, 26, 32, 40];
// a body standing on her, or (Mikkel) in her way while she pushes at him stuck, steps aside after this long (playtest 2
// tried 1 s against "guests avoid her": bodies then stood on each other for a lasting overlap, d7 gate; kept at 0.5 s)
const ROOM_S = 0.5;
// a guest steps off only for her pinned this long (playtest 6 round 3: guests walking off as she came up to them read as dodging)
const GUEST_ROOM_S = 1.5;
// how far along her line a lane is looked down for where it opens (laneSpot)
const LANE_LOOK = 96;

const ndOf = (w, x, y) => Math.hypot((x - w.x) / BODY_RX, (y - w.y) / BODY_RY);

/** A spot beside the guest off the walker's line (its next 48 px), clear of every body; or null. */
function asideSpot(m, p, w, v) {
  const others = [...bodiesOf(m, p)];
  const side = Math.sign(v.x * (p.y - w.y) - v.y * (p.x - w.x)) || 1;
  const nx = -v.y;
  const ny = v.x;
  for (const r of ASIDE_RADII) {
    for (const s of [side, -side]) {
      const x = p.x + nx * s * r;
      const y = p.y + ny * s * r;
      if (!m.mask.fits(x, y) || others.some(o => ndOf(o, x, y) < 1.1)) continue;
      let clear = true;
      for (let t = 0; t <= 48 && clear; t += 8) clear = ndOf({ x: w.x + v.x * t, y: w.y + v.y * t }, x, y) >= 1.1;
      // the way there never leads through anyone (a guest stepping aside through their own company)
      if (clear && findPath(maskAround(m, others.filter(o => o !== w), p, 0), p, { x, y })) return { x, y };
    }
  }
  return null;
}

/**
 * A guest standing still where she stands steps off after ROOM_S; idle Mikkel standing in her way while she pushes at him
 * stuck steps aside off her line (blind D9-full-03: idle Mikkel in the shower yard's corridor). A guest in her way stays:
 * she is blocked (playtest 3). dx, dy: her walk keys; moved: the pixels she moved this frame.
 */
export function makeRoom(g, dt, dx, dy, moved) {
  const m = g.m;
  const s = m.stefy;
  const k = m.mikkel;
  if (s.pose || s.sit || s.busy || g.modal) return;
  const kIdle = !!k.present && !k.order && !k.pending && !k.script && !k.pose && !k.following && !k.path?.length && !k.talkTo;
  const still = [...m.people.values()].filter(p => p.visible && !p.goal && !p.next && !p.pose && !p.sit && !p.follows && !p.stay);
  // pushing: keys held and her net displacement small over the window (P3-full H2: never a per-frame "did not move")
  const herStill = stillFor(s, '_roomStill', dt, !!(dx || dy));
  const push = (dx || dy) && (!moved || herStill > 0);
  // a guest who stepped aside for her goes back to where they stood once she is past (playtest 5, 5.5: they stayed in odd spots)
  for (const p of m.people.values()) {
    if (!p._home || p.goal || p.next || !p.visible) continue;
    // sent somewhere else since (a lead, the festa, their pitch): that is their place now
    if (!p._aside || Math.hypot(p.x - p._aside.x, p.y - p._aside.y) > 6) {
      p._home = null;
      continue;
    }
    if (ndOf(s, p._home.x, p._home.y) < 3 || (k.present && ndOf(k, p._home.x, p._home.y) < 1.2)) continue;
    p.goal = { x: p._home.x, y: p._home.y };
    p._home = null;
  }
  for (const p of kIdle ? [...still, k] : still) {
    // the guest's feet block her; a guest or idle Mikkel in her body for ROOM_S steps off (a standing guest she walks up to
    // must not leave her pinned: day 2's Joel and Ollie at the penguin way)
    const nd = ndOf(p, s.x, s.y);
    const onHer = nd < 0.8;
    const ahead = p === k && push && (p.x - s.x) * dx + (p.y - s.y) * dy > 0;
    // a guest stays put when she only walks up close (to talk): only her pushing at them, pinned, moves them
    const pinned = p === k ? onHer || (ahead && nd < 1.5) : onHer && push;
    p._roomT = pinned ? (p._roomT || 0) + dt : 0;
    if (p._roomT < (p === k ? ROOM_S : GUEST_ROOM_S)) continue;
    p._roomT = 0;
    const l = Math.hypot(s.fx, s.fy) || 1;
    const v = { x: s.fx / l, y: s.fy / l };
    // no room beside her line (a bridge, a hedge gap): on along it to where the lane opens, else back past her
    const spot = asideSpot(m, p, s, v) || laneSpot(m, p, s, v) || laneSpot(m, p, s, { x: -v.x, y: -v.y });
    if (!spot) continue;
    if (p === k) {
      k.script = spot;
      k.path = null;
      k.following = false;
    } else {
      p._home ||= { x: p.x, y: p.y };
      p._aside = spot;
      p.goal = spot;
    }
  }
}

/**
 * On a lane too narrow to step aside (blind P2-full-16: Mikkel on the bridge), a spot further along `v` from the one in
 * her way where the lane opens: beside the line there, off her line and clear of every body; or null.
 */
function laneSpot(m, p, w, v) {
  const others = [...bodiesOf(m, p)];
  const nx = -v.y;
  const ny = v.x;
  const free = (x, y) => m.mask.fits(x, y) && !others.some(o => ndOf(o, x, y) < 1.1);
  for (let t = 8; t <= LANE_LOOK; t += 8) {
    const cx = p.x + v.x * t;
    const cy = p.y + v.y * t;
    if (!m.mask.fits(cx, cy)) return null;
    for (const r of ASIDE_RADII) {
      for (const sd of [1, -1]) {
        const x = cx + nx * sd * r;
        const y = cy + ny * sd * r;
        if (!free(x, y)) continue;
        // off her line, and its way there not through her
        let clear = true;
        for (let u = 0; u <= 48 && clear; u += 8) clear = ndOf({ x: w.x + v.x * u, y: w.y + v.y * u }, x, y) >= 1.1;
        if (clear && findPath(maskAround(m, others, p, 0), p, { x, y })) return { x, y };
      }
    }
  }
  return null;
}

/** The nearest spot to `pt` clear of the body of `w` (a goal under someone standing there), or pt. */
function clearOf(m, w, pt) {
  if (ndOf(w, pt.x, pt.y) >= 1.1) return pt;
  for (const r of [8, 14, 20, 26, 32]) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x = pt.x + Math.cos(a) * r;
      const y = pt.y + Math.sin(a) * r;
      if (m.mask.fits(x, y) && ndOf(w, x, y) >= 1.1) return { x, y };
    }
  }
  return pt;
}

/**
 * A guest walks towards a pixel goal (routine moves, a disaster sending them off), round whoever is in the way; a goal under
 * someone standing there (her, him, a guest waiting) is waited for beside it instead.
 */
export function walkPerson(p, m, dt, speed = 50) {
  p._holding = false;
  if (!p.goal) return;
  // she comes up to a walking guest facing them with something in her hands (the pillow for Charmie): they stop and turn
  // to her a while, so she can hand it over (playtest 4, 4.4: Liiv and co walked on to their pitch, away from her)
  const s = m.stefy;
  const d = Math.hypot(p.x - s.x, p.y - s.y);
  // (the guest leads: who walks with them trails and stops by them, never held on their own in her way); a walker
  // meeting a held guest waits for them like for anyone standing, never walks through (followPath: _holding)
  if (s.carrying && !p.follows && (p._holdT || 0) < GUEST_HOLD_S && facesHim(s, p, d)) {
    p._holdT = (p._holdT || 0) + dt;
    p._holding = true;
    faceHer(p, s);
    return;
  }
  if (d > HOLD_PX * 2) p._holdT = 0;
  for (const w of bodiesOf(m, p)) {
    if (w.goal || w.path?.length || w === m.people.get(p.follows) || w.follows === p.id) continue;
    const at = clearOf(m, w, p.goal);
    if (at !== p.goal && Math.hypot(at.x - p.goal.x, at.y - p.goal.y) > 0.5) p.goal = { x: at.x, y: at.y };
  }
  const r = followPath(p, m, p.goal, speed, dt, true);
  if (r !== 'moving') {
    p.goal = null;
    // arrived where they wait (the gate): they turn to face the way they came, so they read as waiting
    if (p.faceAfter) {
      p.fx = p.faceAfter.fx;
      p.fy = p.faceAfter.fy;
      p.faceAfter = null;
    }
  }
}
