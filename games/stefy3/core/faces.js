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
    // the arrow points the true way to the job's next step: its thing where it lies, else its place; the guest only when
    // the step is with them (blind d3-3: Ricky's face sent the arrow to him while the plates waited at the stove)
    const who = j.guest && (st.place === j.guest || st.kind === 'talk' || st.kind === 'checkin') ? g.m.people.get(j.guest) : null;
    const ref = who && who.visible ? { type: 'person', id: j.guest } :
      st.thing && !g.m.objects.get(st.thing)?.heldBy ? { type: 'obj', id: st.thing } : refOfPlace(st.place, g.m);
    const b = boxOf(g.m, ref);
    if (!b) continue;
    const x = b.x + b.w / 2;
    const y = b.y + b.h / 2;
    const off = x < cam.x || x > cam.x + cam.w || y < cam.y || y > cam.y + cam.h;
    // from her (the camera's middle drifts in its dead zone, so the same job flipped its arrow as she walked)
    const s = g.m.stefy;
    const ang = Math.atan2(y - (s.y - 10), x - s.x);
    const clue = g.day.day <= 2 || g.jobs.clueBack.has(j.id);
    // who does it (the job board's column): the job's owner, else its clue (tall or heavy: his)
    const owner = j.owner || (j.clue === 'up' || j.clue === 'weight' ? 'M' : 'S');
    out.push({ job: j.id, owner, face: j.guest || null, need: j.need, clue: clue ? j.clue : null, off, ang, wx: x, wy: y,
      blocked: g.jobs.isBlocked(j), steps: j.steps.map(s => s.done) });
    if (out.length >= MAX_FACES) break;
  }
  return out;
}
