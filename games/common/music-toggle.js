/** music-toggle.js - Music on/off button plus the M key, shared by the Stefy games */
export function bindMusicToggle(audio, button, mutedGlyph) {
  const toggle = () => {
    const on = audio.toggleMusic();
    button.textContent = on ? '♪' : mutedGlyph;
    button.classList.toggle('muted', !on);
  };
  button.addEventListener('click', toggle);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.altKey) toggle();
  });
}