/** checkin.js - the check-in picture map: the guest's words and pictures, the pitches by picture; arrows and Space pick one; any free pitch works, the wished one gets the best line */
import { drawBox, COLORS, label, drawIcon, iconArt, uiBox, inkOf } from '../gfx/greybox.js';
import { drawText, textWidth } from './font.js';
import { getArt } from '../gfx/art.js';

const YARD_PITCHES = [
  { id: 'p1', pic: 'tree', word: 'ombra' },
  { id: 'p2', pic: 'sea', word: 'mare' },
  { id: 'p3', pic: 'sun', word: 'sole' },
  { id: 'p4', pic: 'tap', word: 'acqua' },
];
const YARD_COLOURS = { tree: '#3f7a4a', sea: '#4a90c8', sun: '#f0c040', tap: '#9ab0c0' };
const OPEN_GUARD_FRAMES = 18;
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
