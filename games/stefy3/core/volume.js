/** volume.js - the master volume as a pixel slider (steps of 10, kept in `stefy3.volume`) and mute (M, the pause menu) */
import { VOLUME_KEY } from '../config.js';

export const DEFAULT_VOLUME = 50;

/** Slider position (0..100) to gain, squared: 50 is a quarter of the gain (-12 dB). */
export function volumeGain(position) {
  const p = Math.min(100, Math.max(0, position)) / 100;
  return p * p;
}

export class Volume {
  constructor(storage, audio) {
    this._storage = storage;
    this._audio = audio;
    this.muted = false;
    this.level = DEFAULT_VOLUME;
    try {
      const n = Number(storage?.getItem(VOLUME_KEY));
      if (storage?.getItem(VOLUME_KEY) !== null && Number.isFinite(n) && n >= 0 && n <= 100) this.level = n;
    } catch (e) {
      console.warn('stefy3 camp: volume not read', e);
    }
    this.apply();
  }

  apply() {
    this._audio?.setVolume?.(this.muted ? 0 : volumeGain(this.level));
  }

  toggleMute() {
    this.muted = !this.muted;
    this.apply();
  }

  /** Moves the slider by `steps` of 10 and saves it. */
  nudge(steps) {
    this.level = Math.max(0, Math.min(100, Math.round((this.level + steps * 10) / 10) * 10));
    this.muted = false;
    this.apply();
    try {
      this._storage?.setItem(VOLUME_KEY, String(this.level));
    } catch (e) {
      console.warn('stefy3 camp: volume not saved', e);
    }
  }
}
