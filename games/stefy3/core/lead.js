/** lead.js - she leads a placed guest by the hand to another pitch (playtest 4, 1.9 / 2.5): no menu, a walk in the world */
// Space on a placed guest while their own line is up: "come with me", they trail her; Space on a free pitch settles them
// there (their tent, camper and Pingu go with them: the days' syncs read g.checkins); Q: they walk back. A follower
// (Ollie, the Dutch man, Brambuska, Charmie) leads the one they came with.
import { nearestWalkable } from './nav.js';
import { toPitch } from './checkin.js';

// Space on them again within this long after their own chat line closed starts the lead (Space with a line up goes on
// with the line: game.js)
const LEAD_WINDOW_S = 6;
// how far behind her the led guest walks
const TRAIL_PX = 24;
// who never goes: the cat lives in his basket
const STAYS = new Set(['tom', 'yguest']);

const rootOf = (g, id) => {
  let p = g.m.people.get(id);
  for (let n = 0; p?.follows && n < 4; n++) p = g.m.people.get(p.follows);
  return p?.id || id;
};
// walking somewhere (to their pitch, the festa), not a step aside after talking to her
const walking = (p) => !!p.next || (!!p.goal && Math.hypot(p.goal.x - p.x, p.goal.y - p.y) > 40);
const placedAt = (g, id) => ({ ...(g.prev?.checkins || {}), ...(g.checkins || {}) })[id] || null;

/** The pitch is free for `guest`: nobody else placed there (their own counts as free); the rocks only for the fisherman. */
function freeFor(g, guest, zoneId) {
  const z = g.m.zones.get(zoneId);
  // the cove pitch is Emma's all week (her tent from day 1, never a check-in)
  if (!z || zoneId === 'covePitch' || !(z.kind === 'pitch' || (zoneId === 'fisherRocks' && guest === 'fisherman'))) return false;
  const all = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
  return !Object.entries(all).some(([who, at]) => at === zoneId && who !== guest);
}

export function leadFeature() {
  return {
    id: 'lead',

    _quiet(g) {
      const s = g.m.stefy;
      // at the festa they sit at the table (day 7)
      return !g.modal && !g.dusk?.phase && !s.busy && !s.pose && !s.carrying && !s.sit && !g.features.find(f => f.id === 'festa')?.started;
    },

    /** Their own chat line (Space on them) closed a moment ago, and no line is up. */
    _justTalked(g, who, lead) {
      const b = g.bub;
      const last = b.lastShown;
      const l = last?.line;
      return !b.current && !!l && l.kind === 'guest' && (l.who === who || l.who === lead) && b.t - (last.rec?.end ?? b.t) < LEAD_WINDOW_S;
    },

    onSpace(g, t) {
      if (!t || !this._quiet(g)) return false;
      const L = g.leading;
      if (L) {
        if (t.type === 'zone' && freeFor(g, L.guest, t.id)) {
          this._settle(g, L.guest, t.id);
          return true;
        }
        if (t.type === 'zone' && g.m.zones.get(t.id)?.kind === 'pitch') {
          g.say('lead_taken', 'reply', 'S');
          return true;
        }
        return false;
      }
      if (t.type !== 'person') return false;
      const id = rootOf(g, t.id);
      const p = g.m.people.get(id);
      if (!p?.visible || STAYS.has(id) || !placedAt(g, id) || walking(p)) return false;
      // Liiv stays put once the pegging of her tent began in the storm (day 4); from day 5 she moves like anyone
      if (id === 'liiv' && g.day.day === 4 && g.features.find(f => f.id === 'day4')?.pegs > 0) return false;
      if (!this._justTalked(g, t.id, id)) return false;
      g.leading = { guest: id, from: placedAt(g, id) };
      g.say(g.lines.get('lead_' + id) ? 'lead_' + id : 'lead_go', 'reply', g.lines.get('lead_' + id) ? id : 'S');
      g.ev('lead', id);
      return true;
    },

    onQ(g) {
      const L = g.leading;
      if (!L) return false;
      g.leading = null;
      toPitch(g, L.guest);
      g.say('lead_back', 'reply', 'S');
      g.ev('lead', 'back');
      return true;
    },

    _settle(g, guest, zoneId) {
      // day 7 keeps no checkins of its own: the week's, from the day before (a lead there threw)
      g.checkins ||= { ...(g.prev?.checkins || {}) };
      g.checkins[guest] = zoneId;
      g.guests?.place(guest, zoneId);
      for (const f of g.features) f._sync?.(g);
      g.leading = null;
      toPitch(g, guest);
      g.sfx('place');
      g.say('lead_here', 'reply', 'S');
      g.ev('move', guest + '>' + zoneId);
      g.save?.('lead');
    },

    keybar(g, t) {
      const L = g.leading;
      if (L) {
        if (t?.type === 'zone' && freeFor(g, L.guest, t.id)) return [{ key: 'Space', text: 'here', short: 'here' }];
        return [{ key: 'Q', text: 'never mind', short: 'back' }];
      }
      if (t?.type !== 'person' || !this._quiet(g)) return null;
      const id = rootOf(g, t.id);
      const p = g.m.people.get(id);
      if (!p || STAYS.has(id) || !placedAt(g, id) || walking(p) || !this._justTalked(g, t.id, id)) return null;
      return [{ key: 'Space', text: 'move their pitch', short: 'move' }];
    },

    update(g) {
      const L = g.leading;
      if (!L) return;
      const p = g.m.people.get(L.guest);
      // the day turned (dusk, a modal she opened): they stay where they were placed
      if (!p?.visible || g.dusk?.phase) {
        g.leading = null;
        if (p) toPitch(g, L.guest);
        return;
      }
      const s = g.m.stefy;
      const fl = Math.hypot(s.fx, s.fy) || 1;
      const bx = s.x - (s.fx / fl) * TRAIL_PX;
      const by = s.y - (s.fy / fl) * TRAIL_PX;
      if (Math.hypot(bx - p.x, by - p.y) > 6) {
        const at = g.m.mask.fits(bx, by) ? { x: bx, y: by } : nearestWalkable(g.m.mask, bx, by, 16);
        if (at && (!p.goal || Math.hypot(p.goal.x - at.x, p.goal.y - at.y) > 4)) p.goal = { x: at.x, y: at.y };
      }
    },
  };
}
