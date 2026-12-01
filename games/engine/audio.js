/**
 * audio.js - Procedural music sequencer and sound effects via the Web Audio API
 *
 * Track format (one object per track, games pass them to setTracks):
 *   {
 *     bpm: number,                          // one step per beat
 *     melody, bass, arp: number[],          // MIDI note per step, 0 = rest; all three the same length
 *     melType = 'square', bassType = 'triangle', arpType = 'sine',  // oscillator types
 *     melVol, bassVol, arpVol: number,      // voice volume (0..1, scaled by 0.3)
 *     melLen = 0.7, bassLen = 0.9, arpLen = 0.3,                    // note length in beats
 *   }
 * The AudioContext is created on the first click or keydown (browser autoplay policy).
 */

import { System } from './core.js';

const NOTE_FREQ = n => n === 0 ? 0 : 440 * Math.pow(2, (n - 69) / 12);
const MUSIC_VOLUME = 0.25;
const FADE_OUT = 0.8;
const FADE_IN = 0.6;

export class AudioSystem extends System {
  constructor() {
    super(500);
    this._ctx = null;
    this._masterGain = null;
    this._musicPlaying = false;
    this._musicGain = null;
    this._musicTimer = null;
    this._musicStep = 0;
    this._musicEnabled = true;
    this._tracks = {};
    this._track = null;
    this._fadeTimer = null;
  }

  init(world) {
    world.globals.audio = this;
    const unlock = () => {
      if (!this._ctx) {
        this._ctx = new (window.AudioContext || window.webkitAudioContext)();
        this._masterGain = this._ctx.createGain();
        this._masterGain.gain.value = 0.3;
        this._masterGain.connect(this._ctx.destination);
        this._musicGain = this._ctx.createGain();
        this._musicGain.gain.value = MUSIC_VOLUME;
        this._musicGain.connect(this._masterGain);
        if (this._musicEnabled) this.startMusic();
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);
  }

  // --- Music ---

  setTracks(tracks) {
    this._tracks = tracks;
  }

  /** Switch to a named track; crossfades when music is already playing. */
  play(name) {
    const t = this._tracks[name];
    if (!t || t === this._track) return;
    if (this._musicPlaying && this._ctx && this._musicGain) {
      const now = this._ctx.currentTime;
      this._musicGain.gain.setValueAtTime(this._musicGain.gain.value, now);
      this._musicGain.gain.linearRampToValueAtTime(0.001, now + FADE_OUT);
      clearTimeout(this._fadeTimer);
      this._fadeTimer = setTimeout(() => {
        this._track = t;
        this._musicStep = 0;
        this.stopMusic();
        this._musicGain.gain.setValueAtTime(0.001, this._ctx.currentTime);
        this._musicGain.gain.linearRampToValueAtTime(MUSIC_VOLUME, this._ctx.currentTime + FADE_IN);
        if (this._musicEnabled) this.startMusic();
      }, FADE_OUT * 1000);
    } else {
      this._track = t;
      this._musicStep = 0;
    }
  }

  startMusic() {
    if (this._musicPlaying || !this._ctx) return;
    this._musicPlaying = true;
    this._musicStep = 0;
    this._scheduleMusic();
  }

  stopMusic() {
    this._musicPlaying = false;
    if (this._musicTimer) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
  }

  toggleMusic() {
    this._musicEnabled = !this._musicEnabled;
    if (this._musicEnabled) this.startMusic();
    else this.stopMusic();
    return this._musicEnabled;
  }

  _scheduleMusic() {
    if (!this._musicPlaying || !this._ctx || !this._track) return;
    const track = this._track;
    const beatDur = 60 / track.bpm;
    const step = this._musicStep % track.melody.length;

    const melNote = track.melody[step];
    if (melNote) this._playMusicNote(NOTE_FREQ(melNote), beatDur * (track.melLen ?? 0.7), track.melType || 'square', track.melVol);

    const bassNote = track.bass[step];
    if (bassNote) this._playMusicNote(NOTE_FREQ(bassNote), beatDur * (track.bassLen ?? 0.9), track.bassType || 'triangle', track.bassVol);

    const arpNote = track.arp[step];
    if (arpNote) this._playMusicNote(NOTE_FREQ(arpNote), beatDur * (track.arpLen ?? 0.3), track.arpType || 'sine', track.arpVol);

    this._musicStep++;
    this._musicTimer = setTimeout(() => this._scheduleMusic(), beatDur * 1000);
  }

  _playMusicNote(freq, duration, type, volume) {
    if (!this._ctx || !this._musicGain) return;
    const t = this._ctx.currentTime;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this._musicGain);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  // --- Sound effects ---

  /** Play a short procedural tone. */
  playTone(frequency = 440, duration = 0.1, type = 'square', volume = 0.5) {
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.value = volume * 0.3;
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start();
    osc.stop(this._ctx.currentTime + duration);
  }

  playPickup() {
    this.playTone(523, 0.08, 'square');
    setTimeout(() => this.playTone(659, 0.08, 'square'), 80);
    setTimeout(() => this.playTone(784, 0.15, 'square'), 160);
  }

  playBlip() {
    this.playTone(300 + Math.random() * 200, 0.03, 'square', 0.06);
  }

  playTransition() {
    this.playTone(200, 0.3, 'sawtooth', 0.2);
  }

  playStep() {
    this.playTone(100 + Math.random() * 50, 0.04, 'triangle', 0.07);
  }
}