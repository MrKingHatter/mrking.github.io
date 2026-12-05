/** faces.js - the job board's model: each open job with its owner (who does it) and need icon; an arrow when off-screen */
import { boxOf } from './model.js';
import { refOfPlace } from './jobs.js';

export const MAX_FACES = 4;

/** The UI model of the faces row (the renderer and the screen-only bot both read this). */
export function facesModel(g, cam) {
  const out = [];
  for (const j of g.jobs.openJobs()) {
    const st = g.jobs.nextStep(j);
    if (!st) continue;
    const who = j.guest ? g.m.people.get(j.guest) : null;
    const ref = who && who.visible ? { type: 'person', id: j.guest } :
      st.thing && !g.m.objects.get(st.thing)?.heldBy ? { type: 'obj', id: st.thing } : refOfPlace(st.place, g.m);
    const b = boxOf(g.m, ref);
    if (!b) continue;
    const x = b.x + b.w / 2;
    const y = b.y + b.h / 2;
    const off = x < cam.x || x > cam.x + cam.w || y < cam.y || y > cam.y + cam.h;
    const ang = Math.atan2(y - (cam.y + cam.h / 2), x - (cam.x + cam.w / 2));
    const clue = g.day.day <= 2 || g.jobs.clueBack.has(j.id);
    // who does it (the job board's column): the job's owner, else its clue (tall or heavy: his)
    const owner = j.owner || (j.clue === 'up' || j.clue === 'weight' ? 'M' : 'S');
    out.push({ job: j.id, owner, face: j.guest || null, need: j.need, clue: clue ? j.clue : null, off, ang, wx: x, wy: y,
      blocked: g.jobs.isBlocked(j), steps: j.steps.map(s => s.done) });
    if (out.length >= MAX_FACES) break;
  }
  return out;
}
