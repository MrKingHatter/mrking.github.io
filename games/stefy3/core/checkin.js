/** checkin.js - the check-in picture map (any free pitch works, the fitting one lights the guest's heart), the guests walking to their pitches, the week's guests */
import { drawBox, COLORS, label, drawIcon, iconArt, uiBox, inkOf } from '../gfx/greybox.js';
import { drawText, textWidth } from './font.js';
import { getArt } from '../gfx/art.js';
import { nearestWalkable, findPath, offLane } from './nav.js';
import { parkSpot } from './model.js';
import { GUESTS } from '../data/guests.js';
import { pitchCards, toPlace } from './plots.js';

const YARD_PITCHES = [
  { id: 'p1', pic: 'tree', word: 'ombra' },
  { id: 'p2', pic: 'sea', word: 'mare' },
  { id: 'p3', pic: 'sun', word: 'sole' },
  { id: 'p4', pic: 'tap', word: 'acqua' },
];
const YARD_COLOURS = { tree: '#3f7a4a', sea: '#4a90c8', sun: '#f0c040', tap: '#9ab0c0' };
const OPEN_GUARD_FRAMES = 18;
const T = 16;
// a follower (Ollie, the Dutch husband) keeps this far behind and beside the guest they came with
const FOLLOW_DX = -20;
const FOLLOW_DY = 2;
const FOLLOW_SLACK = 18;
// walking, they keep this far behind the guest (outside the 16 x 20 body ellipse every way)
const FOLLOW_TRAIL = 26;
// a guest walking to a goal this near their desk spot is walking in to check in (clearOf moves a taken goal up to 32 px)
const DESK_NEAR_PX = 40;
// a heart's pop over a guest placed where they fit lasts this long
export const HEART_S = 1.6;
export const CHECKIN_KEYS = [{ key: 'Arrows', text: 'choose' }, { key: 'Space', text: 'this pitch' }, { key: 'Esc', text: 'later' }];

/**
 * Opens the picture map as the game's modal. o: { guest, name, ask (the line the guest says), wish (a picture), pitches
 * [{ id, n?, pic, word, taken? }], onPick(pitch, best), onClose() }. Taken pitches show greyed and cannot be picked; the
 * arrows move over every card, onto them too, with no wrap (blind D8: a skip sent the fisherman to the wrong pitch). Esc
 * closes it (later).
 */
export function openPitchMap(g, o) {
  const free = (i) => !o.pitches[i].taken;
  const n = o.pitches.length;
  const first = o.pitches.findIndex((p, i) => free(i));
  const cols = n > 4 ? 3 : 2;
  // left and right in reading order, up and down by a row; at the ends it stays
  const step = (ix, d) => (ix + d < 0 || ix + d >= n ? ix : ix + d);
  g.modal = {
    // the first free pitch is chosen from the start, so the card always shows what Space takes (audit d5: Space did
    // nothing, no card lit); a Space still held from the talk is no pick (OPEN_GUARD_FRAMES, blind D9-full-03)
    kind: 'checkin', ix: Math.max(0, first), guest: o.guest, age: 0, askedAt: -100,
    input(inp) {
      this.age++;
      const was = this.ix;
      // the first arrow lands on the first free pitch
      if (this.ix < 0 && (inp.left || inp.right || inp.up || inp.down)) {
        this.ix = Math.max(0, first);
        return;
      }
      if (inp.left) this.ix = step(this.ix, -1);
      if (inp.right) this.ix = step(this.ix, 1);
      if (inp.up) this.ix = step(this.ix, -cols);
      if (inp.down) this.ix = step(this.ix, cols);
      // an arrow at the edge still answers: a soft tick
      if ((inp.left || inp.right || inp.up || inp.down) && this.ix === was) g.sfx?.('stepWood');
      if (inp.esc) {
        g.modal = null;
        o.onClose?.();
        return;
      }
      // a Space still held from opening it is not a pick (blind D8: pitch 5 picked unseen): the first 0.3 s at 60 fps
      if (!inp.space) return;
      if (this.age <= OPEN_GUARD_FRAMES) {
        g.sfx?.('stepWood');
        return;
      }
      // nothing chosen: a soft tick, and the keys line lights up to say the arrows choose
      if (this.ix < 0) {
        this.askedAt = this.age;
        g.sfx?.('stepWood');
        return;
      }
      if (!free(this.ix)) {
        g.say('w_notthere', 'reply', 'S');
        return;
      }
      const p = o.pitches[this.ix];
      g.modal = null;
      o.onPick(p, p.pic === o.wish);
    },
    render(ctx) {
      const art = !!getArt('ui:panel');
      const x0 = 40;
      const w = 240;
      // above the key bar's row (the line box's slot under it stays empty under a modal)
      if (art) uiBox(ctx, 'panel', x0, 8, w, 140, COLORS.ui, COLORS.uiDark);
      else drawBox(ctx, x0, 8, w, 140, COLORS.ui, COLORS.uiDark);
      const ink = art ? inkOf('panel') : { text: COLORS.text, key: COLORS.key };
      // the guest's words, then their picture: the picture is what to match
      const ask = o.ask ? `${o.name}: ${o.ask}` : o.name;
      drawText(ctx, ask, 160 - textWidth(ask) / 2, 13, ink.text);
      const wishW = iconArt(o.wish) ? iconArt(o.wish).w : 0;
      const lead = 'Their picture: ';
      const lw = textWidth(lead) + wishW + 4;
      drawText(ctx, lead, 160 - lw / 2, 25, ink.key);
      if (wishW) drawIcon(ctx, o.wish, 160 - lw / 2 + textWidth(lead) + 2, 26);
      else if (YARD_COLOURS[o.wish]) {
        ctx.fillStyle = YARD_COLOURS[o.wish];
        ctx.fillRect(160 - lw / 2 + textWidth(lead) + 2, 26, 6, 6);
      }
      const cw = cols === 3 ? 70 : 90;
      const ch = 40;
      const gx = 160 - (cols * cw + (cols - 1) * 6) / 2;
      o.pitches.forEach((p, i) => {
        const x = gx + (i % cols) * (cw + 6);
        const y = 40 + Math.floor(i / cols) * (ch + 6);
        const sel = i === this.ix;
        const fill = art ? (p.taken ? COLORS.uiDark : sel ? '#ffe9a8' : COLORS.ui) : p.taken ? '#b8b0a0' : sel ? '#ffe9a8' : '#e8dcc0';
        if (art) uiBox(ctx, 'choice', x, y, cw, ch, fill, COLORS.uiDark);
        else drawBox(ctx, x, y, cw, ch, fill, COLORS.uiDark);
        const ic = iconArt(p.pic);
        if (ic) {
          drawIcon(ctx, p.pic, x + cw / 2 - ic.w / 2, y + 6);
        } else {
          ctx.fillStyle = YARD_COLOURS[p.pic] || '#888888';
          ctx.fillRect(x + cw / 2 - 8, y + 4, 16, 12);
        }
        // the card's own ink (light on the dark art cards, dark on the greybox), dimmed when taken
        const cInk = art ? inkOf('choice').text : '#3a2a20';
        label(ctx, p.n ? 'Pitch ' + p.n : p.pic, x + cw / 2, y + 16, p.taken ? '#8a8070' : cInk);
        label(ctx, p.taken ? 'taken' : p.word, x + cw / 2, y + 27, p.taken ? '#8a8070' : sel ? ink.key : cInk);
      });
      const keys = 'Arrows: choose · Space: this pitch · Esc: later';
      const lit = this.ix < 0 && this.age - this.askedAt < 40 && Math.floor((this.age - this.askedAt) / 8) % 2 === 0;
      drawText(ctx, keys, 160 - textWidth(keys) / 2, 134, lit ? ink.text : ink.key);
    },
    keybar: () => CHECKIN_KEYS,
    // its own key line is printed in the panel: no key bar under it
    ownKeys: true,
  };
}

/** The controls yard's check-in: one guest, four pitches. */
export function checkinFeature() {
  return {
    id: 'checkin',
    done: false,
    onSpace(g, t) {
      if (this.done || !t || t.type !== 'person' || t.id !== 'yguest') return false;
      g.say('y_wish', 'reply', 'yguest');
      const self = this;
      openPitchMap(g, {
        guest: 'yguest', name: 'A guest', ask: g.lines.get('y_wish')?.text, wish: 'tree',
        pitches: YARD_PITCHES,
        onPick(p, best) {
          self.done = true;
          self.picked = p.id;
          g.say(best ? 'y_best' : 'y_ok', 'reply', 'yguest');
          const ix = YARD_PITCHES.indexOf(p);
          const guest = g.m.people.get('yguest');
          guest.goal = { x: guest.x + 24 + (ix % 2) * 24, y: guest.y + 40 };
          g.ev('yard', 'checkin');
        },
      });
      return true;
    },
  };
}

/**
 * A guest whose check-in is open and who stands waiting, or is still walking in to the desk (blind d2-1: Andri held up
 * on her way in while Stefy stood talking to her only said her wish again); not one sent off or on the way to a pitch.
 */
export function isWaiting(g, guest) {
  const ci = g.day.checkins?.[guest];
  const p = g.m.people.get(guest);
  if (!ci || g.jobs.get(ci.job)?.state !== 'open' || !p?.visible || g.checkins[guest]) return false;
  if (!p.goal) return true;
  const desk = g.data.map.SPOTS[guest];
  return !!desk && !p.next && Math.hypot(p.goal.x - desk[0] * T, p.goal.y - desk[1] * T) < DESK_NEAR_PX;
}

/** The key bar on a guest waiting to check in: Space, hers (E on them is his refusal: guests are hers). */
export function checkinKeys(g, t) {
  if (t?.type !== 'person' || !g.day.checkins?.[t.id] || !isWaiting(g, t.id) || g.m.stefy.carrying) return null;
  const name = g.m.people.get(t.id).name.replace(/^the /, '');
  return [{ key: 'Space', text: `check in ${name}`, short: 'check in' }];
}

/** Where a checked-in guest stands at their pitch: the zone's `guest` spot, else just right of it, on open ground. */
export function pitchSpot(g, zoneId) {
  const z = g.m.zones.get(zoneId);
  if (!z) return null;
  const [gx, gy] = (z.stageGuest && g.m.objects.get('stage')?.visible && z.stageGuest) || z.guest || [z.w + 8, z.h - 2];
  // never in a lane (blind P2-full-27: a festa guest stood in the only gap down to the beach), nor on or before a thing
  // (P3-full H5: guests stood in the staked stage), nor on a tent site (pitch 7's spot lay on pitch 10's)
  return parkSpot(g.m, offLane(g.m.mask, nearestWalkable(g.m.mask, z.x + gx, z.y + gy, 40) || { x: z.x + gx, y: z.y + z.h }));
}

/**
 * The picture map for one guest (the day's `checkins` and `pitches`); her pick is her check-in talk (a step, so his work
 * at the same time counts), then the guest walks to the pitch (`around`: see toPitch). `picked` runs after the pick (the day's sync).
 */
export function openCheckin(g, guest, ci, job, picked, around = false) {
  const m = g.m;
  const p = m.people.get(guest);
  const ask = g.lines.get(ci.ask);
  if (ask) g.bub.log.push({ id: ask.id, who: ask.who, text: ask.text });
  const taken = new Set(Object.values({ ...(g.prev?.checkins || {}), ...g.checkins }));
  g.ev('checkin-open', guest);
  openPitchMap(g, {
    guest, name: p.name.replace(/^the /, 'The '), ask: ask?.text || '', wish: ci.wish,
    // never fewer free cards than the guests the day still brings, whatever went where before (playtest 4, 5.7)
    pitches: pitchCards(g.day, taken, Math.max(1, toPlace(g).length), (id) => m.zones.has(id)),
    onPick: (pitch, best) => {
      g.checkins[guest] = pitch.id;
      g.guests?.place(guest, pitch.id);
      g.keyHints.use('checkin');
      const step = job.steps[0];
      const s = m.stefy;
      s.busy = { kind: 'talk', job: job.id, until: g.t + (step.dur || 1), key: 'step:' + job.id + ':' + g.t.toFixed(2), step, still: true,
        // a guest a day holds back (day 3: Ricky eats at his stool first) walks to the pitch when the day lets them
        after: () => (g.features?.some(f => f.holdsGuest?.(g, guest)) ? null : toPitch(g, guest, around)) };
      g.say(pitch.say, 'reply', 'S', null, s.busy.key);
      g.say(best ? ci.best : ci.ok, 'needed', guest, null, s.busy.key);
      g.sfx('place');
      g.ev('checkin', guest + '>' + pitch.id + (best ? ' best' : ''));
      if (!best && g.day.day === 2) g.keyHints.show('movePitch');
      picked?.();
    },
  });
}

/**
 * A checked-in guest (and who came with them) walks to their pitch. `around` (day 4): when the pitch lies past her, the
 * first step goes round her on the guest's own side, not straight away from her and then back through her.
 */
export function toPitch(g, guest, around = false) {
  const p = g.m.people.get(guest);
  // the week's placements when the day keeps none of its own (day 7: Q on a lead there froze the game, playtest 5 7.2)
  const at = p && pitchSpot(g, ({ ...(g.prev?.checkins || {}), ...(g.checkins || {}) })[guest]);
  if (!at) return;
  // standing at her side after the talk: a step away from her first, so the way to the pitch never cuts through her
  const s = g.m.stefy;
  const d = Math.hypot(p.x - s.x, p.y - s.y);
  if (around && d < 40) {
    // the step round her whose way on (her walk to it, then its planned path to the pitch) keeps furthest from her body
    const segDist = (a, b) => {
      const lx = b.x - a.x;
      const ly = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((s.x - a.x) * lx + (s.y - a.y) * ly) / ((lx * lx + ly * ly) || 1)));
      return Math.hypot(a.x + lx * t - s.x, (a.y + ly * t - s.y) * 16 / 20);
    };
    let best = null;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const off = nearestWalkable(g.m.mask, s.x + Math.cos(ang) * 36, s.y + Math.sin(ang) * 30, 12);
      if (!off) continue;
      const way = [p, off, ...(findPath(g.m.mask, off, at) || [at])];
      let clear = Infinity;
      for (let k = 1; k < way.length; k++) clear = Math.min(clear, segDist(way[k - 1], way[k]));
      if (!best || clear > best.clear) best = { off, clear };
    }
    if (best) {
      p.goal = { x: best.off.x, y: best.off.y };
      p.next = { x: at.x, y: at.y };
      return;
    }
  }
  if (d < 40) {
    const k = 40 / (d || 1);
    const off = nearestWalkable(g.m.mask, s.x + (p.x - s.x) * k + (d ? 0 : 20), s.y + (p.y - s.y) * k + 6, 16);
    if (off) {
      p.goal = { x: off.x, y: off.y };
      p.next = { x: at.x, y: at.y };
      return;
    }
  }
  p.goal = { x: at.x, y: at.y };
}

/** Who came with a guest (`follows`) walks with them: one behind the other walking, on their own side standing. */
export function walkWithGuests(g) {
  const m = g.m;
  for (const p of m.people.values()) {
    if (p.next && !p.goal) {
      p.goal = p.next;
      p.next = null;
    }
    if (!p.follows) continue;
    const l = m.people.get(p.follows);
    if (!l?.visible) continue;
    p.visible = true;
    // walking: one behind the other (the ways in are a body wide); standing: on their own side of the guest (or
    // the side the data gives), so they never walk through them to get there
    if (l.goal) {
      const fl = Math.hypot(l.fx, l.fy) || 1;
      const bx = l.x - (l.fx / fl) * FOLLOW_TRAIL;
      const by = l.y - (l.fy / fl) * FOLLOW_TRAIL;
      if (Math.hypot(bx - p.x, by - p.y) > 4) {
        const at = m.mask.fits(bx, by) ? { x: bx, y: by } : nearestWalkable(m.mask, bx, by, 16);
        if (at) p.goal = { x: at.x, y: at.y };
      }
      continue;
    }
    const side = p.side || (p.x >= l.x ? 1 : -1);
    const tx = (l.goal?.x ?? l.x) + side * Math.abs(FOLLOW_DX);
    const ty = (l.goal?.y ?? l.y) + FOLLOW_DY;
    if (!p.goal && Math.hypot(tx - p.x, ty - p.y) > FOLLOW_SLACK) {
      const at = nearestWalkable(m.mask, tx, ty, 24);
      if (at) p.goal = { x: at.x, y: at.y };
    }
  }
}

/**
 * The guests of the week (data/guests.js): who has arrived, where she placed each, the hearts (lit on the frame she
 * places a guest on the spot their ask names, off again if moved elsewhere), and who waits on the reception bench
 * because she never checked them in. Saved with the day and carried by the week (save.js weekOf).
 */
export class Guests {
  constructor(g) {
    this.g = g;
    this.arrived = new Set();
    this.placed = {};
    this.hearts = new Set();
    this.bench = new Set();
    this.heartAt = {};
    if (g.prev?.guests) this.load(g.prev.guests);
  }

  /** Every visible guest of the roster has arrived (and stays present all week, placed or on the bench). */
  update() {
    for (const p of this.g.m.people.values()) if (p.visible && GUESTS[p.id]) this.arrived.add(p.id);
  }

  /** The guests present: arrived this week, placed or on the bench, in the roster's order (day 7's invites and recalls). */
  present() {
    return Object.keys(GUESTS).filter(id => this.arrived.has(id));
  }

  wishOf(id) {
    return GUESTS[id]?.wish || null;
  }

  onBench(id) {
    return this.bench.has(id);
  }

  /** She placed a guest (and who came with them) on `spot`: any spot is fine; the fitting one lights their heart now. */
  place(id, spot) {
    const g = this.g;
    this.arrived.add(id);
    this.placed[id] = spot;
    this.bench.delete(id);
    for (const [f, d] of Object.entries(GUESTS)) {
      if (d.with !== id) continue;
      this.placed[f] = spot;
      this.bench.delete(f);
    }
    const fits = !!GUESTS[id]?.spot && GUESTS[id].spot === spot;
    if (fits && !this.hearts.has(id)) {
      this.hearts.add(id);
      this.heartAt[id] = g.t;
      g.sfx?.('bell');
      g.ev('heart', id);
    } else if (!fits && this.hearts.delete(id)) g.ev('heart-off', id);
  }

  /** The heart over a guest is popping now (just lit). */
  popping(id) {
    return this.heartAt[id] !== undefined && this.g.t - this.heartAt[id] < HEART_S;
  }

  /** The evening: a guest who arrived and was never placed waits on the reception bench with their bags, from now on. */
  benchUnplaced() {
    const g = this.g;
    for (const id of this.present()) {
      if (this.placed[id] || this.bench.has(id)) continue;
      const lead = GUESTS[id].with;
      if (lead && this.placed[lead]) continue;
      this.bench.add(id);
      const p = g.m.people.get(id);
      const at = this.benchSpot(id);
      if (p && at) {
        p.goal = { x: at.x, y: at.y };
        p.next = null;
      }
    }
  }

  /** A guest's bench spot, on walkable ground. */
  benchSpot(id) {
    const b = GUESTS[id]?.bench;
    if (!b) return null;
    return nearestWalkable(this.g.m.mask, b[0] * T, b[1] * T, 24) || { x: b[0] * T, y: b[1] * T };
  }

  save() {
    return { arrived: [...this.arrived], placed: { ...this.placed }, hearts: [...this.hearts], bench: [...this.bench] };
  }

  load(d) {
    if (!d) return;
    this.arrived = new Set(d.arrived || []);
    this.placed = { ...(d.placed || {}) };
    this.hearts = new Set(d.hearts || []);
    this.bench = new Set(d.bench || []);
  }
}

/**
 * A day's check-ins (`day.checkins`, `day.pitches`) for a day with no mechanics of its own (day 1's cyclist): Space on a
 * waiting guest opens the picture map; who came with a guest walks with them; saved with the day.
 */
export function checkinDayFeature() {
  return {
    id: 'checkins',
    init(g) {
      g.checkins ||= {};
    },
    onSpace(g, t) {
      if (t?.type !== 'person' || !g.day.checkins?.[t.id] || !isWaiting(g, t.id)) return false;
      const s = g.m.stefy;
      if (s.busy || s.pose || s.carrying) return false;
      const ci = g.day.checkins[t.id];
      openCheckin(g, t.id, ci, g.jobs.get(ci.job));
      return true;
    },
    keybar(g, t) {
      return checkinKeys(g, t);
    },
    update(g) {
      walkWithGuests(g);
    },
    save(g) {
      return { checkins: { ...g.checkins } };
    },
    load(g, d) {
      g.checkins = { ...(d?.checkins || {}) };
      for (const [guest, pitch] of Object.entries(g.checkins)) {
        const p = g.m.people.get(guest);
        const at = p?.visible && pitchSpot(g, pitch);
        if (!at) continue;
        p.x = at.x;
        p.y = at.y;
        p.goal = null;
      }
    },
  };
}
