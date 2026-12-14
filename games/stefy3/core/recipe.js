/** recipe.js - a recipe as one current step at a time (heat, add, wait, portion), saved, its waits resuming; and its stove feature */
import { RECIPE_LINES } from '../data/recipes.js';
import { drawPan } from '../scenes/cooking.js';
import { cap } from '../data/line.js';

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

  _next() {
    this.ix++;
    this.left = this.waiting ? this.step.s : null;
  }

  /** Runs a wait down by dt seconds; true when it ran out and the next step is current. */
  update(dt) {
    if (!this.waiting) return false;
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
    return { ix: this.ix, left: this.left, heat: this.heat, pan: [...this.pan], portions: this.portions };
  }

  load(d) {
    if (!d) return;
    this.ix = Math.max(0, Math.min(d.ix | 0, this.def.steps.length));
    this.heat = !!d.heat;
    this.pan = Array.isArray(d.pan) ? [...d.pan] : [];
    this.portions = d.portions | 0;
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
      if (recipe.update(dt)) this._did(g, was);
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
      // a portion needs a plate in her hands to go on: without one Space only says so, so the bar offers none (P3-full L3)
      if (st.do === 'portion' && !o.plate(g)) return null;
      const text = st.do === 'heat' ? (st.on ? 'heat on' : 'heat off') : st.do === 'add' ? `${st.thing} in the pan` :
        st.do === 'wait' ? `wait (${Math.max(1, Math.ceil(recipe.left ?? st.s))} s)` : 'portion a plate';
      return [{ key: 'Space', text, short: text }];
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
