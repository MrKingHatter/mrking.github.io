/** camp.js - the camp scene: one day on the map (or the controls yard), its drawing in the sample's layer order, and the pause menu */
import { Scene } from '../engine.js';
import { CampGame, EDGE_SHOW_S } from '../core/game.js';
import { LightLayer } from '../core/light.js';
import { paintStatic, drawBox, uiBox, iconArt, drawIcon, label, shade, outline, bubble, bubbleSize, chip, inkOf, INK_LIGHT, COLORS } from '../gfx/greybox.js';
import { getArt, actorFrame, objectFrame, setCanvasFactory, anchorOf, spriteCanvas } from '../gfx/art.js';
import { facingOf, blitInto } from '../gfx/sprites.js';
import { drawText, textWidth } from '../core/font.js';
import { boxOf, refName, dirWord, areaAt, areaName, standPoint, DIRS, firstLeg, legPoint } from '../core/model.js';
import { findPath } from '../core/nav.js';
import { facesModel } from '../core/faces.js';
import { keybarModel } from '../core/keybar.js';
import { clearSave, weekOf, flowersOf } from '../core/save.js';
import { hasDay } from '../data/days/index.js';
import { readTime } from '../data/pacing.js';
import { CampSound } from '../core/sound.js';
import { END_FADE_S } from '../core/daytime.js';

const T = 16;
const clip34 = (t) => (t.length > 34 ? t.slice(0, 33) + '…' : t);
const PAUSE_ITEMS = ['Resume', 'Controls', 'Volume', 'Album', 'Line log', 'Mute', 'New game'];
// the items that lose something: each asks once (Space: yes; any other key: no) before it runs
const PAUSE_CONFIRM = {
  'New game': {
    ask: ['Start over?', 'This day is lost.', '', 'Space: yes', 'Esc: no'],
    run: (sc, g) => {
      clearSave(sc._o.storage);
      g.modal = null;
      sc.manager.transitionTo('title', {});
    },
  },
};
const CONTROLS = ['WASD / arrows: walk', 'Space/Enter: you (pick, talk)', 'E/X: Mikkel (move, put, do)',
  'Q/Z: undo, forget, stop him', 'H: hint   R: what was the job?', 'M: mute   Esc: pause'];
const LIGHT_BULB = [255, 214, 140];
// the bubble keeps its spot while the speaker wobbles this many px; further, it follows
const BUBBLE_LEASH_PX = 3;
// how long an area's name shows as she walks into it
const AREA_SHOW_S = 2.5;
// a bubble pushed further than this from its speaker's head goes back beside it once a near spot has stayed free this long
const BUBBLE_NEAR_PX = 12;
const BUBBLE_HOME_S = 0.8;
// at most this many boxes float over the world at once: the speech bubble, the hint icons, the in-world key hints
const MAX_FLOATS = 2;
const HINT_NEAR_PX = 130;
// the HUD's first-time captions (day 1, once each): how long they stay, and how long the bubbles must have been quiet
// before one starts (Round 16 pass 2: one began a frame before Mikkel's arrival lines and stayed over them)
const HUD_TIP_S = 7;
const HUD_TIP_QUIET_S = 1;
// the stars chip (top-right): each star by name with its icon, filled once earned
const STAR_ICONS = [['guests', 'heart'], ['flower', 'flower'], ['together', 'together']];
// the speaker's face on the bubble (Round 16 E): line speaker -> face art id
const FACE_OF = { S: 'stefy', M: 'mikkel' };
// an overhead place's part over the people under it sorts after everything on the ground
const OVERHEAD_Y = 1e9;
// the festa's fireworks: [world tile x, y over the cove's water] and [screen x, y in the sky seen from the lookout]
const FIREWORKS = [[41, 35.5, 236, 70], [45, 34.5, 280, 58], [38.5, 36.5, 200, 80], [43, 33.5, 256, 48], [36.5, 34.8, 216, 62]];
const FIREWORK_GAP_S = 2.4;
// over the cove the bursts are drawn this many times their art (blind d7-1c: a few tiny sparks, easy to miss)
const FIREWORK_NEAR_SCALE = 2;

/** The part of rect a inside rect b, or null. */
/** A solid arrowhead with a dark rim: base centred on (px, py), tip toward ang; `k` scales it (1 = 8 long, 10 wide). */
function arrowTri(ctx, px, py, ang, k) {
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const sgn = (p, a, b) => (p[0] - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (p[1] - b[1]);
  const fill = (grow, color) => {
    const A = [px + cs * (8 * k + grow), py + sn * (8 * k + grow)];
    const B = [px - sn * (5 * k + grow) - cs * grow, py + cs * (5 * k + grow) - sn * grow];
    const C = [px + sn * (5 * k + grow) - cs * grow, py - cs * (5 * k + grow) - sn * grow];
    ctx.fillStyle = color;
    for (let yy = Math.floor(py) - 14; yy <= py + 14; yy++) for (let xx = Math.floor(px) - 14; xx <= px + 14; xx++) {
      const p = [xx + 0.5, yy + 0.5];
      const d1 = sgn(p, A, B), d2 = sgn(p, B, C), d3 = sgn(p, C, A);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) ctx.fillRect(xx, yy, 1, 1);
    }
  };
  fill(1.5 * k, COLORS.uiDark);
  fill(0, COLORS.key);
}

function clipTo(a, b) {
  const x0 = Math.max(a.x, b.x);
  const y0 = Math.max(a.y, b.y);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

/** String-light bulbs from the reception roof to the pole to the pine (static lights once the lights are up). */
function campLights(g) {
  const out = [];
  if (g.time === 'noon' || g.time === 'morning') return out;
  const k = g.time === 'dusk' ? 0.42 : 0.3;
  const r = g.time === 'dusk' ? 12 : 15;
  if (g.m.built.has('lightsUp') && !g.powerOut) {
    const pts = [[37 * T, 4.4 * T], [33.5 * T, 7.4 * T], [19 * T, 11.2 * T]];
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s];
      const [bx, by] = pts[s + 1];
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 14));
      for (let i = 0; i < n; i++) out.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n + 4 * Math.sin((i / n) * Math.PI), r, LIGHT_BULB, k]);
    }
  }
  // the reception window; out with the power (day 4), when only the day's own lights shine (the lamp, the candle)
  if (!g.powerOut) out.push([40 * T, 4.2 * T, g.time === 'dusk' ? 26 : 34, [255, 200, 120], g.time === 'dusk' ? 0.16 : 0.4]);
  for (const l of g.extraLights || []) out.push(l);
  return out;
}

export class CampScene extends Scene {
  /** @param {{ data: object, name: string, storage: Storage, makeCanvas: Function, features?: Function }} o */
  constructor(o) {
    super(o.name);
    this._o = o;
    this.game = null;
  }

  enter(params = {}) {
    const o = this._o;
    const audio = this.world.globals.audio;
    if (params.resume && this.game) {
      // back from the nap dream: the same game at the same place, the day's music crossfades back in
      this._napping = false;
      this._sound = new CampSound({ audio, sfx: o.sfx, map: this._data.map, zones: this._data.zones });
      return;
    }
    this.volume = this.world.globals.volume;
    this._leaving = false;
    // the day's data: one day's camp (the yard), or the day the params ask for (boot.js campData)
    const data = typeof o.data === 'function' ? o.data(params) : o.data;
    this._data = data;
    const features = data.features || o.features;
    this.game = new CampGame({
      data, storage: o.storage, seed: params.seed ?? 1, save: params.save || null, prev: params.prev || null,
      features: features ? features() : [],
      sfx: (name) => { if (o.sfx?.[name]) audio?.playSfx?.(o.sfx[name]); },
    });
    this.game.onMute = () => this.volume?.toggleMute();
    this.game.pauseInput = (inp) => this._pauseInput(inp);
    this._layer = new LightLayer(this.game.m.w, this.game.m.h, o.makeCanvas);
    // the time of day before the last change, kept to fade it out over the new one (daytime.js timeFade)
    this._oldLayer = new LightLayer(this.game.m.w, this.game.m.h, o.makeCanvas);
    this._fading = false;
    this._bakeKey = null;
    setCanvasFactory(o.makeCanvas);
    this._ground = paintStatic(data.map, this.game.m, [], (kind) => getArt('ground:' + kind));
    this._static = this._ground;
    this._prev = new Map();
    this._bubPin = null;
    this._hudTips = {};
    this._tipQuietAt = null;
    this._sound?.stop();
    this._sound = new CampSound({ audio, sfx: o.sfx, map: data.map, zones: data.zones });
    o.onGame?.(this.game);
  }

  exit() {
    this._sound?.stop();
    this._sound = null;
    if (!this._napping) this.game = null;
  }

  _axes() {
    const inp = this.world.globals.input;
    const dx = (inp.actionDown('right') ? 1 : 0) - (inp.actionDown('left') ? 1 : 0);
    const dy = (inp.actionDown('down') ? 1 : 0) - (inp.actionDown('up') ? 1 : 0);
    return { dx, dy };
  }

  update(dt) {
    const g = this.game;
    if (!g) return;
    const inp = this.world.globals.input;
    const p = (a) => inp.actionPressed(a);
    g.input({ space: p('space'), e: p('e'), q: p('q'), h: p('h'), r: p('r'), m: p('m'), esc: p('esc'),
      up: p('up'), down: p('down'), left: p('left'), right: p('right') });
    g.update(dt, g.modal ? { dx: 0, dy: 0 } : this._axes());
    this._sound?.update(g);
    if (g.nap.phase === 'dream' && !this._napping) {
      this._napping = true;
      this.manager.transitionTo('nap', { game: g, back: this.name });
    }
    if (g.finished && !this._leaving) {
      this._leaving = true;
      // a day with a next one built goes on to its morning, carrying what the week built; the last one ends on the title
      if (hasDay(g.day.day + 1)) this.manager.transitionTo('camp', { day: g.day.day + 1, prev: weekOf(g), seed: g.seed });
      else if (g.day.ending) this.manager.transitionTo('credits', { album: g.jobs.album.slice(), flowers: flowersOf(g), done: g.day.day });
      else this.manager.transitionTo('title', { done: g.day.day });
    }
  }

  _pauseInput(inp) {
    const g = this.game;
    const md = g.modal;
    if (md.sub) {
      if (inp.esc || inp.space) {
        md.sub = null;
        md.note = null;
      } else if (inp.left || inp.right) md.note = 'Left / right: nothing here. Esc: back';
      return;
    }
    // a destructive item asked once: Space does it, any other key (Esc first) keeps the day
    if (md.confirm) {
      if (!Object.values(inp).some(Boolean)) return;
      const item = md.confirm;
      md.confirm = null;
      if (inp.space) PAUSE_CONFIRM[item].run(this, g);
      return;
    }
    if (inp.esc) {
      g.modal = md.prev || null;
      return;
    }
    if (Object.values(inp).some(Boolean)) md.note = null;
    // no wrap: Up from Resume never lands on New game (Esc, Up, Space wiped the day)
    if (inp.up) md.ix = Math.max(0, md.ix - 1);
    if (inp.down) md.ix = Math.min(PAUSE_ITEMS.length - 1, md.ix + 1);
    const item = PAUSE_ITEMS[md.ix];
    if (inp.left || inp.right) {
      if (item === 'Volume') this.volume?.nudge(inp.left ? -1 : 1);
      // elsewhere Left/Right change nothing, and say where they do
      else md.note = 'Left / right: on Volume only';
    }
    if (!inp.space) return;
    if (PAUSE_CONFIRM[item]) md.confirm = item;
    else if (item === 'Resume') g.modal = md.prev || null;
    else if (item === 'Mute') this.volume?.toggleMute();
    else if (item !== 'Volume') md.sub = item;
  }

  // --- drawing ---

  /** The map objects whose art is baked into the static layer (shown, not carried), feet order. */
  _bakedArt(g) {
    const out = [];
    for (const o of g.m.objects.values()) {
      if (!o.visible || o.heldBy || o.hidden) continue;
      const f = objectFrame(o, g);
      if (f && f.bake) out.push({ o, f });
    }
    // the day layer: a zone (a pitch) may have static art of its own under 'obj:<zone id>'
    for (const z of g.m.zones.values()) {
      const f = objectFrame(z, g);
      if (f && f.bake) out.push({ o: z, f });
    }
    return out.sort((a, b) => a.o.y + a.o.h - (b.o.y + b.o.h));
  }

  /** Where an object's art sits: its anchor on the bottom centre of its box (layer pixels). */
  _artAt(o, f) {
    return { x: Math.round(o.x + o.w / 2) - f.ax, y: Math.round(o.y + o.h) - 1 - f.ay };
  }

  _bake(g) {
    const baked = this._bakedArt(g);
    this._baked = baked;
    const key = g.time + '|' + [...g.m.built].join(',') + '|' + baked.map(b => b.o.id + '@' + b.f.i).join(',') + '|' + !!g.powerOut + JSON.stringify(g.extraLights || []);
    if (key === this._bakeKey) return;
    this._overArt = new Map();
    // a new time of day: the layer graded for the old one is kept and fades out over the new one
    if (this._bakeKey && this._layer.time !== g.time && g.timeAt !== null) {
      [this._layer, this._oldLayer] = [this._oldLayer, this._layer];
      this._fading = true;
    }
    this._bakeKey = key;
    this._lights = campLights(g);
    // static art is composed ungraded into a copy of the ground, then graded once with the rest of the layer
    if (baked.length) {
      this._static = new Uint8ClampedArray(this._ground);
      for (const { o, f } of baked) {
        const at = this._artAt(o, f);
        blitInto(this._static, g.m.w, g.m.h, f.sprite, at.x, at.y);
      }
    } else this._static = this._ground;
    this._layer.bake(this._static, g.time, this._lights);
  }

  /** A moving sprite at layer pixel (x, y), graded this frame with the light sums at its place (and faded from the old time's grade). */
  _sprite(ctx, s, x, y, tx, ty) {
    const c = this._layer.gradeSprite(s, x, y);
    ctx.drawImage(c, 0, 0, s.w, s.h, tx(x), ty(y), s.w, s.h);
    if (this._fadeA > 0) {
      ctx.globalAlpha = this._fadeA;
      ctx.drawImage(this._oldLayer.gradeSprite(s, x, y), 0, 0, s.w, s.h, tx(x), ty(y), s.w, s.h);
      ctx.globalAlpha = 1;
    }
  }

  /** An actor: its art frame for what it does and faces when drawn, else the greybox box. */
  _actor(ctx, g, id, a, color, name, tx, ty, sit, facing) {
    // walking while it moved in the last 0.15 s of game time (steady when a frame is drawn without an update)
    const prev = this._prev.get(id);
    const movedAt = prev && (Math.abs(prev.x - a.x) > 0.01 || Math.abs(prev.y - a.y) > 0.01) ? g.t : prev ? prev.movedAt : -1;
    this._prev.set(id, { x: a.x, y: a.y, movedAt });
    const moving = movedAt >= 0 && g.t - movedAt < 0.15;
    // carrying: the walk with the arms up holding it ('carry'), standing still 'hold'
    const action = a.pose || (sit ? 'sit' : a.carrying ? (moving ? 'carry' : 'hold') : moving ? 'walk' : 'idle');
    const f = actorFrame(id, action, facingOf(a.fx, a.fy), g.t);
    if (!f) {
      this._drawActor(ctx, a.x, a.y, a.w, a.h, shade(color, g.time, this._lights, a.x, a.y), name, tx, ty, a.pose, sit, facing);
      return;
    }
    // moved this update while she walks: drawn along with her (see _feet)
    const along = movedAt === g.t && a !== g.m.stefy && g._wasMoving;
    this._prev.get(id).along = along;
    const at = this._feet(g, a, along);
    const x = at.x - f.ax;
    const y = at.y - f.ay;
    this._sprite(ctx, f.sprite, x, y, tx, ty);
    if (a.pose && f.action !== a.pose) {
      // a pose without its own art yet keeps the greybox stripes over the sprite
      const pc = { wrapped: '#ffd68c', stuck: '#3f7a4a', soaked: '#4a90c8', soggy: '#4a90c8', lifted: '#ffffff' }[a.pose] || '#ffffff';
      ctx.fillStyle = pc;
      for (let i = 0; i < f.sprite.h; i += 3) ctx.fillRect(tx(x), ty(y + i), f.sprite.w, 1);
    }
  }

  /**
   * An actor's drawn feet pixel. Walking along with her (`along`), it is her pixel plus its whole offset from her:
   * rounded on its own, its fraction stepped on other frames than hers (and the camera's), so it flicked a pixel back
   * and forth beside her.
   */
  _feet(g, a, along) {
    const s = g.m.stefy;
    if (!along) return { x: Math.round(a.x), y: Math.round(a.y) };
    return { x: Math.round(s.x) + Math.round(a.x - s.x), y: Math.round(s.y) + Math.round(a.y - s.y) };
  }

  /** Where a carried thing's art is drawn: held up in the carrier's drawn hands; null without art. */
  _carriedAt(g, id, a, o) {
    const art = o && objectFrame(o, g);
    if (!art) return null;
    // 2 px below the top of the actor's hold frame, else on the greybox box's head
    const hold = actorFrame(id, 'hold', facingOf(a.fx, a.fy), 0);
    const at = this._feet(g, a, this._prev.get(id)?.along);
    const bottom = hold ? at.y - hold.ay + 2 : Math.round(a.y - a.h + 4) - 1;
    return { art, x: at.x - art.ax, y: bottom - art.ay };
  }

  /** An actor's drawn box in layer pixels (its frame, and what it carries) for the places drawn over it. */
  _actorRect(g, id, a) {
    const action = a.pose || (a.sit ? 'sit' : a.carrying ? 'hold' : 'idle');
    const f = actorFrame(id, action, facingOf(a.fx, a.fy), 0);
    const at = this._feet(g, a, this._prev.get(id)?.along);
    const r = f ? { x: at.x - f.ax, y: at.y - f.ay, w: f.sprite.w, h: f.sprite.h } : { x: Math.round(a.x - a.w / 2), y: Math.round(a.y - a.h), w: a.w, h: a.h };
    const c = a.carrying ? this._carriedAt(g, id, a, g.m.objects.get(a.carrying)) : null;
    if (!c) return r;
    const x0 = Math.min(r.x, c.x);
    const y0 = Math.min(r.y, c.y);
    return { x: x0, y: y0, w: Math.max(r.x + r.w, c.x + c.art.sprite.w) - x0, h: Math.max(r.y + r.h, c.y + c.art.sprite.h) - y0 };
  }

  /**
   * The baked places drawn again, clipped to what stands behind them (feet above the place's feet): the static layer
   * keeps them for speed, and this gives them their height over people and things. An overhead place (the lights' wire)
   * also goes over whoever stands under it, its pole aside.
   */
  _overPlaces(g, ctx, drawables, tx, ty) {
    const out = [];
    for (const { o, f } of this._baked || []) {
      // a pitch is a marking on the ground
      if (g.m.zones.has(o.id)) continue;
      const at = this._artAt(o, f);
      const art = { x: at.x, y: at.y, w: f.sprite.w, h: f.sprite.h };
      const feet = o.y + o.h;
      const behind = [];
      const under = [];
      for (const d of drawables) {
        const c = d.rect && clipTo(d.rect, art);
        if (!c) continue;
        if (d.y < feet) behind.push(c);
        else if (f.overhead) {
          const px0 = Math.floor(o.x) - 1;
          const px1 = Math.ceil(o.x + o.w) + 1;
          if (c.x < px0) under.push({ x: c.x, y: c.y, w: Math.min(c.x + c.w, px0) - c.x, h: c.h });
          if (c.x + c.w > px1) under.push({ x: Math.max(c.x, px1), y: c.y, w: c.x + c.w - Math.max(c.x, px1), h: c.h });
        }
      }
      if (behind.length) out.push({ y: feet, over: o.id, rects: behind, draw: () => this._placeOver(ctx, o, f, at, behind, tx, ty) });
      if (under.length) out.push({ y: OVERHEAD_Y, over: o.id, rects: under, draw: () => this._placeOver(ctx, o, f, at, under, tx, ty) });
    }
    return out;
  }

  /** A baked place's art drawn graded inside the given layer rects (a canvas graded once per bake, reused). */
  _placeOver(ctx, o, f, at, rects, tx, ty) {
    ctx.save();
    ctx.beginPath();
    for (const r of rects) ctx.rect(tx(r.x), ty(r.y), r.w, r.h);
    ctx.clip();
    if (this._fadeA > 0) this._sprite(ctx, f.sprite, at.x, at.y, tx, ty);
    else {
      const key = o.id + '@' + f.i;
      let c = this._overArt.get(key);
      if (!c) {
        c = this._o.makeCanvas(f.sprite.w, f.sprite.h);
        c.getContext('2d').drawImage(this._layer.gradeSprite(f.sprite, at.x, at.y), 0, 0);
        this._overArt.set(key, c);
      }
      ctx.drawImage(c, tx(at.x), ty(at.y));
    }
    ctx.restore();
  }

  /**
   * The camera in whole layer pixels: its own rounding, a function of the camera alone, so a camera that stands still
   * never moves on screen. While it follows her it sits a whole number of pixels from her (the dead zone's edges are
   * whole), so it is taken from her drawn pixel and the world scrolls on the very frame she steps (no float error at
   * the .5 edge). Deriving it from her drawn pixel at every offset shook the whole world a pixel back and forth while
   * she walked inside the dead zone (measured: 33 reversals a second on each axis).
   */
  _camPx(g) {
    const s = g.m.stefy;
    const px = (her, cam) => {
      const off = her - cam;
      return Math.abs(off - Math.round(off)) < 1e-6 ? Math.round(her) - Math.round(off) : Math.round(cam);
    };
    return { x: px(s.x, g.cam.x), y: px(s.y, g.cam.y) };
  }

  render() {
    const g = this.game;
    const r = this.world.globals.renderer;
    if (!g || !r) return;
    const ctx = r.ctx;
    this._bake(g);
    const { x: cx, y: cy } = this._camPx(g);
    ctx.drawImage(this._layer.canvas, cx, cy, 320, 180, 0, 0, 320, 180);
    this._fadeA = this._fading ? g.fadeLevel() : 0;
    if (this._fadeA > 0) {
      ctx.globalAlpha = this._fadeA;
      ctx.drawImage(this._oldLayer.canvas, cx, cy, 320, 180, 0, 0, 320, 180);
      ctx.globalAlpha = 1;
    } else this._fading = false;
    const time = g.time;
    const L = this._lights;
    const m = g.m;
    const tx = (x) => Math.round(x - cx);
    const ty = (y) => Math.round(y - cy);
    // barriers
    for (const b of g.data.map.BARRIERS || []) {
      // an `unseen` barrier is shown by its place's own art (day 5: the pier's bare posts in the water), not by bushes
      if (m.done.has(b.until) || b.unseen) continue;
      this._bushes(ctx, tx(b.rect[0] * T), ty(b.rect[1] * T), b.rect[2] * T, b.rect[3] * T, (c) => shade(c, time, L, b.rect[0] * T, b.rect[1] * T));
    }
    // things and places, people, the two leads: sorted by the y of their feet
    const drawables = [];
    for (const o of m.objects.values()) {
      if (!o.visible || o.heldBy) continue;
      if (o.hidden && !this._o.showHidden) {
        drawables.push({ y: o.y + o.h, draw: () => {
          ctx.fillStyle = shade('#f0a0c0', time, L, o.x, o.y);
          ctx.fillRect(tx(o.x + 2), ty(o.y + 3), 3, 3);
          ctx.fillStyle = shade('#4a8a3a', time, L, o.x, o.y);
          ctx.fillRect(tx(o.x + 3), ty(o.y + 6), 1, 2);
        } });
        continue;
      }
      const art = objectFrame(o, g);
      if (art && art.bake) continue;
      if (art) {
        const at = this._artAt(o, art);
        drawables.push({ y: o.y + o.h, rect: { x: at.x, y: at.y, w: art.sprite.w, h: art.sprite.h }, draw: () => this._sprite(ctx, art.sprite, at.x, at.y, tx, ty) });
        continue;
      }
      drawables.push({ y: o.y + o.h, rect: { x: Math.round(o.x), y: Math.round(o.y), w: o.w, h: o.h }, draw: () => this._drawObject(ctx, g, o, tx, ty) });
    }
    for (const p of m.people.values()) {
      if (!p.visible) continue;
      drawables.push({ y: p.y, id: p.id, rect: this._actorRect(g, p.id, p), draw: () => this._actor(ctx, g, p.id, p, p.color, p.name.replace('the ', ''), tx, ty) });
    }
    // a carried thing is drawn with its carrier, so whatever stands in front of the carrier is in front of it too
    const s = m.stefy;
    drawables.push({ y: s.y, id: 'stefy', rect: this._actorRect(g, 'stefy', s), draw: () => {
      this._actor(ctx, g, 'stefy', s, COLORS.stefy, 'Stefy', tx, ty, s.sit);
      if (s.carrying) this._carried(ctx, m.objects.get(s.carrying), s, tx, ty, 'stefy');
    } });
    const k = m.mikkel;
    if (k.present) {
      drawables.push({ y: k.y, id: 'mikkel', rect: this._actorRect(g, 'mikkel', k), draw: () => {
        this._actor(ctx, g, 'mikkel', k, COLORS.mikkel, 'Mikkel', tx, ty, false, k);
        if (k.carrying) this._carried(ctx, m.objects.get(k.carrying), k, tx, ty, 'mikkel');
      } });
    }
    // the target's outline: drawn just after the target in the feet order, so whoever stands in front of it (Stefy at
    // the bench) stays over its outline; a zone is ground, under everyone
    const tgt = g.targeting.target;
    if (tgt && !g.modal && !g.dusk.active) {
      const b = boxOf(m, tgt);
      // a board taller than its box (the sign): the outline goes round the board, not through its letters
      const up = (tgt.type === 'obj' && m.objects.get(tgt.id)?.outlineUp) || 0;
      const feetY = tgt.type === 'zone' ? -Infinity : tgt.type === 'obj' ? b && b.y + b.h : tgt.type === 'mikkel' ? k.y : m.people.get(tgt.id)?.y;
      if (b) drawables.push({ y: (feetY ?? b.y + b.h) + 0.001, outline: true, draw: () => outline(ctx, { x: b.x - cx, y: b.y - cy - up, w: b.w, h: b.h + up }, g.t, tgt.type === 'zone') });
    }
    const bodies = Object.fromEntries(drawables.filter(d => d.id).map(d => [d.id, d.rect]));
    this.bodyRects = Object.values(bodies);
    this.stefyRect = bodies.stefy || null;
    const over = this._overPlaces(g, ctx, drawables, tx, ty);
    this.overPlaces = over.map(d => ({ id: d.over, y: d.y, rects: d.rects }));
    drawables.push(...over);
    drawables.sort((a, b) => a.y - b.y);
    // the order the actors and the outline were drawn in (read by the dev gate)
    this.drawn = drawables.filter(d => d.id || d.outline).map(d => d.id || 'outline');
    for (const d of drawables) d.draw();
    // an open disaster's scene piece (its prop or effect) at the actor or the thing it moved
    for (const d of g.jobs.disasters) this._disasterArt(ctx, g, d, tx, ty);
    for (const f of g.features) f.renderWorld?.(ctx, g, tx, ty);
    // the sit spot glows softly once; the porch glows at dusk
    if (g.glow && g.t < g.glow.until) this._glow(ctx, m.objects.get(g.glow.id), tx, ty, g.t);
    if (g.dusk.phase === 'toPorch') this._glow(ctx, m.objects.get(g.porchId), tx, ty, g.t);
    // a ring that her reply would have cut (the phone call) still answers: a short ding over the bell
    const ding = g.toyAt && g.t - g.toyAt.t < 0.7 ? m.objects.get(g.toyAt.id) : null;
    if (ding) drawText(ctx, 'Ding!', Math.max(2, tx(ding.x + ding.w / 2) - 12), Math.max(20, ty(ding.y) - 12 - Math.floor((g.t - g.toyAt.t) * 8)), '#ffffff');
    for (const f of g.features) f.renderOver?.(ctx, g, tx, ty);
    // the moon's disc at night, screen-anchored (plan 2.3), over the torch's dark (blind D8: a grey blob under it)
    const moon = time === 'night' && !g.clouded ? getArt('scene:moon') : null;
    const moonCanvas = moon && spriteCanvas(moon.frames[0]);
    if (moonCanvas) ctx.drawImage(moonCanvas, moon.screen[0] - moon.anchor[0], moon.screen[1] - moon.anchor[1]);
    // the festa (day 7) is a mode of the camp, not a scene: his fireworks over the cove once lit, the sky's over the lookout
    if (g.festa) this._festa(ctx, g, tx, ty);
    // the screen's own boxes over the night's dark (blind D8: the hint banner under the dark, the moon over the banner)
    this.iconBoxes = [];
    if (moonCanvas) this.iconBoxes.push({ x: moon.screen[0] - moon.anchor[0], y: moon.screen[1] - moon.anchor[1], w: moonCanvas.width, h: moonCanvas.height, what: 'moon' });
    // a fight's goal banner is screen-fixed: bubbles and the hint banner keep off it
    for (const f of g.features) {
      const b = f.screenBox?.(g);
      if (b) this.iconBoxes.push(b);
    }
    const curB = g.bub.current;
    // the held "this?": on the thing, or its order's icon over his head; while he talks it rides on top of his bubble, so
    // the bubble can keep to his head (drawn after the bubble then)
    // (a "this?" alone sits on the thing itself, where it still lies: blind D8 read it over him as "he carries it")
    // (live state only: the day-end recap and the bench frames are flashbacks, sitting 20 W22)
    const iconOnBubble = k.present && k.order && curB?.speaker === 'M' && !curB.at;
    if (k.present && (k.held || k.order) && !iconOnBubble && !g.dusk.active) this._thisIcon(ctx, g, tx, ty);
    if (g.hints.icons && !g.dusk.active) this._hintIcons(ctx, g, tx, ty);
    // the speech bubble first, as before: it keeps to its speaker. Then the in-world key hints (none once the day winds
    // down: dusk, the porch and the end card), newest first, each shifted off the bubble, the icons and one another or
    // left out; with the bubble and the hint icons never more than MAX_FLOATS boxes float over the world
    this._bubbles(ctx, g, tx, ty, tgt);
    const bb = this.bubbleBox;
    if (iconOnBubble && !g.dusk.active) this._thisIcon(ctx, g, tx, ty, bb && !this.bubbleEdge ? bb : null, g.day.day >= 2 && bb && this.bubbleEdge ? bb : null);
    this.floatBoxes = [...(bb ? [{ ...bb, what: 'bubble' }] : []), ...this.iconBoxes.filter(b => b.what === 'hint')];
    const taken = [...(bb ? [bb] : []), ...this.iconBoxes];
    const clash = (b) => taken.some(a => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h);
    // a key hint also keeps off the people's faces and bodies and the outlined target (a pitch is ground: not avoided)
    const scr = (r) => ({ x: tx(r.x), y: ty(r.y), w: r.w, h: r.h });
    const tb0 = tgt && tgt.type !== 'zone' ? boxOf(m, tgt) : null;
    const tUp = (tgt?.type === 'obj' && m.objects.get(tgt.id)?.outlineUp) || 0;
    const tb = tb0 && { ...tb0, y: tb0.y - tUp, h: tb0.h + tUp };
    // (a board taller than its box, the sign, keeps its whole height clear of them)
    const boards = [...m.objects.values()].filter(o => o.outlineUp && o.visible).map(o => scr({ x: o.x, y: o.y - o.outlineUp, w: o.w, h: o.h + o.outlineUp }));
    const avoid = [...Object.values(bodies).map(scr), ...(tb ? [scr(tb)] : []), ...boards];
    const covers = (b) => avoid.some(a => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h);
    const bodyBoxes = Object.values(bodies).map(scr);
    const coversBody = (b) => bodyBoxes.some(a => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h);
    const edge = g.edgeAt !== undefined && g.edgeAt !== null && g.t - g.edgeAt < EDGE_SHOW_S ? [{ id: 'edge', text: g.edgeText || 'no way through', on: 'S' }] : [];
    for (const h of (g.dusk.active || g.finished ? [] : [...g.keyHints.list(), ...edge]).reverse()) {
      if (this.floatBoxes.length >= MAX_FLOATS) break;
      // `Space: talk to Mikkel` would contradict the bar while Space does something else (blind D8: beside "Space: put down")
      if (h.id === 'talk' && ((tgt && tgt.type !== 'mikkel') || keybarModel(g, tgt).some(i => i.key === 'Space' && i.text !== 'talk to Mikkel'))) continue;
      // any "Space: x" chip likewise, while the bar's Space does something else (blind D9-full-03: "Space: check in" over
      // Joel beside the bar's "Space: talk to Mikkel")
      const chipSpace = /^Space: (.+)$/.exec(h.text);
      const barSpace = chipSpace && keybarModel(g, tgt).filter(i => i.key === 'Space');
      if (barSpace?.length && !barSpace.some(i => i.text.startsWith(chipSpace[1]))) continue;
      // the key bar already says Q
      if (h.id === 'q' && keybarModel(g, tgt).some(i => i.key === 'Q')) continue;
      // a hint that belongs to someone's spot (day 2's "both at once" by the guest waiting) only while she is near them
      if ('near' in h) {
        const p = h.near && m.people.get(h.near);
        if (!p?.visible || Math.hypot(p.x - s.x, p.y - s.y) >= HINT_NEAR_PX) continue;
      }
      const head = (id, a) => ({ x: a.x, y: Math.min(a.y - a.h - 16, bodies[id] ? bodies[id].y - 13 : Infinity) });
      const at = h.on === 'S' ? head('stefy', s) : h.on === 'M' ? (k.present ? head('mikkel', k) : null) : m.people.get(h.on) ? (() => {
        // a guest: over their head while they are in view (a check-in)
        const p = m.people.get(h.on);
        return p.visible && Math.hypot(p.x - s.x, p.y - s.y) < HINT_NEAR_PX ? head(h.on, p) : null;
      })() : (() => {
        const o = m.objects.get(h.on);
        // far from her the chip would only be pinned to a screen edge, away from what it names: it waits until she is near
        return o && o.visible && !o.heldBy && Math.hypot(o.x + o.w / 2 - s.x, o.y + o.h / 2 - s.y) < HINT_NEAR_PX ? { x: o.x + o.w / 2, y: o.y - 14 } : null;
      })();
      if (!at) continue;
      // a chip for a thing out of view would be clamped to the edge over empty ground
      if (h.on !== 'S' && h.on !== 'M' && (tx(at.x) < 0 || tx(at.x) > 320 || ty(at.y) < 0 || ty(at.y) > 180)) continue;
      const w = textWidth(h.text) + 6;
      const side = w / 2 + 14;
      const spots = [[0, 0], [0, -14], [0, 14], [0, -28], [0, 28], [-side, 0], [side, 0], [-side, -14], [side, -14], [0, 42], [-side * 1.6, 14],
        [side * 1.6, 14], [-side * 1.6, -14], [side * 1.6, -14], [0, -42]];
      // always whole on screen, under the To-do row
      const keep = (b) => ({ ...b, x: Math.max(2, Math.min(318 - w, b.x)), y: Math.max(20, Math.min(152, b.y)) });
      // a guest's chip stays by their head, never pushed far off over empty ground (blind D9-full-03)
      const cands = (m.people.get(h.on) ? spots.slice(0, 7) : spots).map(([dx, dy]) => keep({ x: tx(at.x - w / 2 + dx), y: ty(at.y) + dy, w, h: 12, what: 'key' }));
      const box = cands.find(b => !clash(b) && !covers(b)) || cands.find(b => !clash(b) && !coversBody(b)) || cands.slice(0, 5).find(b => !clash(b));
      if (!box) continue;
      taken.push(box);
      this.floatBoxes.push(box);
      uiBox(ctx, 'key', box.x, box.y, w, 12, COLORS.key, COLORS.uiDark);
      drawText(ctx, h.text, box.x + 3, box.y + 1, getArt('ui:key') ? INK_LIGHT.text : '#ffffff');
    }
    this._areaTag(ctx, g);
    this._hud(ctx, g);
    this._modal(ctx, g);
  }

  /** The area's name for a moment as she walks into it, so the hints' places can be found (blind D8: "main path", "gate"). */
  _areaTag(ctx, g) {
    const m = g.m;
    const id = areaAt(m, m.stefy.x, m.stefy.y);
    const a = id && m.map.AREAS.find(x => x.id === id);
    const named = a && a.n !== undefined ? id : null;
    if (named && named !== this._areaNow) {
      // (not the area she starts the day in: only a walk into one names it)
      this._areaShowAt = this._areaNow === undefined ? null : g.t;
      this._areaNow = named;
    }
    this._areaRect = null;
    if (this._areaShowAt === null || this._areaShowAt === undefined || g.t - this._areaShowAt > AREA_SHOW_S || g.dusk.active) return;
    const text = areaName(m, this._areaNow).replace(/^the /, '');
    // a plate like the HUD's, so it reads as screen text and not as a sign on whatever lies at the corner
    const tw = textWidth(text);
    let x = 318 - tw - 3;
    // the night moon's disc is a screen box too: the plate sits left of it, never half under it (sitting 18 W14)
    const moon = this.iconBoxes.find(b => b.what === 'moon');
    if (moon && x - 3 < moon.x + moon.w && moon.x < 318 && 20 < moon.y + moon.h && moon.y < 32) x = moon.x - tw - 6;
    this._areaRect = { x: x - 3, y: 20, w: tw + 6, h: 12 };
    uiBox(ctx, 'icon', this._areaRect.x, 20, this._areaRect.w, 12, COLORS.ui, COLORS.uiDark);
    drawText(ctx, text, x, 21, inkOf('icon').text);
  }

  /** A bush row over a barrier's tiles: round blobs of three greens with a dark foot, not a plain box. */
  _bushes(ctx, x, y, w, h, tone) {
    ctx.fillStyle = tone('#1a1218');
    ctx.fillRect(x + 1, y + h - 3, w - 2, 3);
    for (let i = 0; i * 7 < w - 2; i++) {
      const bx = x + 1 + i * 7;
      const top = y + 2 + (i % 2) * 3;
      ctx.fillStyle = tone('#2f6a2c');
      ctx.fillRect(bx, top + 2, 8, h - 6 - (top - y - 2));
      ctx.fillRect(bx + 1, top, 6, 2);
      ctx.fillStyle = tone('#4f8f3a');
      ctx.fillRect(bx + 1, top + 2, 4, 3);
      ctx.fillStyle = tone('#7ab84e');
      ctx.fillRect(bx + 2, top + 3, 2, 1);
    }
  }

  _drawObject(ctx, g, o, tx, ty) {
    const fill = shade(o.tag === 'thing' ? COLORS.thing : COLORS.place, g.time, this._lights, o.x + o.w / 2, o.y + o.h);
    drawBox(ctx, tx(o.x), ty(o.y), o.w, o.h, fill);
    if (o.id === 'sign') {
      const text = g.m.built.has('signC') ? 'C_MPEGGIO GA_A' : '__MPEGGIO GA_A';
      drawText(ctx, text, tx(o.x) + 2, ty(o.y) + 2, COLORS.text);
      return;
    }
    const name = (o.icon || o.name.replace(/^the /, '')).slice(0, 10);
    if (o.w >= 24 || o.tag === 'thing') label(ctx, name, tx(o.x + o.w / 2), ty(o.y + o.h / 2) - 5, COLORS.text);
    if (o.id === 'shower' && !g.m.built.has('showerFixed')) {
      ctx.fillStyle = '#4a90c8';
      ctx.fillRect(tx(o.x + 6 + ((g.t * 20) % 20)), ty(o.y + o.h + 1), 1, 2);
    }
  }

  _drawActor(ctx, x, y, w, h, fill, name, tx, ty, pose, sit, facing) {
    const hh = sit ? h - 6 : h;
    drawBox(ctx, tx(x - w / 2), ty(y - hh), w, hh, fill);
    ctx.fillStyle = '#f2d2b0';
    ctx.fillRect(tx(x - 3), ty(y - hh + 2), 6, 5);
    // greybox facing (his fx/fy): eyes shifted towards it; none when he faces away, up the screen
    if (facing && facing.fy > -0.7) {
      ctx.fillStyle = '#3a2a20';
      ctx.fillRect(tx(x - 1 + Math.round(facing.fx * 2)), ty(y - hh + 3), 2, 1);
    }
    if (pose) {
      const pc = { wrapped: '#ffd68c', stuck: '#3f7a4a', soaked: '#4a90c8', soggy: '#4a90c8', lifted: '#ffffff' }[pose] || '#ffffff';
      ctx.fillStyle = pc;
      for (let i = 0; i < hh; i += 3) ctx.fillRect(tx(x - w / 2 - 1), ty(y - hh + i), w + 2, 1);
    }
    label(ctx, name, tx(x), ty(y - hh - 11), COLORS.uiDark);
  }

  _carried(ctx, o, a, tx, ty, id) {
    if (!o) return;
    const c = this._carriedAt(this.game, id, a, o);
    if (c) {
      this._sprite(ctx, c.art.sprite, c.x, c.y, tx, ty);
      return;
    }
    drawBox(ctx, tx(a.x - o.w / 2), ty(a.y - a.h - o.h + 4), o.w, o.h, COLORS.thing);
  }

  /** A disaster's 'scene:<id>' piece, looped from its start, at its def's actor ('S', 'M') or moved thing / guest id. */
  _disasterArt(ctx, g, d, tx, ty) {
    const art = getArt('scene:' + d.id);
    if (!art?.frames?.length) return;
    const m = g.m;
    const actor = art.on === 'S' ? m.stefy : art.on === 'M' ? (m.mikkel.present ? m.mikkel : null) : m.people.get(art.on);
    const o = actor ? null : m.objects.get(art.on);
    if (actor ? actor.visible === false : !o || !o.visible || o.heldBy) return;
    const s = art.frames[Math.floor(Math.max(0, g.t - d.t) * (art.fps || 6)) % art.frames.length];
    const [ax, ay] = anchorOf(art, s);
    const feet = actor && this._feet(g, actor, this._prev.get(art.on === 'S' ? 'stefy' : art.on === 'M' ? 'mikkel' : art.on)?.along);
    const x = actor ? feet.x - ax : Math.round(o.x + o.w / 2) - ax;
    const y = actor ? feet.y - ay : Math.round(o.y + o.h) - 1 - ay;
    this._sprite(ctx, s, x, y, tx, ty);
  }

  /**
   * The festa's fireworks (day 7): from his light (day7 feature's fireworksT) a burst every FIREWORK_GAP_S over the cove;
   * on the lookout bench at night, smaller ones far off in the sky (screen-anchored). Bubbles and boxes draw after them.
   */
  _festa(ctx, g, tx, ty) {
    const ft = g.features.find(f => f.id === 'day7')?.fireworksT?.(g);
    const art = ft !== null && ft !== undefined ? getArt('scene:fireworks') : null;
    if (!art?.frames?.length) return;
    const ph = g.dusk.phase;
    const far = ph === 'toPorch' || ph === 'join' || ph === 'porch' || ph === 'card' || ph === 'end';
    const n = art.frames.length;
    FIREWORKS.forEach(([wx, wy, sx, sy], i) => {
      const t = ft - i * FIREWORK_GAP_S * 0.37;
      if (t < 0) return;
      const k = Math.floor(((t % FIREWORK_GAP_S) / FIREWORK_GAP_S) * n * 1.6);
      if (k >= n) return;
      const c = spriteCanvas(art.frames[k]);
      if (!c) return;
      const [ax, ay] = anchorOf(art, art.frames[k]);
      if (far) ctx.drawImage(c, sx - ax, sy - ay);
      else {
        const k2 = FIREWORK_NEAR_SCALE;
        ctx.drawImage(c, Math.round(tx(wx * T)) - ax * k2, Math.round(ty(wy * T)) - ay * k2, c.width * k2, c.height * k2);
      }
    });
  }

  _glow(ctx, o, tx, ty, t) {
    if (!o) return;
    const art = getArt('scene:glow');
    if (art?.draw) {
      art.draw(ctx, { x: tx(o.x), y: ty(o.y), w: o.w, h: o.h }, t, o.id);
      return;
    }
    ctx.fillStyle = Math.sin(t * 4) > 0 ? '#ffe9a8' : '#ffd36a';
    const b = { x: tx(o.x) - 3, y: ty(o.y) - 3, w: o.w + 6, h: o.h + 6 };
    ctx.fillRect(b.x, b.y, b.w, 1);
    ctx.fillRect(b.x, b.y + b.h - 1, b.w, 1);
    ctx.fillRect(b.x, b.y, 1, b.h);
    ctx.fillRect(b.x + b.w - 1, b.y, 1, b.h);
  }

  _thisIcon(ctx, g, tx, ty, above = null, edge = null) {
    const k = g.m.mikkel;
    const o = k.order;
    const thing = k.held || o?.thing;
    const thingName = thing ? (g.m.objects.get(thing).icon || 'thing') : null;
    const place = o?.place ? refName(g.m, o.place).replace(/^the /, '') : null;
    // a "this?" with no order yet: marked on the thing where it lies (outline and tag), its slot asking "where?"
    const ob = k.held && !o ? g.m.objects.get(k.held) : null;
    const text = thingName ? (place ? `${thingName} > ${place}` : ob ? `${thingName} > where?` : `${thingName} > `) : place ? `> ${place}` : '';
    if (!text) return;
    const thereLine = g.lines.get('w_there');
    const there = place && thereLine && g.thereAt !== null && g.t - g.thereAt < readTime(thereLine.text) ? thereLine.text + ' ' : '';
    const ic = iconArt(thing && (g.m.objects.get(thing).icon || thing));
    const iw = ic ? ic.w + 2 : 0;
    const w = textWidth(there + text) + (place || ob ? 6 : 16) + iw;
    const x = Math.max(2, Math.min(318 - w, tx((ob ? ob.x + ob.w / 2 : k.x) - w / 2)));
    // on his bubble: above it, or under it when there is no room above (never over its words)
    let y = above ? (above.y - 14 >= 20 ? above.y - 14 : above.y + above.h + 2) : Math.max(20, ob ? ty(ob.y) - 15 : ty(k.y - k.h - 26));
    if (ob) {
      ctx.fillStyle = inkOf('icon').key;
      const bx = tx(ob.x) - 1;
      const by = ty(ob.y) - 1;
      ctx.fillRect(bx, by, ob.w + 2, 1);
      ctx.fillRect(bx, by + ob.h + 1, ob.w + 2, 1);
      ctx.fillRect(bx, by, 1, ob.h + 2);
      ctx.fillRect(bx + ob.w + 1, by, 1, ob.h + 2);
    }
    // day 2 on: his bubble at the screen edge (him off screen) and the icon clamp to the same edge: the icon goes under it
    if (edge && x < edge.x + edge.w && edge.x < x + w && y < edge.y + edge.h && edge.y < y + 12) y = edge.y + edge.h + 14 <= 180 ? edge.y + edge.h + 2 : edge.y - 14;
    // and off the bodies (blind D9-full-02: "Tent > where?" over Stefy) and the area's name (D9-full-03: "Hamoleanderhpatt?")
    const ar = this._areaRect;
    const over = (r, yy) => x < tx(r.x) + r.w && tx(r.x) < x + w && yy < ty(r.y) + r.h && ty(r.y) < yy + 12;
    const hits = (yy) => (this.bodyRects || []).some(r => over(r, yy))
      || this.iconBoxes.some(b => b.what === 'hint' && x < b.x + b.w && b.x < x + w && yy < b.y + b.h && b.y < yy + 12)
      || (!!ar && x < ar.x + ar.w && ar.x < x + w && yy < ar.y + ar.h && ar.y < yy + 12);
    if (hits(y)) {
      const alts = (above ? [above.y - 14, above.y + above.h + 2, above.y - 28, above.y + above.h + 16, above.y + above.h + 30] : [y - 14, y - 28, y + 14, y + 28])
        .filter(yy => yy >= 20 && yy <= 166);
      // in a crowd, at least never on her (the one the player watches)
      const hers = (yy) => !!this.stefyRect && over(this.stefyRect, yy);
      y = alts.find(yy => !hits(yy)) ?? (hers(y) ? alts.find(yy => !hers(yy)) : undefined) ?? y;
    }
    const refused = g.refusedAt !== undefined && g.refusedAt !== null && g.t - g.refusedAt < 1 && !place;
    const ink = inkOf('icon');
    uiBox(ctx, 'icon', x, y, w, 12, refused ? '#f0c0c0' : COLORS.ui, COLORS.uiDark);
    if (ic) drawIcon(ctx, g.m.objects.get(thing).icon || thing, x + 3, y + Math.floor((12 - ic.h) / 2));
    drawText(ctx, there + text, x + 3 + iw, y + 1, ink.text);
    this.iconBoxes.push({ x, y, w, h: 12, what: 'this' });
    // his work on the step: a bar under the icon fills while he does it
    if (o && o.phase === 'doing' && o.total) {
      ctx.fillStyle = ink.key;
      ctx.fillRect(x + 1, y + 12, Math.round((w - 2) * Math.min(1, 1 - o.t / o.total)), 2);
    }
    if (!place && !ob) {
      // the empty slot waits for a place; it shakes once when the place she picked was refused
      const shake = refused ? Math.round(Math.sin(g.t * 40) * 2) : 0;
      ctx.fillStyle = Math.sin(g.t * 8) > 0 ? ink.key : ink === INK_LIGHT ? ink.text : COLORS.uiDark;
      ctx.fillRect(x + w - 10 + shake, y + 3, 7, 6);
    }
  }

  _hintIcons(ctx, g, tx, ty) {
    const k = g.m.mikkel;
    const ic = g.hints.icons;
    const thing = ic.thing ? (g.m.objects.get(ic.thing)?.icon || ic.thing) : '';
    const place = refName(g.m, g.m.zones.has(ic.place) ? { type: 'zone', id: ic.place } : g.m.people.has(ic.place) ? { type: 'person', id: ic.place } : { type: 'obj', id: ic.place }).replace(/^the /, '');
    // the banner names the goal and who does it; the key bar alone names keys (blind D8: "E: boulder" beside "E: put here")
    const next = ic.who === 'M' ? 'Next for Mikkel: ' : 'Next: ';
    // a thing already in someone's hands is not named again; what is off screen says which way it lies
    const inHand = !!ic.thing && [k.held, k.carrying, g.m.stefy.carrying].includes(ic.thing);
    const way = (ref, nv = 3) => {
      const b = boxOf(g.m, ref);
      if (!b) return '';
      const sx = tx(b.x + b.w / 2);
      const sy = ty(b.y + b.h / 2);
      if (sx >= 4 && sx <= 316 && sy >= 20 && sy <= 176) return '';
      // off screen: the true way from her, by the nearest of eight directions (blind d3-3: due west read "up-left"), and
      // the area it lies in (blind d4-1: a compass word alone sent her round in circles)
      const where = areaAt(g.m, b.x + b.w / 2, b.y + b.h - 1);
      const trail = g.day.nightShift && /^(fluff|tomBasket)/.test(ic.place);
      // every day says the walk, not only its first leg (blind D9-full-01: "Ladder (left, showers)" read as "the showers
      // are left"; the walk went left, then up the main path, past reception)
      const route = !trail ? this._hintRoute(g, ref, b) : null;
      // the fluff trail's banner names the area only: a direction word flipped with every step she took (blind d6-1e)
      if (trail && where) return ` (${areaName(g.m, where).replace(/^the /, '')})`;
      // (nv 0 leaves out the areas it crosses, nv -1 the area it ends in too: a banner is shortened, never clipped, sitting 21 W24)
      if (route) return ` (${route.dir}${route.vias.length && nv > 0 ? ` first, via ${route.vias.slice(0, nv).join(', ')}${route.vias.length > nv ? ', ...' : ''}` : ''}${where && nv >= 0 ? `, to ${areaName(g.m, where).replace(/^the /, '')}` : ''})`;
      return ` (${this._wayWord(g, ref)}${where && nv >= 0 ? `, ${areaName(g.m, where).replace(/^the /, '')}` : ''})`;
    };
    const placeRef = g.m.zones.has(ic.place) ? { type: 'zone', id: ic.place } : g.m.people.has(ic.place) ? { type: 'person', id: ic.place } : { type: 'obj', id: ic.place };
    // a place on screen with nothing to fetch first carries the banner itself (blind d5-1b: "E: Liiv's tent" hung over
    // Mikkel, nowhere near the tent; L1-b1-1b: "E: string lights" over him at the counter, not over the lights' pole)
    const pb = !ic.porch && ic.step?.kind !== 'carry' && (!thing || inHand) ? boxOf(g.m, placeRef) : null;
    const over = pb && way(placeRef) === '' ? pb : null;
    const benchWayN = (nv) => (ic.porch ? way({ type: 'obj', id: g.porchId }, nv) : '');
    const benchWay = benchWayN(3);
    // the bench off screen: the banner says the walk there and is no Space prompt of its own (blind d5-1d: it stood
    // beside "Space: look at sign" with no bench in view; D9-full-03: day 1's bench was off screen, "sit on" said no way)
    const build = (nv) => {
      const bw = benchWayN(nv);
      return ic.porch ? (bw ? `Walk to the glowing bench${bw}` : 'Next: sit on the glowing bench') : ic.step?.hold ? `Next for Mikkel: ${place}${way(placeRef, nv)}, then you peg it`
        // day 5's carry together: he takes one end of the big thing, then it goes on its place
        : ic.step?.kind === 'carry' && !inHand ? `Next: ${thing}${way({ type: 'obj', id: ic.thing }, nv)} together, then ${place}`
        : thing && !inHand ? `${next}${thing}${way({ type: 'obj', id: ic.thing }, nv)}, then ${place}`
          : `${next}${place}${way(placeRef, nv)}`;
    };
    // the whole way when it fits, else fewer of the areas it crosses
    const text = [3, 2, 1, 0, -1].map(build).find(tx0 => textWidth(tx0) + 6 <= 312) ?? build(-1);
    const w = Math.min(312, textWidth(text) + 6);
    // the night's last step hangs over the bench itself, not over Mikkel (blind d4-2d: it sat at the door he stood by)
    const bench = ic.porch && !benchWay ? g.m.objects.get(g.porchId) : null;
    const at = bench ? { x: bench.x + bench.w / 2, y: bench.y, h: -10 } : over ? { x: over.x + over.w / 2, y: over.y, h: -10 }
      : benchWay ? g.m.stefy : k.present ? k : g.m.stefy;
    const hx = Math.max(2, Math.min(318 - w, tx(at.x - w / 2)));
    // the banner keeps off the bubble up now (blind d4-1: Mikkel's line covered it): higher, else below him
    const bub = this.bubbleBox;
    const clash = (y) => (bub && hx < bub.x + bub.w && bub.x < hx + w && y < bub.y + bub.h && bub.y < y + 12)
      // and off the "this?" tag (blind D9-full-05: two "Parasol > ..." texts drawn over each other)
      || this.iconBoxes.some(b => b.what === 'this' && hx < b.x + b.w && b.x < hx + w && y < b.y + b.h && b.y < y + 12)
      // and off the moon's disc (sitting 16: half the moon under the banner's end)
      || this.iconBoxes.some(b => b.what === 'moon' && hx < b.x + b.w && b.x < hx + w && y < b.y + b.h && b.y < y + 12)
      // and off the area's name (blind D9-full-05: "sit on the glowing bench" over "oleander path")
      || (!!this._areaRect && hx < this._areaRect.x + this._areaRect.w && this._areaRect.x < hx + w && y < this._areaRect.y + this._areaRect.h && this._areaRect.y < y + 12);
    const hy0 = Math.max(20, ty(at.y - at.h - 40));
    // and off the thing and the place it names (blind D9-full-06: "Guanciale, then stove" over the stove)
    const named = [placeRef, ...(thing && !inHand ? [{ type: 'obj', id: ic.thing }] : [])].map(r => boxOf(g.m, r)).filter(Boolean);
    const onNamed = (y) => named.some(b => hx < tx(b.x + b.w) && tx(b.x) < hx + w && y < ty(b.y + b.h) && ty(b.y) < y + 12);
    // and off the actors (blind D8: on Stefy's or Mikkel's head)
    const onBody = (y) => (this.bodyRects || []).some(r => hx < tx(r.x) + r.w && tx(r.x) < hx + w && y < ty(r.y) + r.h && ty(r.y) < y + 12);
    const ys = [hy0, hy0 - 14, ty(at.y) + 8, hy0 + 14, hy0 - 28, hy0 + 28].filter(y => y >= 20 && y <= 160 && !clash(y));
    const hy = ys.find(y => !onBody(y) && !onNamed(y)) ?? ys.find(y => !onBody(y)) ?? ys[0] ?? hy0;
    uiBox(ctx, 'hint', hx, hy, w, 12, '#ffe9a8', COLORS.uiDark);
    this.iconBoxes.push({ x: hx, y: hy, w, h: 12, what: 'hint' });
    // the banner's text, read by the dev gate
    this.hintUi = { text, w };
    drawText(ctx, text, hx + 3, hy + 1, inkOf('hint').text);
  }

  /** The way word to a ref (core wayTo, as the HUD arrow), kept while the way turns by one step (blind d7-1d: up, up-right, up-left, left on one walk). */
  _wayWord(g, ref, leg = null) {
    const v = leg || firstLeg(g, ref);
    const ix = DIRS.indexOf(dirWord(v.dx, v.dy));
    const was = this._routeDir?.ref === `${ref.type}:${ref.id}` ? this._routeDir.ix : -1;
    const keep = !leg && was >= 0 && Math.min((ix - was + 8) % 8, (was - ix + 8) % 8) <= 1;
    const dix = keep ? was : ix;
    this._routeDir = { ref: `${ref.type}:${ref.id}`, ix: dix };
    return DIRS[dix];
  }

  /**
   * The walk to a hint's place: the way of its first leg and the first other area it crosses, or null (blind
   * d5-1a: "up-right" from the bar was the straight way, into a walled corner; the walk goes up, via reception). Cached
   * per place, her 16 px cell and the mask.
   */
  _hintRoute(g, ref, b) {
    const m = g.m;
    const s = m.stefy;
    const key = `${ref.type}:${ref.id}:${Math.floor(s.x / 16)}:${Math.floor(s.y / 16)}:${m.maskVersion}`;
    if (this._route?.key === key) return this._route.val;
    let val = null;
    const goal = standPoint(m, ref, false);
    const path = goal && findPath(m.mask, s, goal);
    if (path?.length) {
      const skip = [areaAt(m, s.x, s.y), areaAt(m, b.x + b.w / 2, b.y + b.h - 1)];
      // every area the walk crosses, in order (blind d7-1c: the first one alone, "via lower pitches", led to a dead end)
      const vias = [];
      let px = s.x;
      let py = s.y;
      for (const p of path) {
        const n = Math.max(1, Math.ceil(Math.hypot(p.x - px, p.y - py) / 8));
        for (let i = 1; i <= n; i++) {
          const a = areaAt(m, px + ((p.x - px) * i) / n, py + ((p.y - py) * i) / n);
          if (a && !skip.includes(a) && !vias.includes(a)) vias.push(a);
        }
        px = p.x;
        py = p.y;
      }
      // the direction word is the walk's first leg of 24 px or more, not the straight line (blind D9-full-10: "up-left, via reception")
      const p1 = legPoint(m, s, path);
      val = { dir: this._wayWord(g, ref, { dx: p1.x - s.x, dy: p1.y - s.y }), via: vias.length ? areaName(m, vias[0]).replace(/^the /, '') : null, vias: vias.map(a => areaName(m, a).replace(/^the /, '')) };
    }
    this._route = { key, val };
    return val;
  }

  /**
   * The one bubble: above the speaker, then shifted sideways, raised, or beside the head; never over anyone's face, the
   * outlined target, the "this?" and hint icons, or the thing the line is about (the dusk pan's stop). If every place is
   * taken, the one that covers least of them.
   */
  _bubbles(ctx, g, tx, ty, tgt) {
    const cur = g.bub.current;
    this.bubbleBox = null;
    this.bubbleHits = [];
    if (!cur) return;
    const m = g.m;
    const sp = cur.speaker === 'S' ? m.stefy : cur.speaker === 'M' ? m.mikkel : m.people.get(cur.speaker);
    // a line about a thing points at its top edge and keeps off it
    const about = cur.at?.about ? boxOf(m, cur.at.about) : null;
    const anchor = about ? { x: about.x + about.w / 2, y: about.y } : cur.at
      || (sp && (sp.present !== false) ? { x: sp.x, y: sp.y - (sp.h || 20) } : { x: m.stefy.x, y: m.stefy.y - 20 });
    // the speaker's face at the bubble's left edge (Round 16 E: who is speaking), when there is art for it
    const faceId = FACE_OF[cur.line.who] || cur.line.who;
    const face = getArt('icon:face-' + faceId) ? faceId : null;
    // every line names its speaker: a guest always (blind d3-3: Ricky's and Tom's first lines read as nobody's), Stefy and
    // Mikkel when they speak from out of view
    const offView = !cur.at && sp && (tx(anchor.x) < 0 || tx(anchor.x) > 320 || ty(anchor.y) < 0 || ty(anchor.y) > 180);
    const who = cur.line.who === 'S' ? 'Stefy' : cur.line.who === 'M' ? 'Mikkel' : m.people.get(cur.line.who)?.name;
    const named = who && !cur.hint && (offView || (cur.line.who !== 'S' && cur.line.who !== 'M'));
    const text = cur.line.text;
    const nameTag = named ? who.replace(/^the /, 'The ') : null;
    const { w, h } = bubbleSize(text, face);
    const heads = [m.stefy, m.mikkel.present ? m.mikkel : null, ...m.people.values()].filter(a => a && a.visible !== false)
      .map(a => ({ x: tx(a.x - 6), y: ty(a.y - (a.h || 20)), w: 12, h: 10 }));
    const tb = tgt ? boxOf(m, tgt) : null;
    const icons = this.iconBoxes || [];
    const avoid = [...heads, ...icons, ...(tb ? [{ x: tx(tb.x), y: ty(tb.y), w: tb.w, h: tb.h, what: 'target' }] : []),
      ...(about ? [{ x: tx(about.x), y: ty(about.y), w: about.w, h: about.h, what: 'about' }] : [])];
    const ax = tx(anchor.x);
    const ay = ty(anchor.y);
    const overOf = (c, a) => Math.max(0, Math.min(c.x + w, a.x + a.w) - Math.max(c.x, a.x)) * Math.max(0, Math.min(c.y + h, a.y + a.h) - Math.max(c.y, a.y));
    // a needed line from a speaker out of view (flavour waits for them, bubbles.js): at the screen's edge nearest them,
    // with a small arrow that points their way, never a tail to nowhere; slid along that edge off her and his heads, the
    // icons and the target (it keeps its spot while that stays free)
    if (!cur.at && sp && (ax < 0 || ax > 320 || ay < 0 || ay > 180)) {
      // 8 px of gutter at the sides: the arrow stays on screen
      const clampE = (c) => ({ x: Math.max(8, Math.min(312 - w, Math.round(c.x))), y: Math.max(22, Math.min(150 - h, Math.round(c.y))) });
      const home = clampE({ x: ax - w / 2, y: ay - h - 4 });
      const covers = (c) => avoid.reduce((n, a) => n + overOf(c, a), 0);
      const side = ax < 0 || ax > 320;
      // where the arrow's tip lands for a bubble at c, and whether that is up among the To do chips (their own arrowheads)
      const tipOf = (c) => {
        const ang = Math.atan2(ay - (c.y + h / 2), ax - (c.x + w / 2));
        const r = Math.min(Math.abs((w / 2 + 5) / (Math.cos(ang) || 1e-6)), Math.abs((h / 2 + 5) / (Math.sin(ang) || 1e-6)));
        const px = Math.max(9, Math.min(311, Math.round(c.x + w / 2 + Math.cos(ang) * r)));
        const py = Math.max(9, Math.min(171, Math.round(c.y + h / 2 + Math.sin(ang) * r)));
        return { ang, px, py, chips: py < 24 && px < (this._facesRight || 0) + 6 };
      };
      const slide = [0, -24, 24, -48, 48, -72, 72, -96, 96, -130, 130, -170, 170];
      const keep = this._edgeAt?.item === cur && !covers(this._edgeAt.c) && !tipOf(this._edgeAt.c).chips ? this._edgeAt.c : null;
      const cands = slide.map(d => clampE(side ? { x: home.x, y: home.y + d } : { x: home.x + d, y: home.y }));
      // a spot clear of the heads and icons whose arrow points at the speaker from outside the chips; failing that one
      // whose arrow turns out of the bubble's side; failing that the one that covers least
      const c = keep || cands.find(k => !covers(k) && !tipOf(k).chips) || cands.find(k => !covers(k)) || cands.reduce((b, k) => (covers(k) < covers(b) ? k : b));
      this._edgeAt = { item: cur, c };
      this._bubPin = null;
      this.bubbleBox = bubble(ctx, text, c.x, c.y, undefined, undefined, face, !!cur.hint);
      this._nameTag(ctx, nameTag, this.bubbleBox);
      this.bubbleEdge = true;
      this.bubbleHits = avoid.filter(a => overOf(c, a) > 0).map(a => a.what || 'head');
      const { ang, px, py, chips } = tipOf(c);
      // a tip up among the To do chips would hide: it points out of the bubble's side instead (only when no spot avoids it)
      if (chips) {
        const left = Math.cos(ang) < 0 || c.x + w + 9 > 318;
        // leaning toward the speaker, up to 45 degrees off the side, so it does not point at nothing
        const lean = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, Math.asin(Math.sin(ang))));
        this.bubbleArrow = { x: left ? c.x - 5 : c.x + w + 5, y: Math.round(c.y + h / 2), ang: left ? Math.PI - lean : lean };
        arrowTri(ctx, this.bubbleArrow.x, this.bubbleArrow.y, this.bubbleArrow.ang, 1);
        return;
      }
      // a solid triangle with a dark rim, tip toward the speaker, base on the bubble edge
      this.bubbleArrow = { x: px, y: py, ang };
      arrowTri(ctx, px, py, ang, 1);
      return;
    }
    this.bubbleEdge = false;
    this.bubbleArrow = null;
    // pinned: the spot is chosen once per bubble as an offset from the speaker, and follows the speaker on a loose leash
    // (it stays put through small wobbles); it is chosen again only when it would cover something or its size changed
    let pin = this._bubPin;
    if (!pin || pin.item !== cur || pin.w !== w || pin.h !== h) {
      pin = this._bubPin = { item: cur, w, h, lx: ax, ly: ay, off: null, at: pin && pin.item === cur ? pin.at : null };
    }
    const leash = (v, to) => (Math.abs(to - v) <= BUBBLE_LEASH_PX ? v : to - Math.sign(to - v) * BUBBLE_LEASH_PX);
    pin.lx = leash(pin.lx, ax);
    pin.ly = leash(pin.ly, ay);
    const lx = pin.lx;
    const ly = pin.ly;
    const clamp = (c) => ({ x: Math.max(2, Math.min(318 - w, Math.round(c.x))), y: Math.max(22, Math.min(150 - h, Math.round(c.y))) });
    const over = (c, a) => Math.max(0, Math.min(c.x + w, a.x + a.w) - Math.max(c.x, a.x)) * Math.max(0, Math.min(c.y + h, a.y + a.h) - Math.max(c.y, a.y));
    const hit = (c) => avoid.some(a => over(c, a) > 0);
    // how far a spot on screen is from the speaker's head (0 on it, 4 just above it); higher up counts half, as a bubble
    // straight above still reads as his, and beside the head is where a companion's head walks into it
    const gap = (c) => Math.hypot(Math.max(c.x - lx, 0, lx - (c.x + w)), Math.max(c.y - ly, 0) + Math.max(0, ly - (c.y + h)) / 2);
    const candidates = () => {
      // offsets from the speaker's head: close above it first, then beside it, then further out
      const offs = [];
      for (const dy of [0, -10, -20]) for (const dx of [0, -20, 20, -40, 40]) offs.push({ x: -w / 2 + dx, y: -h - 4 + dy });
      offs.push({ x: 10, y: -4 }, { x: -w - 10, y: -4 });
      for (const dy of [-34, -48]) for (const dx of [0, -40, 40, -80, 80]) offs.push({ x: -w / 2 + dx, y: -h - 4 + dy });
      for (const dx of [0, -40, 40, -80, 80]) offs.push({ x: -w / 2 + dx, y: 30 });
      const cands = offs.map(o => ({ off: o, c: clamp({ x: lx + o.x, y: ly + o.y }) }));
      // anywhere on screen (a speaker off-screen or boxed in): the top band first
      for (const y of [16, 30, 44, 58, 110, 130]) for (const x of [2, 82, 162, 318 - w]) cands.push({ off: { x: x - lx, y: y - ly }, c: { x, y } });
      return cands;
    };
    // a pick stays near the speaker first, then near where the bubble was, so it detaches and moves as little as it can
    const cost = (k) => gap(k.c) + (pin.at ? 0.5 * Math.hypot(k.c.x - pin.at.x, k.c.y - pin.at.y) : 0);
    const nearest = (list) => list.reduce((b, k) => (cost(k) < cost(b) ? k : b));
    let pick = pin.off ? clamp({ x: lx + pin.off.x, y: ly + pin.off.y }) : null;
    this.bubbleCovers = false;
    if (!pick || hit(pick)) {
      pin.homeAt = null;
      const cands = candidates();
      const free = cands.filter(k => !hit(k.c));
      let best;
      if (free.length) best = nearest(free);
      else {
        this.bubbleCovers = true;
        // (the fight's goal banner counts four times: it is the only line that says how far the fight is, sitting 22 W26)
        const covered = (c) => avoid.reduce((n, a) => n + over(c, a) * (a.what === 'goal' ? 4 : 1), 0);
        // the least covering spot near the speaker (cover a little rather than drift: blind D8, tails across the screen)
        const near = cands.filter(k => gap(k.c) <= BUBBLE_NEAR_PX);
        best = (near.length ? near : cands).reduce((b, k) => (covered(k.c) < covered(b.c) ? k : b));
      }
      pin.off = best.off;
      pick = best.c;
    } else if (gap(pick) > BUBBLE_NEAR_PX) {
      // pushed away from the speaker: back beside it once a near spot has been free for a moment (not on every gap)
      const near = candidates().filter(k => gap(k.c) <= BUBBLE_NEAR_PX && !hit(k.c));
      if (!near.length) pin.homeAt = null;
      else if (pin.homeAt === null || pin.homeAt === undefined) pin.homeAt = g.t;
      else if (g.t - pin.homeAt >= BUBBLE_HOME_S) {
        const best = nearest(near, 1);
        pin.off = best.off;
        pick = best.c;
        pin.homeAt = null;
      }
    } else pin.homeAt = null;
    pin.at = pick;
    this.bubbleHits = avoid.filter(a => over(pick, a) > 0).map(a => a.what || 'head');
    this.bubbleBox = bubble(ctx, text, pick.x, pick.y, ax, ay, face, !!cur.hint);
    this._nameTag(ctx, nameTag, this.bubbleBox);
  }

  /** The speaker's name on a small tag at the bubble's top-left corner (above it, or below when there is no room). */
  _nameTag(ctx, name, box) {
    if (!name || !box) return;
    const w = textWidth(name) + 6;
    const y = box.y - 11 >= 18 ? box.y - 11 : box.y + box.h - 1;
    uiBox(ctx, 'chip', box.x + 2, y, w, 12, '#ffe9a8', COLORS.uiDark);
    drawText(ctx, name, box.x + 5, y + 1, inkOf('chip').text);
  }

  _hud(ctx, g) {
    // the job board (top-left, Round 16 B): Stefy's face with the need icons of her open jobs, then Mikkel's with his, so
    // who does what stays on screen; a small arrow under an icon points to a job off screen
    const faces = facesModel(g, g.cam);
    this.facesUi = faces;
    let x = 3;
    const faceArt = getArt('ui:face');
    this.boardUi = [];
    if (faces.length) {
      // a job done together (T) is a third group under both faces: the board hides no open job (sitting 21 W23)
      for (const who of ['S', 'M', 'T']) {
        if (who !== 'S' && !g.m.mikkel.present) continue;
        if (who === 'T' && !faces.some(j => j.owner === 'T')) continue;
        this.boardUi.push({ who, x, jobs: faces.filter(j => j.owner === who).map(j => j.job) });
        if (faceArt?.draw) {
          for (const face of who === 'T' ? ['stefy', 'mikkel'] : [who === 'S' ? 'stefy' : 'mikkel']) {
            faceArt.draw(ctx, x, 3, face, null, false);
            x += 17;
          }
        } else x += chip(ctx, x, 5, who === 'S' ? 'Stefy' : who === 'M' ? 'Mikkel' : 'Both') + 1;
        for (const f of faces.filter(j => j.owner === who)) {
          const fill = f.blocked ? '#f0c0c0' : COLORS.ui;
          // day 2 on: a guest waiting to check in shows as their face, not a speech box (blind d2-2)
          const guestFace = g.day.day >= 2 && f.face && f.need === 'Talk' ? getArt('icon:face-' + f.face)?.frames?.[0] : null;
          const w = guestFace ? chip(ctx, x, 5, '', fill) : chip(ctx, x, 5, iconArt(f.need) ? '' : f.need, fill, f.need);
          if (guestFace) ctx.drawImage(spriteCanvas(guestFace), x + 1, 6);
          if (f.off) {
            // a small arrowhead just under the chip, tip towards the job (the 7 x 7 sprite read as a stray "+")
            arrowTri(ctx, Math.round(x + w / 2 + Math.cos(f.ang) * 2), Math.round(19 + Math.sin(f.ang) * 2), f.ang, 0.6);
          }
          x += w + 1;
        }
        x += 3;
      }
    }
    this._facesRight = faces.length ? x : 0;
    // first-time caption: what the board is
    this._hudTip(ctx, g, 'board', faces.length > 0, 3, 'Who does what');
    // stars, and the bag when it holds something (top-right): the three stars by name, each filled once earned
    const earned = g.starsEarned();
    const icons = STAR_ICONS.map(([k, ic]) => ({ on: !!earned[k], art: iconArt(ic), ic }));
    let rx;
    if (icons.every(i => i.art)) {
      const sw = 4 + icons.reduce((a, i) => a + i.art.w + 3, 0);
      rx = 317 - sw;
      uiBox(ctx, 'bag', rx, 3, sw, 12, COLORS.ui, COLORS.uiDark);
      let ix = rx + 3;
      for (const i of icons) {
        // a star still to earn is drawn faint
        ctx.globalAlpha = i.on ? 1 : 0.45;
        drawIcon(ctx, i.ic, ix, 3 + Math.floor((12 - i.art.h) / 2));
        ctx.globalAlpha = 1;
        ix += i.art.w + 3;
      }
    } else {
      const starText = `Stars ${g.jobs.starCount()}/3`;
      rx = 317 - (textWidth(starText) + 6 + (iconArt('star') ? iconArt('star').w + 2 : 0));
      chip(ctx, rx, 3, starText, COLORS.ui, 'star', 'bag');
    }
    this.starsUi = { x: rx, earned };
    const held = g.bag ? Object.entries(g.bag).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(' · ') : '';
    if (held) {
      const bagText = iconArt('bag') ? held : 'bag: ' + held;
      rx -= textWidth(bagText) + 6 + (iconArt('bag') ? iconArt('bag').w + 2 : 0) + 2;
      chip(ctx, rx, 3, bagText, COLORS.ui, 'bag', 'bag');
    }
    // what she carries in her hands, beside the bag (blind d3-3: the rope in hand, the HUD still read "plank 2")
    const carried = g.m.stefy.carrying && g.m.objects.get(g.m.stefy.carrying);
    if (carried) {
      const name = carried.name.replace(/^(the|a|an) /, '');
      const ic = carried.icon || carried.id;
      rx -= textWidth('in hand: ' + name) + 6 + (iconArt(ic) ? iconArt(ic).w + 2 : 0) + 2;
      chip(ctx, rx, 3, 'in hand: ' + name, COLORS.ui, ic, 'bag');
    }
    this._hudTip(ctx, g, 'stars', this._hudTipDone(g, 'board'), -1, 'Stars: happy guests, a hidden flower, together');
    // key bar (bottom): full texts; when that is wider than the view, the short forms (no target name), then two rows
    const items = keybarModel(g, g.targeting.target);
    const MAX_W = 316;
    // each drawn piece advances its width + 2 (drawText's gap + 1); 4 px in on the left, 2 on the right
    const segW = (i, n) => (n ? textWidth(' · ') + 2 : 0) + textWidth(i.key) + 2 + textWidth(': ' + i.text) + 2;
    const rowW = (row) => row.reduce((a, i, n) => a + segW(i, n), 0) + 6;
    let shown = items.map(i => ({ key: i.key, text: i.text, pulse: !!i.pulse }));
    for (let n = 0; n < items.length && rowW(shown) > MAX_W; n++) if (items[n].short) shown[n] = { key: items[n].key, text: items[n].short, pulse: !!items[n].pulse };
    const rows = rowW(shown) <= MAX_W ? [shown] : [shown.slice(0, Math.ceil(shown.length / 2)), shown.slice(Math.ceil(shown.length / 2))];
    shown = rows.flat();
    this.keybarUi = shown;
    this.keybarFit = { rows: rows.length, w: Math.max(0, ...rows.map(rowW)) };
    rows.forEach((row, r) => {
      if (!row.length) return;
      const w = Math.min(MAX_W, rowW(row));
      const y = 165 - (rows.length - 1 - r) * 13;
      uiBox(ctx, 'keybar', 318 - w, y, w, 13, COLORS.ui, COLORS.uiDark);
      const ink = inkOf('keybar');
      let px = 322 - w;
      row.forEach((i, n) => {
        if (n) px = drawText(ctx, ' · ', px, y + 1, ink.text) + 1;
        // the H nudge: its key and words pulse on a warm highlight
        const lit = i.pulse && Math.sin(g.t * 5) > -0.3;
        if (lit) {
          ctx.fillStyle = '#ffe9a8';
          ctx.fillRect(px - 1, y + 1, textWidth(i.key) + textWidth(': ' + i.text) + 4, 11);
        }
        px = drawText(ctx, i.key, px, y + 1, lit ? inkOf('hint').text : ink.key) + 1;
        px = drawText(ctx, ': ' + i.text, px, y + 1, lit ? inkOf('hint').text : ink.text) + 1;
      });
    });
    // the camera flash and the polaroid
    const fl = g.flashState;
    if (fl && g.t - fl.t < 2.5) {
      const flash = getArt('ui:flash');
      if (flash?.draw) flash.draw(ctx, 0, 0, 320, 180, g.t - fl.t);
      else if (g.t - fl.t < 0.12) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 320, 180);
      }
      // the album is a blooper reel: no count of a total (Mikkel, 8 Dec)
      const text = `${fl.caption} · for the album`;
      const w = textWidth(text) + 10;
      // the banner keeps off the bubble and the actors (heads, bodies and feet): it stays on its row while that is free,
      // else takes the first free one, else the row that covers least
      const { x: cx, y: cy } = this._camPx(g);
      const m = g.m;
      const bodies = [['stefy', m.stefy], m.mikkel.present ? ['mikkel', m.mikkel] : null, ...[...m.people.values()].map(a => [a.id, a])]
        .filter(e => e && e[1].visible !== false)
        .map(([id, a]) => {
          const r = this._actorRect(g, id, a);
          return { x: r.x - cx, y: r.y - cy, w: r.w, h: r.h };
        });
      const bb = this.bubbleBox;
      const rows = [44, 28, 60, 76, 92, 108, 124, 140];
      const covered = (y, x0 = 160 - w / 2) => [...bodies, ...(bb ? [bb] : [])].reduce((n, a) => n + Math.max(0, Math.min(x0 + w, a.x + a.w) - Math.max(x0, a.x)) * Math.max(0, Math.min(y + 14, a.y + a.h) - Math.max(y, a.y)), 0);
      const free = (y) => covered(y) === 0;
      const prev = this._flashAt?.fl === fl ? this._flashAt.y : null;
      const by = prev !== null && free(prev) ? prev : rows.find(free) ?? rows.reduce((b, y) => (covered(y) < covered(b) ? y : b));
      // no free row in the middle: it slides to a screen edge where nobody stands
      let bx = 160 - w / 2;
      if (!free(by)) {
        const side = [4, 316 - w].find(x => covered(by, x) === 0);
        if (side !== undefined) bx = side;
      }
      this._flashAt = { fl, y: by, x: bx };
      uiBox(ctx, 'polaroid', bx, by, w, 14, '#ffffff', COLORS.uiDark);
      drawText(ctx, text, bx + 5, by + 2, COLORS.text);
    }
  }

  /**
   * A HUD caption shown once (day 1 only) under the top row for HUD_TIP_S of time on screen: it starts the first time `when`
   * holds while no bubble is up and no story or needed line waits (Round 16), and is not drawn over a bubble, a card or a
   * map; its time runs only while it is drawn. x -1 sets it flush right.
   */
  _hudTip(ctx, g, id, when, x, text) {
    const tips = this._hudTips || (this._hudTips = {});
    // quiet: no bubble up and no story or needed line waiting; a tip starts only once it has been quiet HUD_TIP_QUIET_S,
    // and one shown pauses (not drawn, its time stopped) whenever a line comes up (Round 16 pass 2)
    const quiet = !g.bub.current && !g.bub.talking;
    if (!quiet) this._tipQuietAt = null;
    else if (this._tipQuietAt === null || this._tipQuietAt === undefined) this._tipQuietAt = g.t;
    if (!(id in tips)) {
      if (!when || g.day.day !== 1 || !quiet || g.t - this._tipQuietAt < HUD_TIP_QUIET_S) return;
      tips[id] = 0;
    }
    if (tips[id] > HUD_TIP_S || g.modal || g.dusk?.active || !quiet) return;
    const w = textWidth(text) + 6;
    const bx = x < 0 ? 317 - w : x;
    const by = 26;
    const bb = this.bubbleBox;
    if (bb && bb.x < bx + w && bx < bb.x + bb.w && bb.y < by + 12 && by < bb.y + bb.h) return;
    tips[id] += g.dt;
    uiBox(ctx, 'hint', bx, by, w, 12, '#ffe9a8', COLORS.uiDark);
    drawText(ctx, text, bx + 3, by + 1, inkOf('hint').text);
  }

  /** A first-time caption has been shown and its time is over. */
  _hudTipDone(g, id) {
    const shown = this._hudTips?.[id];
    return shown !== undefined && shown > HUD_TIP_S;
  }

  /** A panel (or another frame kind); returns the ink for text in it. */
  _panel(ctx, x, y, w, h, kind = 'panel') {
    uiBox(ctx, kind, x, y, w, h, COLORS.ui, COLORS.uiDark);
    return inkOf(kind);
  }

  _modal(ctx, g) {
    const d = g.dusk;
    if (d.phase === 'book') {
      // the guest book: the day's entry written in it (art), or a greybox panel with the same entry as plain lines
      const book = getArt('ui:guestbook');
      const together = Math.min(g.jobs.stars.combo, g.day.combo) >= g.day.combo;
      const e = {
        day: g.day.day, caption: g.lines.get(g.day.guestbook).text,
        stars: [g.jobs.guestsHappy(), !!g.jobs.stars.flower, together],
        flower: g.day.flower && g.day.flower !== '-' ? g.day.flower : null,
        flowerTitle: g.day.guestbookFlowers ? g.lines.get(g.day.guestbookFlowers)?.text || null : null,
        sign: g.day.signLetter && g.day.signLetter !== '-' ? g.day.signLetter : null,
      };
      if (book?.entry) {
        book.draw(ctx, 40, 14, 240, 132);
        book.entry(ctx, 40, 14, 240, 132, e);
      } else {
        const ink = this._panel(ctx, 60, 24, 200, 120);
        drawText(ctx, 'Day ' + e.day, 68, 30, ink.text);
        drawText(ctx, e.caption, 68, 46, ink.text);
        drawText(ctx, e.stars.map(s => (s ? '*' : '.')).join(' '), 68, 62, ink.text);
        if (e.flower) drawText(ctx, (e.flowerTitle ? e.flowerTitle + ': ' : '') + e.flower, 68, 78, ink.text);
        if (e.sign) drawText(ctx, 'the ' + e.sign + ' is back', 68, 94, ink.text);
      }
      if (g.modal?.kind === 'pause') this._pause(ctx, g, g.modal);
      return;
    }
    if (d.phase === 'end') {
      const k = Math.min(1, d.t / END_FADE_S);
      ctx.fillStyle = `rgba(0,0,0,${(0.6 * k).toFixed(3)})`;
      ctx.fillRect(0, 0, 320, 180);
      ctx.globalAlpha = k;
      label(ctx, 'Day ' + g.day.day + ' done. Godnat.', 160, 72, '#ffffff');
      if (hasDay(g.day.day + 1)) label(ctx, 'Space: on to day ' + (g.day.day + 1), 160, 96, '#ffe9a8');
      else if (g.day.ending) {
        // the last day: the week is over, the credits come next (scenes/credits.js)
        label(ctx, 'The end of the week. Grazie, boss.', 160, 88, '#ffffff');
        label(ctx, 'Space: the credits', 160, 104, '#ffe9a8');
      } else {
        label(ctx, 'Day ' + (g.day.day + 1) + ' is coming. Mikkel is still building it.', 160, 88, '#ffffff');
        label(ctx, 'Space: back to the title', 160, 104, '#ffe9a8');
      }
      ctx.globalAlpha = 1;
      if (g.modal?.kind === 'pause') this._pause(ctx, g, g.modal);
      return;
    }
    const md = g.modal;
    if (!md) {
      for (const f of g.features) f.renderModal?.(ctx, g);
      return;
    }
    if (md.kind === 'box') {
      const ink = this._panel(ctx, 40, 128, 240, 34);
      // two lines at most: a long porch line wraps inside the box (blind d5-1d: it ran over the right border), the
      // second line short of the Space key
      const words = ((md.line.who === 'M' ? 'Mikkel: ' : 'Stefy: ') + md.line.text).split(' ');
      const rows = [''];
      for (const wd of words) {
        const row = rows[rows.length - 1];
        const next = row ? row + ' ' + wd : wd;
        if (row && textWidth(next) > (rows.length === 1 ? 228 : 198)) rows.push(wd);
        else rows[rows.length - 1] = next;
      }
      rows.slice(0, 2).forEach((r, i) => drawText(ctx, r, 46, (rows.length > 1 ? 131 : 133) + i * 10, ink.text));
      drawText(ctx, 'Space', 250, 149, ink.key);
    } else if (md.kind === 'card') {
      const ink = this._panel(ctx, 90, 56, 140, 58);
      label(ctx, 'Nickname card', 160, 62, ink.text);
      label(ctx, md.card, 160, 76, ink.key);
      // what the card is: his Danish name for her tonight, kept (blind d5-1d: "pusling" came unexplained)
      label(ctx, 'his Danish word for you', 160, 88, ink.text);
      label(ctx, 'Space', 160, 102, ink.key);
    } else if (md.kind === 'social') {
      // her question stays up with the choices (its bubble lasts only a moment); the panel sits above the actors, who
      // stand around the middle of the view, so Stefy and Emma stay visible
      const ask = g.lines.get(md.social.ask);
      const pk = this._panel(ctx, 70, 28, 180, 44);
      if (ask) drawText(ctx, `${g.m.people.get(md.social.guest)?.name || 'Guest'}: ${ask.text}`, 76, 34, pk.text);
      const ink = inkOf('choice');
      const n = md.social.choices.length;
      const cw = n > 2 ? 54 : 60;
      const gap = n > 2 ? 6 : 20;
      const x0 = 160 - (n * cw + (n - 1) * gap) / 2;
      md.social.choices.forEach((c, i) => {
        const x = x0 + i * (cw + gap);
        uiBox(ctx, 'choice', x, 50, cw, 16, i === md.ix ? '#ffe9a8' : COLORS.ui, COLORS.uiDark);
        drawText(ctx, `${c.icon} ${c.word}`, x + 5, 53, ink.text);
      });
    } else if (md.kind === 'pause') {
      this._pause(ctx, g, md);
    } else md.render?.(ctx, g);
  }

  _pause(ctx, g, md) {
    ctx.fillStyle = 'rgba(20,10,20,0.6)';
    ctx.fillRect(0, 0, 320, 180);
    const ink = this._panel(ctx, 20, 14, 280, 152, getArt('ui:pause') ? 'pause' : 'panel');
    drawText(ctx, 'Paused', 28, 18, ink.key);
    // in an open panel (Album, Line log) the note on a key that does nothing there sits on the title row
    if (md.sub && md.note) drawText(ctx, md.note, 80, 18, ink.text);
    PAUSE_ITEMS.forEach((it, i) => {
      let text = it;
      if (it === 'Volume') text = 'Volume';
      if (it === 'Mute') text = this.volume?.muted ? 'Mute: on (M)' : 'Mute: off (M)';
      drawText(ctx, (i === md.ix ? '> ' : '  ') + text, 28, 32 + i * 11, i === md.ix ? ink.key : ink.text);
      if (it === 'Volume') {
        // ten pips instead of text characters
        const on = Math.round((this.volume?.level ?? 50) / 10);
        for (let p = 0; p < 10; p++) {
          ctx.fillStyle = p < on ? ink.key : ink.text;
          ctx.globalAlpha = p < on ? 1 : 0.35;
          ctx.fillRect(70 + p * 5, 34 + i * 11, 3, 6);
        }
        ctx.globalAlpha = 1;
      }
    });
    // with nothing opened the right panel shows the keys
    const sub = md.sub || 'Controls';
    const album = sub === 'Album' ? getArt('ui:album') : null;
    if (album?.draw) {
      this._albumPage(ctx, g, album);
      return;
    }
    const subInk = this._panel(ctx, 130, 32, 164, 130);
    let rows = [];
    if (sub === 'Controls') rows = !md.sub && PAUSE_ITEMS[md.ix] === 'Volume' ? ['Volume', '', 'Left / right: change it', 'M: mute'] : CONTROLS;
    if (sub === 'Album') rows = g.jobs.album.length ? g.jobs.album.map((a, i) => `${i + 1}. ${a.caption}`) : ['No photos yet.'];
    if (sub === 'Line log') rows = g.bub.log.slice(-11).map(l => `${l.who === 'M' ? 'M' : l.who === 'S' ? 'S' : l.who.slice(0, 1).toUpperCase()}: ${l.text}`);
    if (md.confirm) rows = PAUSE_CONFIRM[md.confirm].ask;
    else if (md.note) rows = [md.note, '', ...rows];
    rows.slice(0, 11).forEach((t, i) => drawText(ctx, clip34(t), 134, 36 + i * 11, md.confirm && i === 0 ? subInk.key : subInk.text));
  }

  /** The album page: each photo's caption on a polaroid strip held by photo corners, in dark ink (paper). */
  _albumPage(ctx, g, album) {
    // the page reaches a little further left than the panel, so its ring margin stays clear of the captions at x 134
    album.draw(ctx, 124, 30, 170, 134);
    if (!g.jobs.album.length) {
      drawText(ctx, 'No photos yet.', 134, 36, COLORS.text);
      return;
    }
    g.jobs.album.slice(0, 11).forEach((a, i) => {
      const t = clip34(`${i + 1}. ${a.caption}`);
      const y = 36 + i * 11;
      const w = Math.min(160, textWidth(t) + 4);
      uiBox(ctx, 'polaroid', 132, y, w, 10, '#ffffff', COLORS.uiDark);
      album.corners?.(ctx, 132, y, w, 10);
      drawText(ctx, t, 134, y, COLORS.text);
    });
  }
}
