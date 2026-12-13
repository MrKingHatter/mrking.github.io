/** orders.js - Mikkel: his take, the held "this?", "There!", his orders walked and done, and the Q order (plan 2.3) */
import { standPoint, sameRef, refName, boxOf, rebuildMask, besideActor, clearOfActors, onActor } from './model.js';
import { walkMikkel, followStefy, inBody, clearOfBodies } from './walk.js';
import { refOfPlace } from './jobs.js';
import { heldPlaceNear, placeFor } from './keybar.js';
import { nearestWalkable, CELL } from './nav.js';
import { line } from '../data/line.js';

const DO_S = 1.2;
// an errand this long (his walk to the thing, then to the place) gets a word as he sets off (blind d2-2: he
// walked off-screen for 20 s with no answer)
const ERRAND_PX = 280;

/** His one-line "on my way" when the order he just took is a long walk. */
function errandWord(g, thing, place) {
  if (!g.lines.get('w_errand')) return;
  const m = g.m;
  const k = m.mikkel;
  // only for the order he took now (busy, it waits as pending and he said so)
  if (k.order?.place !== place) return;
  const at = (ref) => {
    if (ref.type === 'stefy') return { x: m.stefy.x, y: m.stefy.y };
    const b = boxOf(m, ref);
    return b ? { x: b.x + b.w / 2, y: b.y + b.h } : null;
  };
  const pts = [{ x: k.x, y: k.y }, thing && k.carrying !== thing ? at({ type: 'obj', id: thing }) : null, at(place)].filter(Boolean);
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  if (d >= ERRAND_PX) g.say('w_errand', 'reply', 'M');
}

/** Puts a thing down on a place after a right pair (it stays there: M4). */
export function placeThing(g, thingId, placeRef) {
  const m = g.m;
  const o = m.objects.get(thingId);
  if (!o) return;
  // never into the water: put "on the sea", it lands at the feet of whoever held it, where it can be picked up again
  // (blind L1-b3-1c: Space put the rope on the sea and it was gone for good)
  const holder = o.heldBy === 'S' ? m.stefy : o.heldBy === 'M' ? m.mikkel : null;
  if (holder && placeRef.type === 'zone' && m.zones.get(placeRef.id)?.kind === 'sea') {
    dropAt(g, thingId, holder.x, holder.y + 6);
    return;
  }
  if (o.heldBy === 'M') m.mikkel.carrying = null;
  if (o.heldBy === 'S') m.stefy.carrying = null;
  o.heldBy = null;
  const b = boxOf(m, placeRef);
  if (o.mergeInto && placeRef.id === o.mergeInto) {
    o.visible = false;
  } else if (b) {
    o.x = Math.round(b.x + b.w / 2 - o.w / 2 + (placeRef.type === 'zone' ? 0 : 10));
    o.y = Math.round(b.y + b.h - o.h + (placeRef.type === 'zone' ? -4 : 2));
    o.placed = placeRef.id;
  }
  if (o.pitchable && placeRef.type === 'zone') o.carry = false;
  rebuildMask(m);
}

/** Puts a thing down at a feet point, snapped to the nearest walkable cell she can reach (blind D8 16b: the cake on the stone patch). */
export function dropAt(g, thingId, x, y) {
  const o = g.m.objects.get(thingId);
  if (!o) return;
  const mask = g.m.mask;
  const s = g.m.stefy;
  const from = mask.fits(s.x, s.y) ? s : nearestWalkable(mask, s.x, s.y, 6);
  const reach = from ? mask.flood(from.x, from.y) : null;
  if (reach && !reach[Math.floor(y / CELL) * mask.w + Math.floor(x / CELL)]) {
    const p = nearestWalkable(mask, x, y, 40, reach);
    if (p) ({ x, y } = p);
  }
  if (o.heldBy === 'M') g.m.mikkel.carrying = null;
  if (o.heldBy === 'S') g.m.stefy.carrying = null;
  o.heldBy = null;
  o.x = Math.round(x - o.w / 2);
  o.y = Math.round(y - o.h);
  rebuildMask(g.m);
}

/** His answer to a pair that goes nowhere: the job's own word, else whose it is or where it goes, else a refusal. */
function refuseLine(g, thing, place) {
  const own = g.jobs.elsewhere('M', thing) || g.jobs.early('M', thing, place);
  if (own) return own;
  if (placeFor(g, thing, 'S') && !placeFor(g, thing, 'M')) return 'w_right_S';
  const goes = placeFor(g, thing, 'M');
  return goes ? line('w_goes', 'M', `That goes on ${goes}, boss.`, { kind: 'refusal' }) : g.refusal();
}

/** Turns him towards a pixel point (his fx/fy). */
function faceTo(k, x, y) {
  const dx = x - k.x;
  const dy = y - k.y;
  const l = Math.hypot(dx, dy);
  if (l < 0.5) return;
  k.fx = dx / l;
  k.fy = dy / l;
}

function faceStefy(g) {
  faceTo(g.m.mikkel, g.m.stefy.x, g.m.stefy.y);
}

function takeLine(g, ref) {
  const id = ref.type === 'mikkel' ? 'mikkel' : ref.id;
  return g.pool(id, 'M');
}

function startOrder(g, order) {
  const k = g.m.mikkel;
  if (k.order && k.order.phase === 'doing') {
    k.pending = order;
    g.say('w_busy', 'work', 'M');
    return;
  }
  if (k.order && k.carrying && k.order.thing !== order.thing) dropAt(g, k.carrying, k.x, k.y);
  k.orderSeq++;
  k.order = { ...order, phase: order.thing ? 'toThing' : 'toPlace', t: 0, seq: k.orderSeq };
  k.path = null;
  k.stuck = 0;
  k._stuckAt = null;
}

/** E: the grammar of gate 2 (nothing held / "this?" held), after the yard features had their turn. */
export function pressE(g, target) {
  const m = g.m;
  const k = m.mikkel;
  if (!k.present) return false;
  if (g.rent?.onE()) return true;
  for (const f of g.features) if (f.onE?.(g, target)) return true;
  if (!k.held) {
    if (!target) return false;
    if (target.type === 'obj' && m.objects.get(target.id).tag === 'thing') {
      const o = m.objects.get(target.id);
      if (o.carry === false || o.heldBy) {
        g.say(takeLine(g, target), 'reply', 'M');
        return true;
      }
      k.held = target.id;
      g.say(takeLine(g, target), 'reply', 'M');
      g.sfx?.('this');
      g.ev('this', target.id);
      return true;
    }
    const out = g.jobs.evaluate('M', null, target);
    if (out.type === 'refuse') {
      faceStefy(g);
      g.say(out.line, 'reply', g.lineWho(out.line));
      g.refusedAt = g.t;
      g.ev('refusal', out.job.id);
      return true;
    }
    if (out.type === 'step') {
      g.there();
      startOrder(g, { kind: 'use', place: target, label: refName(m, target) });
      errandWord(g, null, target);
      g.ev('youDo', target.id);
      return true;
    }
    g.say(takeLine(g, target), 'reply', 'M');
    return true;
  }
  // a "this?" is held; E on that same thing does nothing (forgetting it is Q's alone, as the key bar says)
  const thing = k.held;
  // a guest or a finished job's thing outlined beside the held thing's place: it goes on that place (the key bar says so)
  target = heldPlaceNear(g, target) || target;
  if (target && target.type === 'obj' && target.id === thing) return true;
  if (target && target.type === 'obj' && m.objects.get(target.id).tag === 'thing') {
    k.held = target.id;
    g.say(takeLine(g, target), 'reply', 'M');
    g.sfx?.('this');
    g.ev('this', target.id);
    return true;
  }
  const place = target || { type: 'stefy', id: 'S' };
  if (place.type === 'stefy' || place.type === 'mikkel') {
    // a heavy thing is never handed to her: it stays where it lies and he says so
    if (m.objects.get(thing)?.heavy) {
      k.held = null;
      g.say('w_heavy_his', 'reply', 'M');
      return true;
    }
    // his thing with a place waiting for it stays his "this?": he says to walk him there (blind d7-1a: he set the festa
    // lights down at her feet, the pick looked dropped)
    if (m.objects.get(thing)?.his && placeFor(g, thing)) {
      g.say('w_his_walk', 'reply', 'M');
      return true;
    }
    k.held = null;
    g.there();
    const her = { type: 'stefy', id: 'S' };
    startOrder(g, { kind: 'bring', thing, place: her });
    errandWord(g, thing, her);
    g.ev('there', 'stefy');
    return true;
  }
  const out = g.jobs.evaluate('M', thing, place);
  if (out.type === 'none') {
    faceStefy(g);
    g.say(refuseLine(g, thing, place), 'reply', 'M');
    // seen on his icon for a moment: this pair goes nowhere, the thing stays held
    g.refusedAt = g.t;
    g.ev('refusal', thing + '>' + place.id);
    return true;
  }
  if (out.type === 'refuse') {
    faceStefy(g);
    g.say(out.line, 'reply', g.lineWho(out.line));
    g.refusedAt = g.t;
    g.ev('refusal', out.job.id);
    return true;
  }
  k.held = null;
  g.there();
  startOrder(g, { kind: 'pair', thing, place });
  errandWord(g, thing, place);
  g.ev('there', place.id);
  return true;
}

/** Q: in a fight her stamp; else cancel the "this?"; else !impissed. */
export function pressQ(g) {
  const k = g.m.mikkel;
  for (const f of g.features) if (f.onQ?.(g)) return true;
  if (k.held) {
    k.held = null;
    g.say('w_cancel', 'reply', 'M');
    g.ev('cancel');
    return true;
  }
  g.say('w_impissed', 'reply', 'S');
  if (k.order) {
    g.say('w_cancel', 'reply', 'M');
    if (k.carrying) dropAt(g, k.carrying, k.x, k.y);
    k.order = null;
    k.pending = null;
    k.orderSeq++;
  }
  g.ev('impissed');
  return true;
}

/** Clears a held "this?" (a fight or a carry starting pops the icon). */
export function clearHeld(g) {
  g.m.mikkel.held = null;
}

export function updateMikkel(g, dt) {
  stepMikkel(g, dt);
  parkClear(g, dt);
}

/**
 * Mikkel (standing, working, walking an order or a script) is never left on top of Stefy or a guest who walked into him:
 * he eases to the nearest free spot. "On" is the 16 x 20 body ellipse they are drawn in (Round 15: at the lights pole she
 * stepped 15 px from him, clear of the old 12 x 18 test, and his body covered hers for 1.5 s); a together order (the
 * yard's lift and carry) keeps him close on purpose and uses the narrow test.
 */
function parkClear(g, dt) {
  const m = g.m;
  const k = m.mikkel;
  if (!k.present || k.pose === 'sit' || g.dusk?.active) return;
  const wide = !k.order?.together;
  const on = (a) => Math.hypot(a.x - k.x, a.y - k.y) < 10 || onActor(a, k.x, k.y) || (wide && inBody(a, k.x, k.y));
  const near = [m.stefy, ...m.people.values()].filter(a => a.visible !== false && on(a));
  if (!near.length) return;
  const to = wide ? clearOfBodies(m, k) : clearOfActors(m, { x: k.x, y: k.y });
  if (!to) return;
  const d = Math.hypot(to.x - k.x, to.y - k.y);
  const s = Math.min(1, 60 * dt / (d || 1));
  k.x += (to.x - k.x) * s;
  k.y += (to.y - k.y) * s;
}

function stepMikkel(g, dt) {
  const m = g.m;
  const k = m.mikkel;
  if (!k.present) return;
  if (g.rent?.drivesMikkel(dt)) return;
  for (const f of g.features) if (f.drivesMikkel?.(g, dt)) return;
  if (k.script) {
    const r = walkMikkel(g, k.script, dt);
    if (r !== 'moving') k.script = null;
    return;
  }
  const o = k.order;
  if (!o) {
    if (k.pending) {
      const p = k.pending;
      k.pending = null;
      startOrder(g, p);
      return;
    }
    if (k.pose === 'soggy' || k.pose === 'busy' || k.pose === 'sit') return;
    followStefy(g, dt);
    return;
  }
  if (o.phase === 'toThing') {
    const thing = m.objects.get(o.thing);
    if (!thing || (thing.heldBy && thing.heldBy !== 'M')) {
      k.order = null;
      return;
    }
    const goal = standPoint(m, { type: 'obj', id: o.thing });
    if (walkMikkel(g, goal, dt) !== 'moving') {
      thing.heldBy = 'M';
      k.carrying = o.thing;
      rebuildMask(m);
      o.phase = 'toPlace';
      k.path = null;
      // the walk with it is long and quiet: a word on the way, once per thing
      if (o.kind === 'pair') g.carryLine?.(o.thing);
    }
    return;
  }
  if (o.phase === 'toPlace') {
    const goal = o.place.type === 'stefy' ? (besideActor(m, m.stefy, k) || { x: m.stefy.x, y: m.stefy.y + 2 }) : standPoint(m, o.place);
    const r = walkMikkel(g, goal, dt);
    const near = o.place.type === 'stefy' && Math.hypot(m.stefy.x - k.x, m.stefy.y - k.y) < 20;
    if (r !== 'moving' || near) {
      o.phase = 'doing';
      o.t = o.kind === 'bring' ? 0.3 : (stepDur(g, o) || DO_S);
      o.total = o.t;
      if (o.kind !== 'bring') g.sfx?.('hammer');
      k.path = null;
      const b = o.place.type === 'stefy' ? null : boxOf(m, o.place);
      if (b) faceTo(k, b.x + b.w / 2, b.y + b.h / 2);
      else faceStefy(g);
    }
    return;
  }
  if (o.phase === 'doing') {
    o.t -= dt;
    if (o.t > 0) return;
    finishOrder(g, o);
  }
}

function stepDur(g, o) {
  const out = g.jobs.evaluate('M', o.thing || null, o.place);
  return out.step?.dur || 0;
}

function finishOrder(g, o) {
  const m = g.m;
  const k = m.mikkel;
  k.order = null;
  if (o.kind === 'bring') {
    const s = m.stefy;
    const t = m.objects.get(o.thing);
    if (!s.carrying && !s.pose && !t.his && !t.heavy) {
      t.heldBy = 'S';
      k.carrying = null;
      s.carrying = o.thing;
    } else {
      dropAt(g, o.thing, k.x, k.y);
      // his things stay his: set down by her feet, with a word
      if (t.his) g.say('w_his_here', 'work', 'M');
    }
    return;
  }
  const out = g.jobs.evaluate('M', o.thing || null, o.place);
  if (out.type === 'step') {
    if (o.thing) placeThing(g, o.thing, o.place);
    g.jobs.completeStep(out.job, out.step);
    if (out.job.state === 'done' && out.job.done) g.say(out.job.done, 'needed', g.lineWho(out.job.done));
    return;
  }
  if (o.thing && k.carrying) dropAt(g, o.thing, k.x, k.y);
  if (out.type === 'refuse') {
    faceStefy(g);
    g.say(out.line, 'work', g.lineWho(out.line));
    g.ev('refusal', out.job.id);
  }
  // a place he was sent to whose step is done meanwhile (the planks laid twice) is no refusal: nothing is said
  else if (o.kind !== 'use') {
    faceStefy(g);
    g.say(refuseLine(g, o.thing, o.place), 'work', 'M');
  }
}

export { refOfPlace, sameRef };
