/** main.js - Flowers for Stefy 3: Same Moon: waits for the font (3 s at most), builds the world and starts it */
import { createGame } from './core/game.js';
import { useFont, bundledFamily, BUNDLED_FONT, FONT_WAIT_MS } from './core/layout.js';
import { bindVolume } from './core/volume.js';

const FONT_SPEC = `16px "${BUNDLED_FONT}"`;

async function loadFont() {
  try {
    await Promise.race([document.fonts.load(FONT_SPEC), new Promise(r => setTimeout(r, FONT_WAIT_MS))]);
  } catch (e) {
    console.warn('stefy3: font did not load', e);
  }
  if (document.fonts.check(FONT_SPEC)) {
    useFont(bundledFamily());
    return;
  }
  // Late font: switch when it arrives; bubbles re-measure on the font version change.
  document.fonts.addEventListener('loadingdone', () => {
    if (document.fonts.check(FONT_SPEC)) useFont(bundledFamily());
  });
}

function localStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

await loadFont();
const storage = localStore();
const game = createGame({ canvas: document.getElementById('game-canvas'), storage });
bindVolume(game.music, document.getElementById('music-toggle'), document.getElementById('volume-slider'), storage, '♪̶');
game.world.start();
