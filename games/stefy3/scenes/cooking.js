/** cooking.js - the cooking drawings (pan states, ingredients, her recipe note); and the old card at the stove, until day 3 runs on core/recipe.js */
import { drawText } from '../core/font.js';
import { drawBox, COLORS, label } from '../gfx/greybox.js';

export const SLOTS = [
  { id: 'lever', name: 'off heat', x: 64, y: 50 },
  { id: 'guanciale', name: 'guanciale', x: 64, y: 96 },
  { id: 'eggs', name: 'eggs', x: 118, y: 96 },
  { id: 'pecorino', name: 'pecorino', x: 172, y: 96 },
  { id: 'pepper', name: 'pepper', x: 226, y: 96 },
  { id: 'pasta', name: 'pasta', x: 145, y: 50 },
];
export const SLOT_W = 48;
export const SLOT_H = 30;
const COOK_ORDER = ['pasta', 'guanciale', 'pecorino', 'pepper'];

/**
 * The slot the cursor moves to from slot `ix` in direction (dx, dy): the nearest slot whose centre lies that way, the
 * sideways offset counting double; none that way = it stays (no wrap, no skip).
 */
export function moveSlot(ix, dx, dy) {
  const c = (s) => ({ x: s.x + SLOT_W / 2, y: s.y + SLOT_H / 2 });
  const a = c(SLOTS[ix]);
  let best = ix;
  let bestD = Infinity;
  SLOTS.forEach((s, i) => {
    if (i === ix) return;
    const b = c(s);
    const along = (b.x - a.x) * dx + (b.y - a.y) * dy;
    if (along <= 0) return;
    const side = Math.abs((b.x - a.x) * dy - (b.y - a.y) * dx);
    const d = along + 2 * side;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

/** The card's next step, in plain words (the goal line stays above it). */
function nextStep(self, g, o) {
  const fetched = o.fetched(g);
  const todo = COOK_ORDER.filter(id => !self.inPan.has(id) && (id !== 'guanciale' || fetched));
  if (todo.length) return `Next: ${todo[0]}. Choose it, Space: into the pan`;
  if (!fetched) return 'Next: no guanciale yet. Esc, E: Mikkel gets it';
  if (!self.panOff) return 'Next: heat. Choose it, Space: heat off';
  return 'Next: eggs. Choose them, Space: into the pan';
}

/** What Space does on a slot: the card's key line and the key bar say the same words. */
function slotAction(self, o, g, slot) {
  if (slot.id === 'lever') return self.panOff ? 'turn the heat back on' : 'turn the heat off';
  if (slot.id === 'guanciale' && !o.fetched(g)) return 'empty (Mikkel brings it)';
  if (self.inPan.has(slot.id)) return 'already in the pan';
  return `put ${slot.name} in the pan`;
}

/** The slot the card's next step points at (the cursor opens there on day 3's card). */
function nextSlot(self, g, o) {
  const fetched = o.fetched(g);
  const id = COOK_ORDER.find(s => !self.inPan.has(s) && (s !== 'guanciale' || fetched));
  return Math.max(0, SLOTS.findIndex(s => s.id === id));
}

/**
 * The card at a stove: the yard's by default; day 3's at the bar with opts: { job, stove, fetched(g), waitLine, platedLine,
 * scrambledId, ready(g), startAtNext }.
 */
export function cookingFeature(opts = {}) {
  const o = { job: 'y_cook', stove: 'stove', fetched: (g) => g.m.done.has('y_guanciale'), waitLine: 'y_card_wait', platedLine: 'y_plated',
    scrambledId: 'scrambled', ...opts };
  return {
    id: 'cooking',
    inPan: new Set(),
    panOff: false,
    plated: false,
    // the card explains itself the first time it is open; after that only its goal line stays
    taught: false,
    onUndo(g, d) {
      if (d.id === o.scrambledId) this.inPan.delete('eggs');
    },
    /**
     * All five in the pan is the dish, whatever came last: an ingredient or the heat (playtest 2: five in with the heat
     * back on, then heat off, did nothing and the day stuck). Eggs are only in the pan when they went in off the heat.
     */
    _plate(g, card) {
      if (this.plated || this.inPan.size < SLOTS.length - 1) return;
      this.plated = true;
      if (g.modal === card) g.modal = null;
      const job = g.jobs.get(o.job);
      const step = job?.steps.find(s => !s.done && s.place === o.stove);
      if (job?.state === 'open' && step) g.jobs.completeStep(job, step);
      g.say(o.platedLine, 'reply', 'S');
      g.ev('yard', 'cooking');
    },
    onSpace(g, t) {
      if (!t || t.id !== o.stove || this.plated || o.ready?.(g) === false) return false;
      // what she carries to the stove goes on it as a put (playtest 2: only Mikkel could put the guanciale on the stove)
      if (g.m.stefy.carrying && g.jobs.evaluate('S', g.m.stefy.carrying, t).type !== 'none') return false;
      if (g.jobs.isBlocked(g.jobs.get(o.job))) {
        g.say('w_blocked', 'reply', 'M');
        return true;
      }
      const self = this;
      g.ev('card-open');
      g.modal = {
        kind: 'cooking', ix: o.startAtNext ? nextSlot(self, g, o) : 0,
        input(inp) {
          if (inp.left) this.ix = moveSlot(this.ix, -1, 0);
          else if (inp.right) this.ix = moveSlot(this.ix, 1, 0);
          else if (inp.up) this.ix = moveSlot(this.ix, 0, -1);
          else if (inp.down) this.ix = moveSlot(this.ix, 0, 1);
          if (inp.esc) {
            self.taught = true;
            g.modal = null;
            return;
          }
          if (!inp.space) return;
          const slot = SLOTS[this.ix];
          if (slot.id === 'lever') {
            self.panOff = !self.panOff;
            self._plate(g, this);
            return;
          }
          if (slot.id === 'guanciale' && !o.fetched(g)) {
            g.say(o.waitLine, 'reply', 'S');
            return;
          }
          if (self.inPan.has(slot.id)) return;
          self.inPan.add(slot.id);
          g.sfx('place');
          if (slot.id === 'eggs' && !self.panOff) {
            g.modal = null;
            g.jobs.trigger(o.scrambledId);
            return;
          }
          self._plate(g, this);
        },
        render(ctx) {
          drawBox(ctx, 40, 20, 240, 138, '#f6ecd8', COLORS.uiDark);
          label(ctx, 'Goal: carbonara. 5 in the pan, heat off before eggs', 160, 24);
          drawBox(ctx, 200, 44, 60, 40, self.panOff ? '#b0b0b0' : '#e06040', COLORS.uiDark);
          label(ctx, `pan: ${self.inPan.size}/5`, 230, 58);
          SLOTS.forEach((s, i) => {
            const empty = s.id === 'guanciale' && !o.fetched(g);
            const used = self.inPan.has(s.id);
            if (i === this.ix) {
              // the cursor: a thick frame round the slot, clear on the cream card
              ctx.fillStyle = COLORS.key;
              ctx.fillRect(s.x - 3, s.y - 3, SLOT_W + 6, SLOT_H + 6);
            }
            drawBox(ctx, s.x, s.y, SLOT_W, SLOT_H, i === this.ix ? '#ffe9a8' : used ? '#d0d0c0' : '#ffffff', COLORS.uiDark);
            const text = s.id === 'lever' ? (self.panOff ? 'heat: off' : 'heat: on') : empty ? '(empty)' : used ? 'in pan' : s.name;
            label(ctx, text, s.x + SLOT_W / 2, s.y + 10);
          });
          if (!self.taught) {
            label(ctx, nextStep(self, g, o), 160, 128);
            label(ctx, 'Space: ' + slotAction(self, o, g, SLOTS[this.ix]), 160, 138, COLORS.key);
            label(ctx, 'Arrows: choose · Esc: close', 160, 148, COLORS.key);
          }
        },
        keybar() {
          return [{ key: 'Space', text: slotAction(self, o, g, SLOTS[this.ix]) }, { key: 'Esc', text: 'close the card' }];
        },
      };
      return true;
    },
    keybar(g, t) {
      if (!t || t.id !== o.stove || this.plated || g.modal || o.ready?.(g) === false) return null;
      if (g.m.stefy.carrying && g.jobs.evaluate('S', g.m.stefy.carrying, t).type !== 'none') return null;
      const k = g.m.mikkel;
      if (k.held === 'guanciale') return [{ key: 'Space', text: 'cook (open the card)' }, { key: 'E', text: 'Mikkel, put guanciale on stove' }];
      return [{ key: 'Space', text: 'cook (open the card)' }, { key: 'E', text: 'send Mikkel to cook' }];
    },
  };
}

// What goes in the pan, each as a small icon: [main colour, detail colour]
const INGREDIENT = {
  guanciale: ['#e8b0a0', '#c05a4a'], pepper: ['#3a2a34', '#7a6a60'], pecorino: ['#f4e4b0', '#d8c080'],
  pasta: ['#f0d080', '#d8b050'], eggs: ['#fff4d6', '#f0b030'], rice: ['#fff4e8', '#e0d8c8'],
  stock: ['#d8a050', '#a87030'], butter: ['#f8e878', '#e0c040'], parmesan: ['#f0d890', '#c8a860'],
};
// The pan's contents by its state (data: core/recipe.js panState)
const PAN_FILL = { browning: '#c07040', full: '#f0d080', half: '#f0d080' };

/**
 * The pan on a stove, its handle to the right: middle-x `cx`, rim at `y`. state: empty | browning | full | half; `heat`:
 * the flame under it; t: the game clock (the flame flickers, a browning pan steams).
 */
export function drawPan(ctx, cx, y, state, heat, t) {
  const x = Math.round(cx - 7);
  if (heat) {
    ctx.fillStyle = Math.floor(t * 8) % 2 ? '#f08030' : '#f0c040';
    ctx.fillRect(x + 3, y + 5, 8, 2);
  }
  ctx.fillStyle = '#3a2a34';
  ctx.fillRect(x, y, 14, 5);
  ctx.fillRect(x + 14, y + 1, 6, 2);
  const fill = PAN_FILL[state];
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x + 1, y + (state === 'half' ? 2 : 1), state === 'half' ? 6 : 12, state === 'half' ? 2 : 3);
  }
  if (state === 'browning' && heat) {
    // a puff of steam rising and drifting
    const k = (t * 1.5) % 1;
    ctx.fillStyle = '#f4ecd8';
    ctx.fillRect(Math.round(x + 5 + Math.sin(t * 3) * 2), Math.round(y - 2 - k * 8), 2, 2);
  }
}

/** One ingredient's icon, 6 x 5 px with its top-left at (x, y) (held up over her head or in the crate). */
export function drawIngredient(ctx, x, y, thing) {
  const [a, b] = INGREDIENT[thing] || ['#d0d0c0', '#a0a090'];
  ctx.fillStyle = a;
  ctx.fillRect(Math.round(x), Math.round(y), 6, 5);
  ctx.fillStyle = b;
  ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 2, 2);
  ctx.fillRect(Math.round(x) + 4, Math.round(y) + 3, 1, 1);
}

/** Her handwritten recipe card at (x, y): the title, then each line, struck through once done (a Recipe from core/recipe.js). */
export function drawNote(ctx, x, y, recipe) {
  const lines = recipe.noteLines();
  const h = 14 + lines.length * 9;
  drawBox(ctx, x, y, 120, h, '#fff4d6', COLORS.uiDark);
  drawText(ctx, recipe.def.name.toUpperCase(), x + 4, y + 2, COLORS.key);
  lines.forEach((l, i) => {
    const ly = y + 12 + i * 9;
    drawText(ctx, l.text, x + 4, ly, l.done ? '#a09080' : COLORS.text);
    if (l.done) {
      ctx.fillStyle = '#a09080';
      ctx.fillRect(x + 3, ly + 3, 114, 1);
    }
  });
  return h;
}