/** rent.js - staff pays rent, one flower a day: the gate before the dusk (Mikkel waits at the day's spot, the jar takes it) */
import { standPoint, rebuildMask, boxOf, distToBox, REACH, parkSpot } from './model.js';
import { walkMikkel } from './walk.js';
import { rentIndex } from '../gfx/art/places/rent.js';
import { unplacedHere } from './plots.js';

const T = 16;
// the held flower in the world: an object the carry code draws held up over her head
export const RENT_THING = 'rentFlower';
const JAR = 'jar';
// he is at the spot within this many px (or where his walk to it ended)
const SPOT_PX = 10;
const STUCK_S = 3;
// pinned: his walk reports 'moving' but he gains less than this in STUCK_S (P3-full-18: a seated festa guest on his route
// and parkClear pushed him back each frame, so the last rent could never be paid)
const PIN_PX = 4;
// a job opened this recently and still open holds the rent ask back: its beat plays, she may take it on first
const RENT_WAIT_S = 20;
// his rent ask waits for him on screen at most this long (class 1's off-screen wait), then he walks anyway
const ASK_WAIT_S = 45;

/**
 * The day's rent (`day.rent`: { flower, name, spot, spotName, ask, give: [], jar, builds }). Phases: 'later' until the day's
 * last job is done and the dusk would come; 'due' while Mikkel walks to `spot` and waits there (saved: a reload puts him
 * back); 'held' once Space on him gave her the flower; 'paid' from the frame the jar's count goes up (`paid`).
 */
export class Rent {
  constructor(g, def) {
    this.g = g;
    this.def = def;
    this.phase = 'later';
    this.paid = false;
    this.paidAt = null;
  }

  /** The jar's count on screen: the flowers of the days before, and today's once it went in. */
  jarCount() {
    return (this.g.prev?.jar || 0) + (this.paid ? 1 : 0);
  }

  /**
   * The dusk may come: the rent is paid. The first ask makes it due (his walk to the spot, his line), once the beat before it
   * has played: no story line up or waiting, and no job opened within RENT_WAIT_S still open (P3-full-07: the rent ask cut
   * Ricky's verdict and his pitch request, and paying ended the day with his pitch job just opened).
   */
  letDusk() {
    if (this.paid) return true;
    if (this.phase === 'later' && !this._waits()) this._due();
    return false;
  }

  _waits() {
    const g = this.g;
    if (g.bub?.talking) return true;
    // a guest the day brought still waits for a plot: the rent ask comes once they are placed (playtest 4, 3.7, 3.6)
    if (unplacedHere(g).length) return true;
    const log = g.jobs?.log || [];
    return g.jobs?.openJobs().some(j => {
      const at = log.findLast(e => e.ev === 'open' && e.job === j.id)?.t;
      return at !== undefined && g.t - at < RENT_WAIT_S;
    });
  }

  _due() {
    const g = this.g;
    this.phase = 'due';
    this.dueAt = g.t;
    const k = g.m.mikkel;
    k.order = null;
    k.pending = null;
    k.held = null;
    if (this.def.ask) g.say(this.def.ask, 'needed', g.lineWho(this.def.ask));
    g.onRentLine?.();
    g.ev('rent', 'due');
    g.save('rent');
  }

  /**
   * Where he waits: beside the spot object's stand point, park-free (P3-full H4: on the pot's own stand point he stood in
   * front of it and took Space from it), or a tile pair. Cached per walk mask.
   */
  spotPoint() {
    const sp = this.def.spot;
    if (Array.isArray(sp)) return { x: sp[0] * T, y: sp[1] * T };
    const m = this.g.m;
    if (this._spot && this._spotV === m.maskVersion) return this._spot;
    const at = standPoint(m, { type: 'obj', id: sp }, false);
    if (!at) return { x: m.stefy.x, y: m.stefy.y };
    this._spot = parkSpot(m, at);
    this._spotV = m.maskVersion;
    return this._spot;
  }

  /**
   * He is at the spot: he got there (within SPOT_PX, or his walk to it ended there, or stopped short for STUCK_S: a spot he
   * cannot reach never strands the day), and stays there while the rent is due (latched: her walking up to him nudges him
   * a step, it is still the spot).
   */
  atSpot() {
    if (this._there) return true;
    const k = this.g.m.mikkel;
    const p = this.spotPoint();
    return Math.hypot(k.x - p.x, k.y - p.y) <= SPOT_PX;
  }

  /** While the rent is due he walks to the spot and stays there; no order moves him (orders.js asks this first). */
  drivesMikkel(dt) {
    if (this.phase !== 'due') return false;
    const k = this.g.m.mikkel;
    if (!k.present) return false;
    if (!this._there) {
      // he sets off once his ask was on screen (playtest 4, 3.6: "Rent" and a run to the basil, unprompted); an ask that
      // never shows (he waited out of view) lets him go after ASK_WAIT_S
      if (!this._asked()) return true;
      const r = walkMikkel(this.g, this.spotPoint(), dt);
      this._stillT = r === 'moving' ? 0 : (this._stillT || 0) + dt;
      this._unpin(k, dt);
      if (r === 'arrived' || this._stillT > STUCK_S || this.atSpot()) {
        this._there = true;
        k.path = null;
      }
      return true;
    }
    const s = this.g.m.stefy;
    const dx = s.x - k.x;
    const dy = s.y - k.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      k.fx = Math.sign(dx);
      k.fy = 0;
    } else {
      k.fx = 0;
      k.fy = Math.sign(dy) || 1;
    }
    return true;
  }

  /** His rent ask has shown (or had its time to): he may walk to the spot. */
  _asked() {
    const g = this.g;
    if (!this.def.ask || this.dueAt === undefined || g.t - this.dueAt > ASK_WAIT_S) return true;
    return (g.bub?.records || []).some(r => r.id === this.def.ask);
  }

  /** Walking but pinned in place for STUCK_S: he steps on to his next waypoint and plans again from there. */
  _unpin(k, dt) {
    if (!this._from || Math.hypot(k.x - this._from.x, k.y - this._from.y) > PIN_PX) {
      this._from = { x: k.x, y: k.y };
      this._pinT = 0;
      return;
    }
    this._pinT += dt;
    if (this._pinT < STUCK_S || !k.path?.length) return;
    const wp = k.path[0];
    k.x = wp.x;
    k.y = wp.y;
    k.path = null;
    this._from = null;
  }

  /** E while he waits for the rent: he stays at the spot and says so. */
  onE() {
    if (this.phase !== 'due') return false;
    const seen = this.g.bub.seen?.({ speaker: 'M' }) ?? true;
    if (seen || this.def.wait) this.g.say(this.def.wait || 'rent_wait', 'reply', 'M');
    else this.g.say('rent_wait_s', 'reply', 'S');
    return true;
  }

  /** Space: on him at the spot takes the flower; with it, on the jar it goes in; anything else waits for the jar. */
  onSpace(target) {
    const g = this.g;
    const s = g.m.stefy;
    if (this.phase === 'due' && target?.type === 'mikkel' && this.atSpot()) {
      if (s.carrying) {
        g.say('rent_hands', 'reply', 'S');
        return true;
      }
      this._take();
      return true;
    }
    if (this.phase !== 'held') return false;
    if (target?.type === 'obj' && target.id === JAR) {
      this._pay();
      return true;
    }
    g.say('rent_hold', 'reply', 'S');
    return true;
  }

  _take() {
    const g = this.g;
    const m = g.m;
    const o = m.objects.get(RENT_THING);
    if (o) {
      o.name = 'the ' + (this.def.name || this.def.flower);
      o.flower = rentIndex(this.def.flower);
      o.heldBy = 'S';
      m.stefy.carrying = RENT_THING;
    }
    this.phase = 'held';
    for (const b of this.def.builds || []) m.built.add(b);
    for (const id of this.def.give || []) g.say(id, 'needed', g.lineWho(id), null, 'rent');
    g.sfx('pickup');
    g.onRentLine?.();
    g.ev('rent', 'held');
    rebuildMask(m);
    g.save('rent');
  }

  _pay() {
    const g = this.g;
    const m = g.m;
    const o = m.objects.get(RENT_THING);
    if (o) {
      o.heldBy = null;
      o.visible = false;
    }
    if (m.stefy.carrying === RENT_THING) m.stefy.carrying = null;
    this.phase = 'paid';
    this.paid = true;
    this.paidAt = g.t;
    if (this.def.jar) g.say(this.def.jar, 'needed', g.lineWho(this.def.jar));
    g.sfx('place');
    g.onRentLine?.();
    g.ev('rent', 'paid');
    g.save('rent');
  }

  /** The jar is within her reach (the notebook and bots read it). */
  nearJar() {
    const b = boxOf(this.g.m, { type: 'obj', id: JAR });
    return !!b && distToBox(this.g.m.stefy.x, this.g.m.stefy.y, b) <= REACH;
  }

  save() {
    return { phase: this.phase, paid: this.paid };
  }

  /** A save puts the rent back: him at the spot when it is due, the flower in her hand when she held it. */
  load(d) {
    if (!d) return;
    this.phase = d.phase || 'later';
    this.paid = !!d.paid;
    const g = this.g;
    const m = g.m;
    const k = m.mikkel;
    if (this.phase === 'due' && k.present) {
      const p = this.spotPoint();
      this._there = true;
      k.script = null;
      k.path = null;
      k.order = null;
      k.x = p.x;
      k.y = p.y;
    }
    if (this.phase === 'held') {
      const o = m.objects.get(RENT_THING);
      if (o) {
        o.name = 'the ' + (this.def.name || this.def.flower);
        o.flower = rentIndex(this.def.flower);
        o.heldBy = 'S';
        m.stefy.carrying = RENT_THING;
      }
    }
  }

  /** The notebook's rent line for the phase (core/notebook.js). */
  note() {
    const d = this.def;
    if (this.phase === 'later') return 'Rent: one flower, due tonight.';
    if (this.phase === 'due') return `Rent: Mikkel is at ${d.spotName || 'his spot'}. Space on him.`;
    if (this.phase === 'held') return `Rent: put the ${d.name || d.flower} in the jar at reception (Space).`;
    return `Rent: paid. ${this.jarCount()} of 7 in the jar.`;
  }
}
