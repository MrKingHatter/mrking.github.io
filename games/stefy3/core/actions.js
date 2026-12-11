/** actions.js - Stefy's Space: pick up, put on, talk, use, sit, ring, and her wrong tries on his jobs and things (gate 2 §1) */
import { refName, rebuildMask, boxOf, distToBox } from './model.js';
import { placeThing, dropAt } from './orders.js';
import { nearestWalkable } from './nav.js';
import { canGive, busyRead } from './keybar.js';
import { refOfPlace } from './jobs.js';
import { line as makeLine } from '../data/line.js';

const TALK_MAX_S = 9;
// a carried job thing goes on its own place from this far (her feet to its box), not down beside it
const OWN_PLACE_REACH = 24;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Space on the current target; returns true when something happened. */
export function pressSpace(g, target) {
  const m = g.m;
  const s = m.stefy;
  if (s.sit) {
    standUp(m);
    g.onStand?.();
    return true;
  }
  for (const f of g.features) if (f.onSpace?.(g, target)) return true;
  // the day's letter in her bag goes back on the sign at once, as the C did (playtest 2: the bag came out of the blue)
  const up = target?.type === 'obj' && target.id === 'sign' && !s.carrying && !s.pose && g.dusk?.signStop?.(g);
  if (up) {
    g.dusk._build(g, up);
    g.say(up.now, 'reply', 'S');
    g.sfx('place');
    g.ev('sign-up', up.build);
    return true;
  }
  // a letter in her bag that goes up only with the dusk tour: the sign says why it waits (blind P2-full-22: the E refused)
  const wait = target?.type === 'obj' && target.id === 'sign' && !s.carrying && !s.pose
    && (g.day.pan || []).find(p => p.obj === 'sign' && p.wait && g.bag?.[p.spend] && !m.built.has(p.add));
  if (wait) {
    g.say(wait.wait, 'reply', 'S');
    g.ev('look', 'sign');
    return true;
  }
  if (s.busy && !s.pose && busyRead(g)) {
    g.bub.next();
    return true;
  }
  if (s.pose || s.busy) return false;
  // a carried job thing beside its own place goes there, not down beside it (blind P2-full-01: the C dropped at the sign's post)
  if (s.carrying && target?.type !== 'person' && target?.type !== 'mikkel') {
    const own = ownPlaceNear(g, s.carrying);
    if (own && !(target && g.jobs.evaluate('S', s.carrying, target).type !== 'none')) target = own;
  }
  if (!target) {
    if (s.carrying) {
      dropAt(g, s.carrying, s.x, s.y + 6);
      g.say('w_down', 'reply', 'S');
      return true;
    }
    return false;
  }
  if (target.type === 'obj') {
    const o = m.objects.get(target.id);
    if (o.tag === 'thing' && o.carry !== false) {
      // his things (the ladder, the tent): she never lifts them; her line points to Mikkel and E
      if (o.his) {
        g.say(m.mikkel.present ? g.pool(o.id, 'S') || 'w_his' : 'w_his_none', 'reply', 'S');
        g.ev('his', o.id);
        return true;
      }
      if (o.heavy) {
        // his tool for an open job: her try with it is that job's mess, where the tool lies
        const mess = g.jobs.toolMess(o.id);
        if (mess === 'blocked') g.say('w_blocked', 'reply', 'M');
        else if (mess) {
          g.jobs.trigger(mess);
          g.ev('wrong', mess);
        } else g.say('w_heavy', 'reply', 'S');
        return true;
      }
      if (o.hidden && target.id === g.day.hiddenFlower) {
        o.visible = false;
        g.jobs.stars.flower = true;
        // the first hidden flower of the week: her blue tulip, said for sure in place of the pick line (the same length: the
        // day's reading pace holds); it goes in the bar vase (core/game.js)
        const first = !m.built.has('tulipFound') && !!g.lines.get('flower_tulip');
        m.built.add('tulipFound');
        const tulip = g.day.day === 1 ? 'flower_tulip' : 'flower_tulip_n';
        g.say(first ? tulip : g.day.flowerPick || 'flower_pick', 'reply', 'S');
        g.ev('flower');
        g.sfx('pickup');
        return true;
      }
      if (s.carrying) dropAt(g, s.carrying, s.x, s.y + 6);
      o.heldBy = 'S';
      s.carrying = o.id;
      if (m.mikkel.held === o.id) m.mikkel.held = null;
      rebuildMask(m);
      const pick = g.pickLine(o.id) || g.pool(o.id, 'S') || makeLine(`w_pick_${o.id}`, 'S', `${cap(refName(m, target))}. Got it.`, { kind: 'refusal' });
      g.say(pick, 'reply', 'S');
      g.sfx('pickup');
      g.ev('pick', o.id);
      return true;
    }
  }
  // a place, zone, person or Mikkel
  const thing = s.carrying;
  const out = g.jobs.evaluate('S', thing, target);
  if (out.type === 'step') {
    const step = out.step;
    // a check-in is the picture map's (core/checkin.js); a guest not waiting at the desk yet only chats
    if (step.kind === 'checkin') return !!g.special?.(target);
    // a pick-up step (`now`: the A under the boulder) is done on the one press, its line said as it goes into the bag
    // (blind d2-2: the A went in only a press later)
    if (step.kind === 'use' && step.now) {
      for (const id of step.say || []) g.say(id, 'reply', g.lineWho(id));
      g.jobs.completeStep(out.job, step);
      if (out.job.state === 'done' && out.job.done) g.say(out.job.done, 'needed', g.lineWho(out.job.done));
      g.sfx('pickup');
      g.ev('step', out.job.id);
      return true;
    }
    if (step.kind === 'talk' || step.kind === 'use') {
      s.busy = { kind: step.kind, job: out.job.id, until: g.t + (step.dur || 1), key: 'step:' + out.job.id + ':' + g.t.toFixed(2),
        step, still: true };
      // an undo reply still waiting for this job goes first; her step's lines then queue behind it
      const undo = g.jobs.flushUndo(out.job.id);
      // the talk waits out that reply too, so its own exchange is said whole ("Grazie mille!" not cut by the done line)
      if (undo) s.busy.until += g.bub.current?.min || 0;
      for (const id of step.say || []) g.say(id, id === step.say[0] && !undo ? 'reply' : 'needed', g.lineWho(id), null, s.busy.key);
      g.ev('step', out.job.id);
      return true;
    }
    placeThing(g, thing, target);
    g.jobs.completeStep(out.job, step);
    if (out.job.state === 'done' && out.job.done) g.say(out.job.done, 'reply', g.lineWho(out.job.done));
    g.sfx('place');
    g.ev('step', out.job.id);
    return true;
  }
  if (out.type === 'disaster') {
    g.jobs.trigger(out.disaster);
    g.ev('wrong', out.disaster);
    return true;
  }
  if (out.type === 'blocked') {
    g.say('w_blocked', 'reply', 'M');
    return true;
  }
  if (g.special?.(target)) return true;
  if (thing) {
    // to Mikkel: she sets it at her feet and it is his "this?", so E puts it where it goes (blind pilot 1: no way to hand him the wrench)
    if (target.type === 'mikkel' && canGive(g)) {
      dropAt(g, thing, s.x, s.y + 6);
      m.mikkel.held = thing;
      const take = g.pool(thing, 'M');
      if (take) g.say(take, 'reply', 'M');
      g.sfx?.('this');
      g.ev('give', thing);
      return true;
    }
    const why = g.jobs.elsewhere('S', thing);
    if (target.type === 'zone') {
      placeThing(g, thing, target);
      g.say(why || 'w_down', 'reply', 'S');
      return true;
    }
    g.say(why || 'w_notthere', 'reply', 'S');
    return true;
  }
  const id = target.type === 'mikkel' ? 'mikkel' : target.id;
  if (target.type === 'obj' && m.objects.get(target.id)?.sfx) g.sfx?.(m.objects.get(target.id).sfx);
  const line = g.pool(id, 'S');
  if (line) {
    g.say(line, 'reply', 'S');
    g.ev('look', id);
    return true;
  }
  // a hidden flower of another day: a look of its own when it has no pool line (never a silent press)
  if (target.type === 'obj' && m.objects.get(target.id)?.hidden) {
    g.say(makeLine(`w_look_${target.id}`, 'S', `${cap(refName(m, target))}. It stays where it grows.`, { kind: 'refusal' }), 'reply', 'S');
    g.ev('look', id);
    return true;
  }
  g.ev('look', refName(m, target));
  return false;
}

/**
 * The place a carried thing of hers goes for an open job, when her feet are within OWN_PLACE_REACH of it (one rule for every
 * day: Space there puts it on, as a press aimed at the place would); else null.
 */
export function ownPlaceNear(g, thing) {
  const m = g.m;
  for (const j of g.jobs.openJobs()) {
    for (const st of j.steps.filter(x => !x.done && x.thing === thing && x.place)) {
      const ref = refOfPlace(st.place, m);
      const b = boxOf(m, ref);
      if (b && ref.type !== 'person' && distToBox(m.stefy.x, m.stefy.y, b) <= OWN_PLACE_REACH && g.jobs.evaluate('S', thing, ref).type === 'step') return ref;
    }
  }
  return null;
}

/**
 * She sits on a bench: her feet on the bench's foot line in the middle (or `dx` px beside it, to leave room for him),
 * facing the screen, so the sit frame's seat (4 px above the feet) lands on the drawn seat. The bench's foot is blocked
 * ground, so where she stood is kept for standing up.
 */
export function sitOn(m, o, dx = 0) {
  const s = m.stefy;
  s.sitFrom = { x: s.x, y: s.y };
  s.sit = true;
  s.x = o.x + o.w / 2 + dx;
  s.y = o.y + o.h;
  s.fx = 0;
  s.fy = 1;
}

/** She stands up from a seat, back where she stood (or the nearest open ground if that was taken meanwhile). */
export function standUp(m) {
  const s = m.stefy;
  s.sit = false;
  const from = s.sitFrom;
  s.sitFrom = null;
  if (!from) return;
  const at = m.mask.fits(from.x, from.y) ? from : nearestWalkable(m.mask, from.x, from.y, 6);
  if (!at) return;
  s.x = at.x;
  s.y = at.y;
}

/** Her talk/use step runs for its duration, then completes. */
export function updateStefy(g) {
  const s = g.m.stefy;
  // a talk lasts its time, and on until its exchange is said (the done line never cuts in between), at most TALK_MAX_S
  const talking = s.busy?.step?.say && g.t < s.busy.until - (s.busy.step.dur || 1) + TALK_MAX_S &&
    (g.bub.current?.conv === s.busy.key || g.bub.queue.some(q => q.conv === s.busy.key));
  if (s.busy && g.t >= s.busy.until && !talking) {
    const b = s.busy;
    s.busy = null;
    if (b.job) {
      const job = g.jobs.get(b.job);
      if (job && !b.step.done && job.state === 'open') {
        g.jobs.completeStep(job, b.step);
        if (job.state === 'done' && job.done) g.say(job.done, 'needed', g.lineWho(job.done));
      }
    }
    b.after?.();
  }
}
