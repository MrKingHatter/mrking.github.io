/** faces.js - the job board's model: each open job with its owner and need icon; `off`/`ang` (no arrow drawn) for the bots */
import { boxOf, firstLeg } from './model.js';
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
    const off = x < cam.x || x > cam.x + cam.w || y < cam.y || y > cam.y + cam.h || g.features.some(f => f.unlit?.(g, x, y));
    // from her, the first leg of her walk there: the hint banner's word is the same answer (blind D8: the straight bearing
    // pointed up at the bins while the banner said down-right; D9-full-15: the arrow read 96 px on, the word the first leg)
    const v = firstLeg(g, ref);
    const ang = Math.atan2(v.dy, v.dx);
    const clue = g.day.day <= 2 || g.jobs.clueBack.has(j.id);
    // who does it (the job board's column): the job's owner, else its clue (tall or heavy: his)
    const owner = j.owner || (j.clue === 'up' || j.clue === 'weight' ? 'M' : 'S');
    out.push({ job: j.id, owner, face: j.guest || null, need: j.need, clue: clue ? j.clue : null, off, ang, wx: x, wy: y,
      blocked: g.jobs.isBlocked(j), steps: j.steps.map(s => s.done) });
    if (out.length >= MAX_FACES) break;
  }
  return out;
}
