/** audio.js - Procedural music sequencer and sound effects via the Web Audio API */
// Track format (one object per track, games pass them to setTracks):
//   {
//     bpm: number,                          // one step per beat
//     melody, bass, arp: number[],          // MIDI note per step, 0 = rest; all three the same length
//     melType = 'square', bassType = 'triangle', arpType = 'sine',  // oscillator types
//     melVol, bassVol, arpVol: number,      // voice volume (0..1, scaled by 0.3)
//     melLen = 0.7, bassLen = 0.9, arpLen = 0.3,                    // note length in beats
//   }
// The AudioContext is created on the first click or keydown (browser autoplay policy).
//
// v2 format (Stefy 3), chosen by `version: 2` on a track; v1 tracks and calls are untouched by it:
//   {
//     version: 2, bpm: number, stepsPerBeat = 1,
//     voices: { name: { type, vol = 0.5, len = 1, env: { a, d, s, r } } },
//       // type: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'kick' | 'noise'; len: default note length in steps;
//       // env in seconds (a >= 0.002, r >= 0.005; s is a 0..1 level); noise uses the note as filter centre
//     sections: { name: { steps: number, [voiceName]: step[] } },
//       // step: 0 = rest, a MIDI note, or [note, lengthInSteps] for a per-step length
//     order: string[],   // section names; played once, then order[loopFrom..] repeats
//     loopFrom = 0,
//   }
// v2 SFX: { version: 2, voice: {...as above}, notes: [[note, startSec, lenSec], ...], loop?: periodSec }.
// v2 graph (built at the first v2 call only): music bus -> mute gain -> limiter <- SFX bus; limiter -> out
// (out = master volume, `setVolume`).
// `events(track, fromBeat, toBeat)` is the one scheduler: the look-ahead timer and `renderOffline` both use it.

import { System } from './core.js';

const NOTE_FREQ = n => n === 0 ? 0 : 440 * Math.pow(2, (n - 69) / 12);
const MUSIC_VOLUME = 0.25;
const FADE_OUT = 0.8;
const FADE_IN = 0.6;

const V2_MIN_ATTACK = 0.002;
const V2_MIN_RELEASE = 0.005;
const V2_TICK_MS = 50;
const V2_LOOKAHEAD = 0.3;
const V2_LEAD = 0.05;
const V2_MUTE_RAMP = 0.02;
const V2_HIDE_RAMP = 0.05;
const V2_OUT_GAIN = 0.8;
const V2_STOP_PAD = 0.02;
const V2_LAYOUTS = new WeakMap();
const V2_NOISE = new WeakMap();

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
    this._v2 = null;
    this._v2Want = null;
    this._v2Muted = false;
    this._v2Volume = 1;
    this._v2Waiting = false;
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

  /**
   * Switch to a named track; crossfades when music is already playing. opts.fade (seconds, v2 tracks only): the
   * crossfade's length, out and in; without it the short default (FADE_OUT / FADE_IN).
   */
  play(name, opts = {}) {
    if (this._tracks[name]?.version === 2) return this._playV2(name, opts.fade);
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

  // --- v2 (Stefy 3): nothing below builds a node, timer or listener before the first v2 call ---

  /** Mute or unmute v2 music through the mute gain; the scheduler and beat clock keep running. */
  setMusicMuted(muted) {
    this._v2Muted = !!muted;
    if (!this._v2) return;
    const g = this._v2.buses.mute.gain;
    const now = this._ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(this._v2Muted ? 0 : 1, now + V2_MUTE_RAMP);
  }

  /** Master volume (0..1) of v2 music and SFX together, applied after the limiter; kept until v2 starts. */
  setVolume(volume) {
    this._v2Volume = Math.min(1, Math.max(0, Number(volume) || 0));
    if (!this._v2) return;
    const g = this._v2.buses.out.gain;
    const now = this._ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(V2_OUT_GAIN * this._v2Volume, now + V2_MUTE_RAMP);
  }

  /** Flip the v2 mute; returns true while music is audible (the shape `toggleMusic` returns). */
  toggleMute() {
    this.setMusicMuted(!this._v2Muted);
    return !this._v2Muted;
  }

  /** Beat position of the current v2 track, `{ beat, bpm, start }`, or null before one plays. */
  beatClock() {
    const p = this._v2?.current;
    if (!p) return null;
    const beat = Math.max(0, (this._ctx.currentTime - p.start) * p.track.bpm / 60);
    return { beat, bpm: p.track.bpm, start: p.start };
  }

  /** Play a v2 SFX at `when` (context seconds, default now); returns a handle whose `stop()` ends it. */
  playSfx(sfx, when) {
    const handle = { stop: () => {} };
    if (!this._ensureV2()) return handle;
    const ctx = this._ctx;
    const v2 = this._v2;
    const start = Math.max(when ?? ctx.currentTime, ctx.currentTime);
    const gain = ctx.createGain();
    gain.connect(v2.buses.sfx);
    const inst = { sfx, gain, start, next: 0, stopped: false };
    if (sfx.loop) {
      v2.loops.push(inst);
      this._tickV2();
    } else {
      let end = start;
      for (const ev of sfxEvents(sfx)) end = Math.max(end, scheduleNote(ctx, gain, ev, start + ev.time));
      setTimeout(() => gain.disconnect(), (end - ctx.currentTime + 0.5) * 1000);
    }
    handle.stop = () => {
      if (inst.stopped) return;
      inst.stopped = true;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(1, now);
      gain.gain.linearRampToValueAtTime(0, now + V2_MUTE_RAMP);
      const i = v2.loops.indexOf(inst);
      if (i >= 0) v2.loops.splice(i, 1);
      setTimeout(() => gain.disconnect(), 500);
    };
    return handle;
  }

  _ensureV2() {
    if (this._v2) return true;
    if (!this._ctx) {
      // Wait for the v1 unlock (it creates the context); run after every listener of that event.
      if (!this._v2Waiting) {
        this._v2Waiting = true;
        const later = () => {
          window.removeEventListener('click', later);
          window.removeEventListener('keydown', later);
          setTimeout(() => this._wakeV2(), 0);
        };
        window.addEventListener('click', later);
        window.addEventListener('keydown', later);
      }
      return false;
    }
    this._v2 = {
      buses: buildBuses(this._ctx, this._v2Muted ? 0 : 1, this._v2Volume),
      players: [], loops: [], current: null, hidden: false, suspendTimer: null,
      timer: setInterval(() => this._tickV2(), V2_TICK_MS),
    };
    document.addEventListener('visibilitychange', () => this._onVisibilityV2());
    return true;
  }

  _wakeV2() {
    this._v2Waiting = false;
    if (this._v2Want) this._playV2(this._v2Want);
    else this._ensureV2();
  }

  _playV2(name, fade) {
    this._v2Want = name;
    if (!this._ensureV2()) return;
    const track = this._tracks[name];
    const v2 = this._v2;
    if (v2.current?.track === track) return;
    const out = fade > 0 ? fade : FADE_OUT;
    const fadeIn = fade > 0 ? fade : FADE_IN;
    const now = this._ctx.currentTime;
    const old = v2.current;
    if (old) {
      const g = old.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + out);
      old.endAt = now + out;
    }
    const gain = this._ctx.createGain();
    gain.gain.setValueAtTime(old ? 0 : 1, now);
    if (old) gain.gain.linearRampToValueAtTime(1, now + fadeIn);
    gain.connect(v2.buses.music);
    v2.current = { track, gain, start: now + V2_LEAD, nextBeat: 0, endAt: Infinity };
    v2.players.push(v2.current);
    this._tickV2();
  }

  _tickV2() {
    const v2 = this._v2;
    if (!v2 || v2.hidden) return;
    const ctx = this._ctx;
    const now = ctx.currentTime;
    const horizon = now + V2_LOOKAHEAD;
    for (const p of v2.players) {
      const beatSec = 60 / p.track.bpm;
      // Events already in the past (a stalled timer or a hidden tab) are skipped, never played late.
      const from = Math.max(p.nextBeat, (now + V2_LEAD / 5 - p.start) / beatSec);
      const to = (Math.min(horizon, p.endAt) - p.start) / beatSec;
      if (to <= from) continue;
      for (const ev of events(p.track, from, to)) scheduleNote(ctx, p.gain, ev, p.start + ev.time);
      p.nextBeat = to;
    }
    v2.players = v2.players.filter(p => {
      const keep = p.endAt === Infinity || now < p.endAt + 2;
      if (!keep) p.gain.disconnect();
      return keep;
    });
    for (const inst of v2.loops) {
      const period = inst.sfx.loop;
      inst.next = Math.max(inst.next, Math.floor((now - inst.start) / period));
      while (inst.start + inst.next * period < horizon) {
        const base = inst.start + inst.next * period;
        for (const ev of sfxEvents(inst.sfx)) {
          if (base + ev.time >= now) scheduleNote(ctx, inst.gain, ev, base + ev.time);
        }
        inst.next++;
      }
    }
  }

  _onVisibilityV2() {
    const v2 = this._v2;
    const ctx = this._ctx;
    const g = v2.buses.music.gain;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    clearTimeout(v2.suspendTimer);
    if (document.visibilityState === 'hidden') {
      v2.hidden = true;
      g.linearRampToValueAtTime(0, now + V2_HIDE_RAMP);
      v2.suspendTimer = setTimeout(() => { if (v2.hidden) ctx.suspend(); }, V2_HIDE_RAMP * 1000 + 20);
    } else {
      v2.hidden = false;
      g.linearRampToValueAtTime(1, now + V2_HIDE_RAMP);
      ctx.resume().then(() => this._tickV2());
    }
  }
}

// --- v2 scheduling, shared by the live look-ahead timer and the offline render ---

/**
 * Every note of a v2 track whose onset lies in [fromBeat, toBeat): `{ beat, time, voice, type, pitch, length,
 * vol, envelope }`, with time and length in seconds from the track start (beat 0).
 */
export function events(track, fromBeat, toBeat) {
  const lay = layoutOf(track);
  const out = [];
  const spb = track.stepsPerBeat || 1;
  const beatSec = 60 / track.bpm;
  const last = toBeat * spb - 1e-9;
  for (let s = Math.max(0, Math.ceil(fromBeat * spb - 1e-9)); s < last; s++) {
    if (s >= lay.intro && !lay.loop) break;
    const [section, i] = lay.steps[s < lay.intro ? s : lay.intro + (s - lay.intro) % lay.loop];
    for (const name of lay.voices) {
      const raw = section[name]?.[i];
      const pitch = Array.isArray(raw) ? raw[0] : raw;
      if (!pitch) continue;
      const voice = track.voices[name];
      const steps = Array.isArray(raw) ? raw[1] : (voice.len ?? 1);
      const beat = s / spb;
      out.push({
        beat, time: beat * beatSec, voice: name, type: voice.type, pitch,
        length: steps / spb * beatSec, vol: voice.vol ?? 0.5, envelope: envelopeOf(voice),
      });
    }
  }
  return out;
}

/** Length of a v2 track in beats: the part played once and the part that loops. */
export function trackSpan(track) {
  const lay = layoutOf(track);
  const spb = track.stepsPerBeat || 1;
  return { introBeats: lay.intro / spb, loopBeats: lay.loop / spb };
}

/** The notes of a v2 SFX as events (time in seconds from the SFX start). */
export function sfxEvents(sfx) {
  const voice = sfx.voice || {};
  return sfx.notes.map(([pitch, time, length]) => ({
    beat: 0, time, voice: 'sfx', type: voice.type, pitch, length, vol: voice.vol ?? 0.5, envelope: envelopeOf(voice),
  }));
}

/** Render a v2 track (intro plus `loops` loops) and SFX (`[sfx, when]` pairs) offline through the v2 graph. */
export async function renderOffline(track, { loops = 2, sampleRate = 48000, tail = 1, sfx = [] } = {}) {
  const span = track ? trackSpan(track) : { introBeats: 0, loopBeats: 0 };
  const beats = span.introBeats + loops * span.loopBeats;
  const musicSec = track ? beats * 60 / track.bpm : 0;
  let sfxSec = 0;
  for (const [def, when] of sfx) {
    for (const ev of sfxEvents(def)) sfxSec = Math.max(sfxSec, when + ev.time + ev.length + ev.envelope.r);
  }
  const ctx = new OfflineAudioContext(2, Math.ceil((Math.max(musicSec, sfxSec) + tail) * sampleRate), sampleRate);
  const buses = buildBuses(ctx, 1);
  const notes = track ? events(track, 0, beats) : [];
  for (const ev of notes) scheduleNote(ctx, buses.music, ev, ev.time);
  for (const [def, when] of sfx) {
    for (const ev of sfxEvents(def)) scheduleNote(ctx, buses.sfx, ev, when + ev.time);
  }
  const buffer = await ctx.startRendering();
  return { buffer, notes: notes.length };
}

function layoutOf(track) {
  let lay = V2_LAYOUTS.get(track);
  if (lay) return lay;
  const voices = Object.keys(track.voices);
  const order = track.order || Object.keys(track.sections);
  const loopFrom = track.loopFrom ?? 0;
  const steps = [];
  let intro = 0;
  order.forEach((name, k) => {
    const section = track.sections[name];
    const n = section.steps ?? Math.max(0, ...voices.map(v => section[v]?.length ?? 0));
    for (let i = 0; i < n; i++) steps.push([section, i]);
    if (k < loopFrom) intro += n;
  });
  lay = { steps, intro, loop: steps.length - intro, voices };
  V2_LAYOUTS.set(track, lay);
  return lay;
}

function envelopeOf(voice) {
  const env = voice.env || {};
  return {
    a: Math.max(V2_MIN_ATTACK, env.a ?? 0.005),
    d: Math.max(0, env.d ?? 0.08),
    s: Math.min(1, Math.max(0, env.s ?? 0.7)),
    r: Math.max(V2_MIN_RELEASE, env.r ?? 0.06),
  };
}

/** Schedule one note at `when` into `dest`; every gain change is a ramp from 0 and back to 0. Returns its end. */
function scheduleNote(ctx, dest, ev, when) {
  const { a, d, s, r } = ev.envelope;
  const peak = ev.vol;
  const hold = Math.max(ev.length, a);
  const end = when + hold + r;
  const env = ctx.createGain();
  const g = env.gain;
  g.setValueAtTime(0, when);
  g.linearRampToValueAtTime(peak, when + a);
  if (hold >= a + d) {
    g.linearRampToValueAtTime(peak * s, when + a + d);
    g.linearRampToValueAtTime(peak * s, when + hold);
  } else {
    g.linearRampToValueAtTime(peak + (peak * s - peak) * (hold - a) / d, when + hold);
  }
  g.linearRampToValueAtTime(0, end);
  let src;
  const freq = NOTE_FREQ(ev.pitch);
  if (ev.type === 'noise') {
    src = ctx.createBufferSource();
    src.buffer = noiseOf(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.7;
    src.connect(filter);
    filter.connect(env);
  } else {
    src = ctx.createOscillator();
    if (ev.type === 'kick') {
      src.type = 'sine';
      src.frequency.setValueAtTime(freq * 3, when);
      src.frequency.exponentialRampToValueAtTime(freq, when + 0.08);
    } else {
      src.type = ev.type || 'triangle';
      src.frequency.setValueAtTime(freq, when);
    }
    src.connect(env);
  }
  env.connect(dest);
  src.start(when);
  src.stop(end + V2_STOP_PAD);
  return end;
}

function noiseOf(ctx) {
  let buf = V2_NOISE.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = seed / 2147483648 - 1;
    }
    V2_NOISE.set(ctx, buf);
  }
  return buf;
}

function buildBuses(ctx, muteLevel, volume = 1) {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.1;
  const out = ctx.createGain();
  out.gain.value = V2_OUT_GAIN * volume;
  const music = ctx.createGain();
  const mute = ctx.createGain();
  mute.gain.value = muteLevel;
  const sfx = ctx.createGain();
  music.connect(mute);
  mute.connect(limiter);
  sfx.connect(limiter);
  limiter.connect(out);
  out.connect(ctx.destination);
  return { music, mute, sfx, limiter, out };
}