/** music.js - the music facade: plays tracks and SFX by name and mutes through the v2 mute gain */
import { SFX } from '../data/sfx.js';

const HISTORY_MAX = 64;
const SAME_SFX_S = 0.04;

/**
 * Wraps the engine AudioSystem for Stefy 3. `toggleMusic()` flips the v2 mute gain (music only), so the
 * scheduler and beat clock keep running; `setVolume()` sets the master level the slider drives (core/volume.js).
 */
export class Music {
  constructor(audio, now = null) {
    this._audio = audio;
    this._now = now;
    this._lastAt = new Map();
    this.scene = '';
    this.history = [];
  }

  /** Plays a track from data/tracks.js; recorded per scene for the scene-to-track check. */
  play(name) {
    this.history.push({ scene: this.scene, name });
    if (this.history.length > HISTORY_MAX) this.history.shift();
    this._audio.play(name);
  }

  /**
   * Plays a named SFX from data/sfx.js; returns a handle with stop() (looping SFX need it). The same SFX asked for
   * again within 40 ms of game time (two bubbles in one frame) plays once, not doubled in volume; kept per name, so
   * another SFX in between (pop, click, pop) does not let the double through.
   */
  sfx(name, when) {
    const t = this._now ? this._now() : null;
    const last = this._lastAt.get(name);
    const same = t !== null && when === undefined && last !== undefined && t >= last && t - last < SAME_SFX_S;
    if (same) return { stop: () => {} };
    if (t !== null && when === undefined) this._lastAt.set(name, t);
    const def = SFX[name];
    if (!def) {
      console.warn('stefy3: unknown sfx', name);
      return { stop: () => {} };
    }
    return this._audio.playSfx(def, when);
  }

  /** The audio output latency in seconds (outputLatency, else baseLatency; 0 before audio starts). */
  latency() {
    const ctx = this._audio._ctx;
    return ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0;
  }

  /** Mute toggle for bindMusicToggle: returns true while music is audible. */
  toggleMusic() {
    return this._audio.toggleMute();
  }

  /** Master volume of music and SFX together, 0..1 (gain, not loudness: core/volume.js maps the slider). */
  setVolume(volume) {
    this._audio.setVolume(volume);
  }
}
