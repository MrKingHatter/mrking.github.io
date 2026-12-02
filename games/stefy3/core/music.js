/** music.js - the music facade: plays tracks and SFX by name and mutes through the v2 mute gain */
import { SFX } from '../data/sfx.js';

const HISTORY_MAX = 64;

/**
 * Wraps the engine AudioSystem for Stefy 3. `toggleMusic()` flips the v2 mute gain (music only), so the
 * scheduler and beat clock keep running; bindMusicToggle (games/common) is given this facade unchanged.
 */
export class Music {
  constructor(audio) {
    this._audio = audio;
    this.scene = '';
    this.history = [];
  }

  /** Plays a track from data/tracks.js; recorded per scene for the scene-to-track check. */
  play(name) {
    this.history.push({ scene: this.scene, name });
    if (this.history.length > HISTORY_MAX) this.history.shift();
    this._audio.play(name);
  }

  /** Plays a named SFX from data/sfx.js; returns a handle with stop() (looping SFX need it). */
  sfx(name, when) {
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
}
