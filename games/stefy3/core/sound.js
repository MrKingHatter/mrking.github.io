/**
 * sound.js - the camp's sound beside the game: the music variant by the day and the time of day, her steps by the ground, ambience (the
 * storm's rain and wind), and the box's typing blips in each speaker's own pitch
 */
import { kindTiles, KINDS } from '../gfx/ground.js';
import { musicFor } from '../data/music.js';
import { BLIP_EVERY } from '../data/pacing.js';
import { TIME_FADE_S } from './daytime.js';

const T = 16;
const STEP_PX = 14;
const JUMP_PX = 8;
const STEP_BY_KIND = { grass: 'stepGrass', pitch: 'stepGrass', path: 'stepSand', sand: 'stepSand', wood: 'stepWood',
  road: 'stepWood', rock: 'stepWood', cliff: 'stepWood' };
// Waves by her distance (tiles) to the sea zone: [up to, the loop]; beyond the last, none. HYST tiles stop flicker.
const WAVE_BANDS = [[4, 'wavesNear'], [10, 'wavesMid'], [18, 'wavesFar']];
const HYST = 1;
const CRICKET_TIMES = new Set(['dusk', 'night']);
// the typing blip's pitch (MIDI) by speaker: hers high, his low, each guest a step of their own between
const BLIP_PITCH = { S: 79, M: 67 };
const BLIP_GUEST = [70, 72, 74, 75, 77, 69, 73];

/** A speaker's blip pitch: theirs, or a guest's from their id (the same guest always sounds the same). */
export function blipPitch(who) {
  if (BLIP_PITCH[who]) return BLIP_PITCH[who];
  let h = 0;
  for (const c of String(who)) h = (h * 31 + c.charCodeAt(0)) % 997;
  return BLIP_GUEST[h % BLIP_GUEST.length];
}

export class CampSound {
  /** @param {{ audio: object, sfx: object, map: object, zones: object[] }} o */
  constructor(o) {
    this.audio = o.audio;
    this.sfx = o.sfx || {};
    this.map = o.map;
    this.kinds = o.map ? kindTiles(o.map, o.zones || []) : null;
    this.sea = (o.zones || []).find(z => z.kind === 'sea') || null;
    this.music = null;
    this.walked = 0;
    this.last = null;
    this.loops = {};
    this.blips = new Map();
    this.blipItem = null;
    this.blipN = -1;
  }

  _play(name) {
    const def = this.sfx[name];
    return def ? this.audio?.playSfx?.(def) : null;
  }

  /** The loop `name` in `slot`, started once the engine runs (a v2 track is playing); null stops the slot. */
  _loop(slot, name) {
    const cur = this.loops[slot];
    if (cur?.name === name) return;
    if (name && !this.audio?.beatClock?.()) return;
    cur?.handle?.stop();
    this.loops[slot] = name ? { name, handle: this._play(name) } : null;
  }

  groundAt(x, y) {
    if (!this.kinds) return 'grass';
    const tx = Math.floor(x / T);
    const ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= this.map.MAP_W || ty >= this.map.MAP_H) return 'grass';
    return KINDS[this.kinds[ty * this.map.MAP_W + tx]] || 'grass';
  }

  update(g) {
    // the day's own track for this time (data/music.js MUSIC_BY_DAY, or the day data's music key), else the time's
    const music = musicFor(g.day, g.time);
    // a change of the time of day: the track crosses over through the light's whole slow fade (daytime.js timeFade),
    // from its first frame; the engine's opt-in long crossfade (Mikkel OK 3 Dec 22:23)
    if (music !== this.music) {
      const left = g.timeAt !== null && g.timeAt !== undefined ? TIME_FADE_S - (g.t - g.timeAt) : 0;
      this.music = music;
      this.audio?.play?.(music, left > 0.5 ? { fade: left } : undefined);
    }
    const s = g.m.stefy;
    if (this.last) {
      const d = Math.hypot(s.x - this.last.x, s.y - this.last.y);
      if (d < JUMP_PX) this.walked += d;
      if (this.walked >= STEP_PX) {
        this.walked = 0;
        this._play(STEP_BY_KIND[this.groundAt(s.x, s.y)] || 'stepGrass');
      }
    }
    this.last = { x: s.x, y: s.y };
    this._loop('crickets', CRICKET_TIMES.has(g.time) ? 'crickets' : null);
    this._loop('waves', this._waves(s));
    // the storm makes its own noise under its music (playtest 3: a joyful tune alone while it blew)
    this._loop('rain', g.time === 'storm' ? 'rain' : null);
    this._loop('wind', g.time === 'storm' ? 'wind' : null);
    this._blip(g);
  }

  /** A short blip every BLIP_EVERY characters the box types (none once Space showed the line whole, none while hidden). */
  _blip(g) {
    const b = g.bub;
    const cur = b?.current;
    if (cur !== this.blipItem) {
      this.blipItem = cur;
      this.blipN = -1;
    }
    if (!cur || cur.full || b.hidden || !this.sfx.blip) return;
    const n = b.typed(cur);
    const k = Math.floor((n - 1) / BLIP_EVERY);
    if (n <= 0 || k <= this.blipN) return;
    this.blipN = k;
    // a little lilt: every other blip a step up
    const pitch = blipPitch(cur.line.who) + (k % 2 ? 2 : 0);
    if (!this.blips.has(pitch)) this.blips.set(pitch, { ...this.sfx.blip, notes: [[pitch, 0, this.sfx.blip.notes[0][2]]] });
    this.blipsPlayed = (this.blipsPlayed || 0) + 1;
    this.audio?.playSfx?.(this.blips.get(pitch));
  }

  _waves(s) {
    if (!this.sea) return null;
    const [zx, zy, zw, zh] = this.sea.rect;
    const dx = Math.max(zx * T - s.x, 0, s.x - (zx + zw) * T);
    const dy = Math.max(zy * T - s.y, 0, s.y - (zy + zh) * T);
    const d = Math.hypot(dx, dy) / T;
    const cur = this.loops.waves?.name;
    for (const [upTo, name] of WAVE_BANDS) {
      if (d <= upTo + (name === cur ? HYST : 0)) return name;
    }
    return null;
  }

  stop() {
    for (const slot of Object.keys(this.loops)) this.loops[slot]?.handle?.stop();
    this.loops = {};
  }
}
