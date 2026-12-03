/** actions.js - Stefy's Space: pick up, put on, talk, use, sit, ring, and her wrong tries on his jobs (gate 2 §1) */
import { refName, rebuildMask } from './model.js';
import { placeThing, dropAt } from './orders.js';

/** Space on the current target; returns true when something happened. */
export function pressSpace(g, target) {
  const m = g.m;
  const s = m.stefy;
  if (s.sit) {
    s.sit = false;
    g.onStand?.();
    return true;
  }
  for (const f of g.features) if (f.onSpace?.(g, target)) return true;
  if (s.pose || s.busy) return false;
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
      if (o.heavy) {
        g.say('w_heavy', 'reply', 'S');
        return true;
      }
      if (o.hidden && target.id === g.day.hiddenFlower) {
        o.visible = false;
        g.jobs.stars.flower = true;
        g.say('flower_pick', 'reply', 'S');
        g.ev('flower');
        g.sfx('pickup');
        return true;
      }
      if (s.carrying) dropAt(g, s.carrying, s.x, s.y + 6);
      o.heldBy = 'S';
      s.carrying = o.id;
      if (m.mikkel.held === o.id) m.mikkel.held = null;
      rebuildMask(m);
      const pick = g.pickLine(o.id);
      g.say(pick || g.pool(o.id, 'S'), 'reply', 'S');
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
    if (step.kind === 'talk' || step.kind === 'use') {
      s.busy = { kind: step.kind, job: out.job.id, until: g.t + (step.dur || 1), key: 'step:' + out.job.id + ':' + g.t.toFixed(2),
        step, still: true };
      for (const id of step.say || []) g.say(id, id === step.say[0] ? 'reply' : 'needed', g.lineWho(id));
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
    if (target.type === 'zone') {
      placeThing(g, thing, target);
      g.say('w_down', 'reply', 'S');
      return true;
    }
    g.say('w_notthere', 'reply', 'S');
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
  g.ev('look', refName(m, target));
  return false;
}

/** Her talk/use step runs for its duration, then completes. */
export function updateStefy(g) {
  const s = g.m.stefy;
  if (s.busy && g.t >= s.busy.until) {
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
