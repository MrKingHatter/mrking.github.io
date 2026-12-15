/** lead.js - she leads a placed guest by the hand to another pitch (playtest 4, 1.9 / 2.5): no menu, a walk in the world */
// Space on a placed guest while their own line is up: "come with me", they trail her; Space on a free pitch settles them
// there (their tent, camper and Pingu go with them: the days' syncs read g.checkins); Q: they walk back. A follower
// (Ollie, the Dutch man, Brambuska, Charmie) leads the one they came with.
import { nearestWalkable } from './nav.js';
import { toPitch } from './checkin.js';
import { visitorTent } from './pitches.js';
import { GUESTS, SPARE_PITCHES } from '../data/guests.js';
import { drawIcon, iconArt } from '../gfx/greybox.js';
import { drawText, textWidth } from './font.js';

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
  return canTake(g, guest, zoneId) && !whoIsAt(g, guest, zoneId);
}

/** `guest` may stand on that pitch at all (a tent pitch; the rocks only for the fisherman; never Emma's cove pitch, nor a festa visitor's tent). */
function canTake(g, guest, zoneId) {
  const z = g.m.zones.get(zoneId);
  if (g.day?.visitorTents && !whoIsAt(g, guest, zoneId) && visitorTent(g, zoneId) >= 0 && placedAt(g, guest) !== zoneId) return false;
  // the cove pitch is Emma's all week (her tent from day 1, never a check-in)
  return !!z && zoneId !== 'covePitch' && (z.kind === 'pitch' || (zoneId === 'fisherRocks' && guest === 'fisherman'));
}

/** The other guest placed on that pitch, or null. */
function whoIsAt(g, guest, zoneId) {
  const all = { ...(g.prev?.checkins || {}), ...(g.checkins || {}) };
  return Object.keys(all).find(who => all[who] === zoneId && who !== guest) || null;
}

/** A pitch's look, as the check-in cards show it: today's card for it, else the week's spare card. */
function cardOf(g, zoneId) {
  return (g.day.pitches || []).find(p => p.id === zoneId) || SPARE_PITCHES.find(p => p.id === zoneId) || null;
}

/** A talk never turns into a lead by accident (playtest 5, 7.2): only a guest whose pitch does not fit them, and no day's own ask (an invite) waiting on them. */
function mayLead(g, id) {
  if (g.guests?.hearts?.has(id)) return false;
  return !g.features.some(f => f.leadBlocked?.(g, id));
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
        // a pitch with a guest on it: the two swap (playtest 5, 5.2), when the other may stand where the led one was
        const other = t.type === 'zone' && canTake(g, L.guest, t.id) ? whoIsAt(g, L.guest, t.id) : null;
        if (other && L.from && canTake(g, other, L.from) && !STAYS.has(other) && mayLead(g, other)) {
          this._swap(g, L.guest, t.id, other, L.from);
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
      if (!p?.visible || STAYS.has(id) || !placedAt(g, id) || walking(p) || !mayLead(g, id)) return false;
      // Liiv stays put once the pegging of her tent began in the storm (day 4); from day 5 she moves like anyone
      if (id === 'liiv' && g.day.day === 4 && g.features.find(f => f.id === 'day4')?.pegs > 0) return false;
      if (!this._justTalked(g, t.id, id)) return false;
      g.leading = { guest: id, from: placedAt(g, id) };
      // the lead says what it is (playtest 5, 5.3): her ask, then their own word, one exchange
      const conv = 'lead:' + g.t.toFixed(2);
      g.say('lead_go', 'reply', 'S', null, conv);
      if (g.lines.get('lead_' + id)) g.say('lead_' + id, 'reply', id, null, conv);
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

    /** The led guest takes `zoneId`; the one who was there walks to the led one's old pitch (playtest 5, 5.2). */
    _swap(g, guest, zoneId, other, from) {
      g.checkins ||= { ...(g.prev?.checkins || {}) };
      g.checkins[other] = from;
      g.guests?.place(other, from);
      toPitch(g, other);
      this._settle(g, guest, zoneId, 'lead_swap');
    },

    _settle(g, guest, zoneId, say = 'lead_here') {
      // day 7 keeps no checkins of its own: the week's, from the day before (a lead there threw)
      g.checkins ||= { ...(g.prev?.checkins || {}) };
      g.checkins[guest] = zoneId;
      g.guests?.place(guest, zoneId);
      for (const f of g.features) f._sync?.(g);
      g.leading = null;
      toPitch(g, guest);
      g.sfx('place');
      g.say(say, 'reply', 'S');
      g.ev('move', guest + '>' + zoneId);
      g.save?.('lead');
    },

    keybar(g, t) {
      const L = g.leading;
      if (L) {
        if (t?.type === 'zone' && freeFor(g, L.guest, t.id)) return [{ key: 'Space', text: 'here', short: 'here' }];
        const other = t?.type === 'zone' && canTake(g, L.guest, t.id) ? whoIsAt(g, L.guest, t.id) : null;
        if (other && L.from && canTake(g, other, L.from) && !STAYS.has(other) && mayLead(g, other)) return [{ key: 'Space', text: 'here (they swap)', short: 'swap' }];
        return [{ key: 'Q', text: 'never mind', short: 'back' }];
      }
      if (t?.type !== 'person' || !this._quiet(g)) return null;
      const id = rootOf(g, t.id);
      const p = g.m.people.get(id);
      if (!p || STAYS.has(id) || !placedAt(g, id) || walking(p) || !mayLead(g, id) || !this._justTalked(g, t.id, id)) return null;
      return [{ key: 'Space', text: 'move their pitch', short: 'move' }];
    },

    /** While she leads a guest, each pitch on screen shows its card's picture, and a heart on the one that fits them (playtest 5, 5.3). */
    renderWorld(ctx, g, tx, ty) {
      const L = g.leading;
      if (!L) return;
      const c = g.cam;
      const fits = GUESTS[L.guest]?.spot;
      for (const z of g.m.zones.values()) {
        if (!canTake(g, L.guest, z.id) || z.id === L.from) continue;
        if (c && (z.x + z.w < c.x || z.x > c.x + c.w || z.y + z.h < c.y || z.y > c.y + c.h)) continue;
        const card = cardOf(g, z.id);
        const ic = card && iconArt(card.pic);
        const word = card?.word && card.word !== 'free' ? card.word : '';
        const w = Math.max(ic ? ic.w : 0, word ? textWidth(word) : 0) + 4;
        const x = Math.round(tx(z.x + z.w / 2) - w / 2);
        const y = Math.round(ty(z.y) - (ic ? ic.h : 0) - (word ? 8 : 0) - 4);
        ctx.fillStyle = '#2a2228';
        ctx.fillRect(x, y, w, (ic ? ic.h + 2 : 0) + (word ? 8 : 0) + 2);
        if (ic) drawIcon(ctx, card.pic, x + w / 2 - ic.w / 2, y + 1);
        if (word) drawText(ctx, word, x + w / 2 - textWidth(word) / 2, y + (ic ? ic.h + 2 : 1), '#fff4d6');
        if (z.id === fits) {
          // a small heart at the card's corner: their own wish
          ctx.fillStyle = '#e04a5a';
          ctx.fillRect(x + w - 1, y - 2, 2, 2);
          ctx.fillRect(x + w + 2, y - 2, 2, 2);
          ctx.fillRect(x + w - 1, y, 5, 2);
          ctx.fillRect(x + w, y + 2, 3, 1);
          ctx.fillRect(x + w + 1, y + 3, 1, 1);
        }
      }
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
