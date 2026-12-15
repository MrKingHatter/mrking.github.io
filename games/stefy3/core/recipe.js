/** recipe.js - a recipe as one current step at a time (heat, add, wait, portion), saved, its waits resuming; and its stove feature */
import { RECIPE_LINES } from '../data/recipes.js';
import { drawPan } from '../scenes/cooking.js';
import { cap } from '../data/line.js';
import { drawCounter, drawBigPan, drawKnob, drawTimer, drawPic, drawCursor, drawPaper } from '../gfx/art/ui/kitchen.js';
import { drawText, textWidth } from './font.js';

// Space at the stove reaches this far from the stove's middle (px); Mikkel this close during a `mix` wait hovers
const HOVER_PX = 28;

/** The recipe machine (pure: no game): `def` from data/recipes.js, `saved` from its own save(). */
export class Recipe {
  constructor(def, saved = null) {
    this.def = def;
    this.ix = 0;
    this.left = null;
    this.heat = false;
    this.pan = [];
    this.portions = 0;
    // a mess in the pan (the card, playtest 4 3.2): { thing, kind, snap }; Q tips it out (fix)
    this.mess = null;
    this.load(saved);
  }

  /** The current step (null once the dish is done). */
  get step() {
    return this.def.steps[this.ix] || null;
  }

  get done() {
    return this.ix >= this.def.steps.length;
  }

  get waiting() {
    return this.step?.do === 'wait';
  }

  /** How many portions the dish makes (its portion steps). */
  get servings() {
    return this.def.steps.filter(s => s.do === 'portion').length;
  }

  /** The things still to go in, in order (the crate empties as she cooks). */
  get toAdd() {
    return this.def.steps.slice(this.ix).filter(s => s.do === 'add').map(s => s.thing);
  }

  /**
   * Does `kind` (and `thing` for an add) if it is the current step; else nothing changes and the step's refusal (a key
   * of RECIPE_LINES or a line id) comes back. A wait cannot be done: it only runs out (update).
   * @returns {{ ok: boolean, step: object|null, refuse?: string }}
   */
  act(kind, thing = null) {
    const step = this.step;
    if (!step) return { ok: false, step: null };
    if (step.do === 'wait') return { ok: false, step, refuse: 'waitPan' };
    if (step.do !== kind || (kind === 'add' && step.thing !== thing)) return { ok: false, step, refuse: step.refuse || null };
    if (kind === 'heat') this.heat = !!step.on;
    else if (kind === 'add') this.pan.push(thing);
    else if (kind === 'portion') this.portions++;
    this._next();
    return { ok: true, step };
  }

  /**
   * The card's way (playtest 4, 3.2): she does what she likes and the pan shows it. The knob turns the heat either way (a
   * heat step is done when the heat is as it asks); an add off the note's order, during a wait (raw), the eggs on the heat
   * (scrambled) or a decoy (cream, parmesan) is a mess. Returns { ok, step, mess }.
   */
  play(kind, thing = null) {
    const step = this.step;
    if (!step || this.mess) return { ok: false, step };
    if (kind === 'heat') {
      this.heat = !this.heat;
      if (step.do === 'heat' && step.on === this.heat) {
        this._next();
        return { ok: true, step };
      }
      return { ok: true, step: null };
    }
    const inSteps = this.def.steps.some(s => s.do === 'add' && s.thing === thing);
    const why = !inSteps ? 'decoy' : step.do === 'wait' ? 'raw' : thing === 'eggs' && this.heat ? 'scrambled' :
      step.do !== 'add' || step.thing !== thing ? 'order' : null;
    if (why) {
      this.mess = { thing, kind: why, snap: { ix: this.ix, left: this.left, heat: this.heat, pan: [...this.pan] } };
      return { ok: false, step, mess: this.mess };
    }
    this.pan.push(thing);
    this._next();
    return { ok: true, step };
  }

  /** Q on a mess: the pan as it was before it, the thing back on the board (the eggs: new eggs). */
  fix() {
    if (!this.mess) return false;
    const s = this.mess.snap;
    this.ix = s.ix;
    this.left = s.left;
    this.heat = s.heat;
    this.pan = [...s.pan];
    this.mess = null;
    return true;
  }

  /** The big pan's look on the card, from what went in last. */
  get bigPan() {
    const last = this.pan[this.pan.length - 1];
    if (!last) return this.heat ? 'oil' : 'empty';
    if (last === 'guanciale') return this.waiting ? 'raw' : 'crispy';
    return { pepper: 'pepper', pasta: 'pasta', eggs: 'eggs', pecorino: 'done', rice: 'rice', stock: 'stock', butter: 'creamy', parmesan: 'creamy' }[last] || 'done';
  }

  _next() {
    this.ix++;
    this.left = this.waiting ? this.step.s : null;
  }

  /** Runs a wait down by dt seconds; true when it ran out and the next step is current. */
  update(dt) {
    // a wait holds while the pan is a mess or off the heat
    if (!this.waiting || this.mess || !this.heat) return false;
    if (this.left === null) this.left = this.step.s;
    this.left -= dt;
    if (this.left > 0) return false;
    this._next();
    return true;
  }

  /** The pan's look: empty, browning (on the heat), full (off it or all in), half (served some), empty again. */
  get panState() {
    if (this.portions > 0) return this.portions >= this.servings ? 'empty' : 'half';
    if (!this.pan.length) return 'empty';
    if (this.step?.pan) return this.step.pan;
    return this.toAdd.length && this.heat ? 'browning' : 'full';
  }

  /** The card's lines with which are done: [{ text, done }]. */
  noteLines() {
    let upTo = 0;
    return (this.def.note || []).map(([text, n]) => {
      upTo += n;
      return { text, done: this.ix >= upTo };
    });
  }

  /** The current step in plain words (the notebook's step line; the stove's key bar). */
  stepText() {
    const st = this.step;
    if (!st) return `${this.def.name}: done`;
    if (st.do === 'heat') return st.on ? 'Heat on: Space on the stove' : 'Heat OFF: Space on the stove';
    if (st.do === 'add') return `${cap(st.thing)}: from the crate, Space on the stove`;
    if (st.do === 'wait') return `Wait ${Math.max(1, Math.ceil(this.left ?? st.s))} s: the pan works`;
    return 'Plate: from the stack, Space on the stove';
  }

  save() {
    return { ix: this.ix, left: this.left, heat: this.heat, pan: [...this.pan], portions: this.portions, mess: this.mess };
  }

  load(d) {
    if (!d) return;
    this.ix = Math.max(0, Math.min(d.ix | 0, this.def.steps.length));
    this.heat = !!d.heat;
    this.pan = Array.isArray(d.pan) ? [...d.pan] : [];
    this.portions = d.portions | 0;
    this.mess = d.mess?.snap ? { ...d.mess } : null;
    this.left = this.waiting ? (typeof d.left === 'number' && d.left > 0 ? Math.min(d.left, this.step.s) : this.step.s) : null;
  }
}


/**
 * The recipe at a stove as a game feature (saved through the day's features, its waits frozen with the game's pause):
 * Space on the stove does the current step. opts: { id, recipe (data/recipes.js def), stove (object id), ready(g) (the
 * job is open), has(g, thing) (she has that ingredient to put in: default true), take(g, thing) (it leaves the crate),
 * plate(g) (a plate is ready for a portion: default true), onStep(g, step, recipe), onDone(g, recipe), lines ({ key: line
 * id } overrides for RECIPE_LINES) }.
 */
export function recipeFeature(opts) {
  const o = { id: 'recipe', stove: 'stove', ready: () => true, has: () => true, plate: () => true, ...opts };
  const recipe = new Recipe(o.recipe);
  const say = (g, key) => {
    const l = o.lines?.[key] || RECIPE_LINES[key] || key;
    if (l) g.say(l, 'reply', 'S');
  };
  const atStove = (g, t) => !!t && t.type === 'obj' && t.id === o.stove;
  return {
    id: o.id,
    recipe,
    mixSaid: -1,

    save() {
      return recipe.save();
    },

    load(g, d) {
      recipe.load(d);
    },

    /** One step as it happens: its sound, its line, the day's hook, and the dish's line once the last step is done. */
    _did(g, step) {
      g.sfx?.(step.do === 'heat' ? 'pickup' : 'place');
      const next = recipe.step;
      if (next?.say) say(g, next.say);
      o.onStep?.(g, step, recipe);
      if (recipe.done) {
        if (o.recipe.done) say(g, o.recipe.done);
        o.onDone?.(g, recipe);
      }
      g.ev?.('recipe', `${o.recipe.id}:${recipe.ix}`);
    },

    /** Tries an action from elsewhere (a carried ingredient, a plate, a heat knob): false + her refusal if not now. */
    try(g, kind, thing = null) {
      if (o.ready(g) === false) return false;
      const r = recipe.act(kind, thing);
      if (!r.ok) {
        if (r.refuse) say(g, r.refuse);
        return false;
      }
      this._did(g, r.step);
      return true;
    },

    onSpace(g, t) {
      if (!atStove(g, t) || recipe.done || o.ready(g) === false) return false;
      const st = recipe.step;
      // the cooking itself is the card (playtest 4, 3.2): her note, the board, the pan; the portions are the world's
      if (o.recipe.board && st.do !== 'portion') {
        this._open(g);
        return true;
      }
      if (st.do === 'wait') {
        say(g, 'waitPan');
        return true;
      }
      if (st.do === 'add' && !o.has(g, st.thing)) {
        say(g, 'needThing');
        return true;
      }
      if (st.do === 'portion' && !o.plate(g)) return false;
      if (st.do === 'add') o.take?.(g, st.thing);
      return this.try(g, st.do, st.thing);
    },

    update(g, dt) {
      if (recipe.done || o.ready(g) === false) return;
      const was = recipe.step;
      if (recipe.update(dt)) {
        // the tomato timer rings
        g.sfx?.('bell');
        this._did(g, was);
      }
      // a mixing wait: if he hovers at the stove she shoos him, once per wait
      const st = recipe.step;
      if (st?.mix && this.mixSaid !== recipe.ix) {
        const k = g.m.mikkel;
        const s = g.m.objects.get(o.stove);
        if (k?.present !== false && s && Math.hypot(k.x - (s.x + s.w / 2), k.y - (s.y + s.h)) < HOVER_PX) {
          this.mixSaid = recipe.ix;
          say(g, 'mix');
        }
      }
    },

    /** The notebook's step for the cooking job (null before or after). */
    stepText(g) {
      return o.ready(g) === false || recipe.done ? null : recipe.stepText();
    },

    keybar(g, t) {
      if (!atStove(g, t) || recipe.done || o.ready(g) === false || g.modal) return null;
      const st = recipe.step;
      if (o.recipe.board && st.do !== 'portion') return [{ key: 'Space', text: 'cook', short: 'cook' }];
      // a portion needs a plate in her hands to go on: without one Space only says so, so the bar offers none (P3-full L3)
      if (st.do === 'portion' && !o.plate(g)) return null;
      const text = st.do === 'heat' ? (st.on ? 'heat on' : 'heat off') : st.do === 'add' ? `${st.thing} in the pan` :
        st.do === 'wait' ? `wait (${Math.max(1, Math.ceil(recipe.left ?? st.s))} s)` : 'portion a plate';
      return [{ key: 'Space', text, short: text }];
    },

    /** The card at the stove: arrows choose on the board (the knob first), Space: that one, Q: tip a mess out, Esc: step away. */
    _open(g) {
      const self = this;
      const slots = ['knob', ...o.recipe.board];
      g.ev?.('card-open', o.recipe.id);
      g.modal = {
        kind: 'cooking', ix: 0, slots, recipe,
        input(inp) {
          // a line up (her stove lines): Space goes on with it and never also turns the knob or adds a thing (playtest 5, 3.2)
          if (inp.space && g.bub.current && !g.bub.hidden) {
            if (g.bub.typing) g.bub.reveal();
            else g.bub.next();
            return;
          }
          // the knob sits above the board, left: Up (or Left from the first) reaches it, Down goes back (playtest 5, 3.4)
          if (inp.up && this.ix > 0) {
            this.back = this.ix;
            this.ix = 0;
          } else if (inp.down && this.ix === 0) this.ix = this.back || 1;
          else if (inp.left) this.ix = Math.max(0, this.ix - 1);
          else if (inp.right) this.ix = Math.min(slots.length - 1, this.ix + 1);
          if (inp.esc) {
            g.modal = null;
            return;
          }
          if (inp.q && recipe.mess) {
            recipe.fix();
            g.sfx?.('pickup');
            g.ev?.('recipe', 'fix');
            return;
          }
          if (!inp.space || recipe.mess) return;
          const id = slots[this.ix];
          let r;
          if (id === 'knob') r = recipe.play('heat');
          else if (!o.has(g, id)) {
            say(g, 'needThing');
            return;
          } else {
            r = recipe.play('add', id);
            if (r.ok) o.take?.(g, id);
          }
          if (r.mess) {
            say(g, 'mess_' + (r.mess.kind === 'decoy' ? r.mess.thing : r.mess.kind));
            g.sfx?.('splash');
            g.ev?.('recipe', 'mess:' + r.mess.kind);
          } else if (r.ok) {
            g.sfx?.(id === 'knob' ? 'pickup' : 'place');
            if (r.step) self._did(g, r.step);
          }
          // the dish is in the pan: the card closes, the plates are the world's
          if (recipe.done || recipe.step?.do === 'portion') g.modal = null;
        },
        render(ctx) {
          self._card(ctx, g, this);
        },
        keybar() {
          if (recipe.mess) return [{ key: 'Q', text: 'tip it out' }, { key: 'Esc', text: 'step away' }];
          const id = slots[this.ix];
          const move = this.ix === 0 ? { key: 'Down', text: 'the board' } : { key: 'Up', text: 'the heat' };
          return [{ key: 'Space', text: id === 'knob' ? (recipe.heat ? 'heat off' : 'heat on') : `${id} in the pan` }, move, { key: 'Esc', text: 'step away' }];
        },
      };
    },

    _card(ctx, g, md) {
      const t = g.t;
      ctx.fillStyle = '#5a3a2a';
      ctx.fillRect(6, 6, 308, 154);
      drawCounter(ctx, 8, 8, 198, 150);
      drawBigPan(ctx, 100, 74, recipe.bigPan, recipe.heat, t, recipe.mess);
      const slotAt = (i) => (i === 0 ? { x: 24, y: 72, w: 12, h: 12 } : { x: 14 + (i - 1) * 27, y: 128, w: 20, h: 16 });
      drawKnob(ctx, 24, 72, recipe.heat);
      drawText(ctx, recipe.heat ? 'ON' : 'OFF', 30 - textWidth(recipe.heat ? 'ON' : 'OFF') / 2, 86, '#3a3a40');
      const st = recipe.step;
      if (st?.do === 'wait' && !recipe.mess) {
        drawTimer(ctx, 166, 40, recipe.left ?? st.s, st.s || 1, false, t);
        // the timer says what it is: the pan works, so many seconds (playtest 5, 3.3: the red timer read as nothing)
        const wt = recipe.heat ? `wait ${Math.max(1, Math.ceil(recipe.left ?? st.s))} s` : 'heat is off';
        drawText(ctx, wt, 174 - textWidth(wt) / 2, 58, '#3a3a40');
      }
      // a mess: how to undo it, on the card where it happened (playtest 5, 3.3: Q was never taught)
      if (recipe.mess) {
        const q = 'Q: tip it out';
        ctx.fillStyle = '#fff4d6';
        ctx.fillRect(100 - textWidth(q) / 2 - 3, 96, textWidth(q) + 6, 10);
        drawText(ctx, q, 100 - textWidth(q) / 2, 98, '#c03a3a');
      }
      md.slots.forEach((id, i) => {
        if (i === 0) return;
        const s = slotAt(i);
        // a thing the note wants more than once (the stock, three times) is done only when all of it went in (playtest 5, 7.4)
        const need = o.recipe.steps.filter(x => x.do === 'add' && x.thing === id).length;
        const have = recipe.pan.filter(x => x === id).length;
        drawPic(ctx, s.x, s.y, id, need > 0 && have >= need);
        const name = need > 1 && have < need ? `${id} x${need - have}` : id;
        // each thing's name under it, on two staggered rows so the long ones fit (playtest 5, 3.3: pecorino vs parmesan)
        drawText(ctx, name, s.x + 10 - textWidth(name) / 2, s.y + 17 + ((i - 1) % 2) * 7, i === md.ix ? '#f8e070' : '#fff4d6');
      });
      const c = slotAt(md.ix);
      drawCursor(ctx, c.x, c.y, c.w, c.h, t);
      const notes = recipe.noteLines();
      drawPaper(ctx, 212, 12, 98, 144, o.recipe.name.toUpperCase(), notes, o.recipe.footer || '');
    },

    /** The pan on the stove in its state and the heat's glow (what she holds up is the day's to draw: drawIngredient). */
    worldSorted(ctx, g, tx, ty) {
      const s = g.m.objects.get(o.stove);
      if (!s?.visible || (o.ready(g) === false && !recipe.pan.length)) return [];
      // the pan on the stove, in the stove's feet order (whoever stands in front of the stove stands in front of it)
      return [{ y: s.y + s.h + 0.001, draw: () => drawPan(ctx, tx(s.x + s.w / 2), ty(s.y + 2), recipe.panState, recipe.heat, g.t) }];
    },
  };
}
