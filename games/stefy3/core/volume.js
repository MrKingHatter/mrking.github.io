/** volume.js - the volume slider plus the mute button and M key: one master level for music and SFX, kept in storage */
export const VOLUME_KEY = 'stefy3.volume';
export const DEFAULT_VOLUME = 50;

/** Slider position (0..100) to gain: squared, so 50 is about half as loud (-12 dB), not -6 dB. */
export function volumeGain(position) {
  const p = Math.min(100, Math.max(0, position)) / 100;
  return p * p;
}

function readVolume(storage) {
  try {
    const raw = storage ? storage.getItem(VOLUME_KEY) : null;
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= 100 ? n : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

/**
 * Binds the range input `slider` and the mute `button` to `music.setVolume`. The button and M mute everything
 * (class `muted`, slider position kept); moving the slider unmutes. The position is saved in `storage`.
 */
export function bindVolume(music, button, slider, storage, mutedGlyph) {
  let muted = false;
  slider.value = String(readVolume(storage));
  const apply = () => {
    const position = Number(slider.value);
    const silent = muted || position === 0;
    music.setVolume(muted ? 0 : volumeGain(position));
    button.textContent = silent ? mutedGlyph : '♪';
    button.classList.toggle('muted', silent);
    slider.setAttribute('aria-valuetext', muted ? 'muted' : `${position}%`);
  };
  const toggle = () => {
    muted = !muted;
    apply();
  };
  slider.addEventListener('input', () => {
    muted = false;
    apply();
    try {
      if (storage) storage.setItem(VOLUME_KEY, slider.value);
    } catch (e) {
      console.warn('stefy3: volume not saved', e);
    }
  });
  // Arrow keys move the player; the slider keeps focus only while dragged, so they never change the volume.
  slider.addEventListener('change', () => slider.blur());
  button.addEventListener('click', toggle);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.altKey) toggle();
  });
  apply();
}
