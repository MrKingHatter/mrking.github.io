/** main.js - Campeggio Gara entry: the page canvas, the browser's storage, the world and its loop */
import { bootCamp } from './core/boot.js';

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const container = document.getElementById('game-container');
if (container && container.style.display !== 'none') {
  const { world } = bootCamp({ pageCanvas: document.getElementById('game-canvas'), storage: storage() });
  world.start();
}
