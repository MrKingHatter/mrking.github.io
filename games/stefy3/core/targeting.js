/** targeting.js - the one outlined target: things, places, zones, people and Mikkel; facing-weighted, sticky (gate 2 §1) */
import { REACH, ZONE_EDGE, boxOf, distToBox, sameRef, onActor } from './model.js';

const CONE_COS = Math.cos((35 * Math.PI) / 180);
const NEAR_CONE_COS = Math.cos((60 * Math.PI) / 180);
// beside her, a little behind the shoulder: Mikkel standing still there is in talk reach (Round 16)
const BESIDE_COS = Math.cos((105 * Math.PI) / 180);
const OFF_CONE = 2.2;
const STICKY_PX = 4;
const STICKY_S = 0.15;
const WANTED_BONUS = 12;
// a thing whose side she cannot walk up to (the lights pole on the reception's footing, from the west): the blocked
// stretch next to its box counts only past BLOCKED_FREE_PX, so it is in reach from the nearest place she can stand
const BLOCKED_FREE_PX = 8;
const BLOCKED_GIVE_PX = 12;

/** Her distance to a box, less the ground next to it she cannot stand on (past the first 8 px, at most 12 px). */
function reachDist(m, s, b, d) {
  if (d <= REACH || d > REACH + BLOCKED_GIVE_PX || !m.mask) return d;
  const px = Math.max(b.x, Math.min(s.x, b.x + b.w));
  const py = Math.max(b.y, Math.min(s.y, b.y + b.h));
  const n = Math.ceil(d / 2);
  let run = 0;
  for (let i = 1; i < n; i++) {
    if (m.mask.fits(px + ((s.x - px) * i) / n, py + ((s.y - py) * i) / n)) break;
    run = (d * i) / n;
  }
  return d - Math.max(0, Math.min(BLOCKED_GIVE_PX, run - BLOCKED_FREE_PX));
}

/** Every candidate in reach with its score (lower is better). `limit(ref)` can veto (the torch circle); `wanted`: a Set of ids (any facing) or a Map id > wins at any facing. */
export function candidates(m, limit = null, wanted = null) {
  const s = m.stefy;
  const out = [];
  const fl = Math.hypot(s.fx, s.fy) || 1;
  const consider = (ref, b, faced = false) => {
    if (!b) return;
    const cx = b.x + b.w / 2 - s.x;
    const cy = b.y + b.h / 2 - s.y;
    const cl = Math.hypot(cx, cy) || 1;
    const cos = faced ? 1 : (cx * s.fx + cy * s.fy) / (cl * fl);
    // the give over blocked ground only for a thing she faces (Round 16: the bell lit up two tiles behind her), or the
    // place her carried thing goes (P3-full L4: the jar on the counter took the rent only with her pressed to it)
    const raw = distToBox(s.x, s.y, b);
    const d = ref.type === 'obj' && (cos >= CONE_COS || (wanted instanceof Map && wanted.get(ref.id) === true)) ? reachDist(m, s, b, raw) : raw;
    if (d > REACH) return;
    if (limit && !limit(ref, b)) return;
    const score = d * (cos >= CONE_COS || d < 2 ? 1 : OFF_CONE) + (cos >= CONE_COS ? 0 : 3) - (wanted?.has(ref.id) && (!(wanted instanceof Map) || wanted.get(ref.id) || cos >= NEAR_CONE_COS) ? WANTED_BONUS : 0);
    out.push({ ref, score, d, cos });
  };
  for (const o of m.objects.values()) {
    if (!o.visible || o.heldBy || o.id === s.carrying) continue;
    consider({ type: 'obj', id: o.id }, boxOf(m, { type: 'obj', id: o.id }));
  }
  // a guest she stands on is hers whichever way she faces (blind D9-full-02: right under the cyclist, Space went to Mikkel)
  for (const p of m.people.values()) if (p.visible) consider({ type: 'person', id: p.id }, boxOf(m, { type: 'person', id: p.id }), onActor(p, s.x, s.y));
  // Mikkel is a target when she faces him (plan 2.3), so his walking past her never steals the outline; roughly facing
  // him (within 60 degrees) is enough when he is nearer than every other candidate in that cone (guests, places,
  // things), so Space finds him beside a guest and never takes the outline from what she faces
  if (m.mikkel.present && !m.mikkel.lifted) {
    const kb = boxOf(m, { type: 'mikkel', id: 'M' });
    const kx = kb.x + kb.w / 2 - s.x;
    const ky = kb.y + kb.h / 2 - s.y;
    const cos = (kx * s.fx + ky * s.fy) / ((Math.hypot(kx, ky) || 1) * fl);
    const dk = distToBox(s.x, s.y, kb);
    // standing still beside her (Round 16: he settles there to be talked to), out to just behind her shoulder: his when
    // nothing she faces (within 60 degrees) is in reach, so he never takes the outline from what she faces
    const k = m.mikkel;
    const still = !k.following && !k.order && !k.script && !k.path?.length;
    // beside is judged by his feet (his box's middle is a head higher, so beside her facing down read as behind)
    const cosFeet = ((k.x - s.x) * s.fx + (k.y - s.y) * s.fy) / ((Math.hypot(k.x - s.x, k.y - s.y) || 1) * fl);
    // standing in front of a thing she faces (both in the cone, his box over its box), the thing keeps Space (blind
    // D9-full-06: Space on the stove talked to him)
    const overThing = out.some(c => c.ref.type === 'obj' && c.cos >= CONE_COS && (() => {
      const b = boxOf(m, c.ref);
      return b.x < kb.x + kb.w && kb.x < b.x + b.w && b.y < kb.y + kb.h && kb.y < b.y + b.h;
    })());
    // the open step wants him (the rent at his spot, a thing to hand him, a plate for him): in reach he wins over the
    // things and guests round him, whatever way she faces (P3-full H4: the bins, the moonflower, his own pot won Space)
    const wantedM = wanted?.has('M') || wanted?.has('mikkel');
    if (wantedM && dk <= REACH && (!limit || limit({ type: 'mikkel', id: 'M' }, kb))) {
      out.push({ ref: { type: 'mikkel', id: 'M' }, score: dk - 2 * WANTED_BONUS, d: dk, cos });
    } else if (cos >= CONE_COS) {
      if (!overThing) consider({ type: 'mikkel', id: 'M' }, kb);
    } else if (cos >= NEAR_CONE_COS && dk <= REACH && (!limit || limit({ type: 'mikkel', id: 'M' }, kb)) && out.every(c => c.cos < NEAR_CONE_COS || c.d > dk)) {
      out.push({ ref: { type: 'mikkel', id: 'M' }, score: dk, d: dk, cos });
    } else if (still && Math.max(cos, cosFeet) >= BESIDE_COS && dk <= REACH && (!limit || limit({ type: 'mikkel', id: 'M' }, kb)) && out.every(c => c.cos < NEAR_CONE_COS)) {
      out.push({ ref: { type: 'mikkel', id: 'M' }, score: dk + 3, d: dk, cos });
    }
  }
  // the place her carried thing goes to, in reach, keeps Space over a guest beside it (blind D9-full-09: Space talked to Liiv, not Charmie)
  if (wanted instanceof Map && out.some(c => wanted.get(c.ref.id) === true)) {
    for (const c of out) if (c.ref.type === 'person' && !wanted.has(c.ref.id)) c.score += WANTED_BONUS;
  }
  out.sort((a, b) => a.score - b.score);
  if (!out.length) {
    for (const z of m.zones.values()) {
      if (z.hidden) continue;
      const d = distToBox(s.x, s.y, z);
      const inside = d === 0;
      if (inside || d <= ZONE_EDGE) {
        if (limit && !limit({ type: 'zone', id: z.id }, z)) continue;
        out.push({ ref: { type: 'zone', id: z.id }, score: 50 + d - (z.kind === 'pitch' ? 1 : 0), d });
      }
    }
    out.sort((a, b) => a.score - b.score);
  }
  return out;
}

export class Targeting {
  constructor() {
    this.target = null;
    this._challenger = null;
    this._challengeT = 0;
    this.switches = 0;
  }

  update(m, dt, limit = null, wanted = null) {
    const list = candidates(m, limit, wanted);
    const best = list[0] || null;
    const cur = this.target ? list.find(c => sameRef(c.ref, this.target)) : null;
    if (!best) {
      this._set(null);
      return null;
    }
    if (!cur) {
      this._set(best.ref);
      return this.target;
    }
    if (sameRef(best.ref, cur.ref) || best.score > cur.score - STICKY_PX) {
      this._challenger = null;
      this._challengeT = 0;
      return this.target;
    }
    if (!sameRef(this._challenger, best.ref)) {
      this._challenger = best.ref;
      this._challengeT = 0;
    }
    this._challengeT += dt;
    if (this._challengeT >= STICKY_S) this._set(best.ref);
    return this.target;
  }

  _set(ref) {
    if (!sameRef(ref, this.target) && (ref || this.target)) this.switches++;
    this.target = ref;
    this._challenger = null;
    this._challengeT = 0;
  }
}
