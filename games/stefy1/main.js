/**
 * main.js - Game Bootstrap
 * Creates the world, registers systems, generates assets, starts the game.
 */

import {
  World, RendererSystem, InputSystem, SceneManager,
  TileMapRenderer, GridPhysics, DialogSystem, AudioSystem,
  CameraFollowSystem,
} from '../engine/index.js';

import { generateAssets } from './assets.js';
import { TRACKS } from './data/music.js';
import { TitleScene } from './scenes/title.js';
import { LevelScene } from './scenes/level.js';
import { EndingScene } from './scenes/ending.js';

// --- Bootstrap ---
function boot() {
  const canvas = document.getElementById('game-canvas');
  const world = new World();

  // Systems (order matters: priority determines update/render order)
  const input = new InputSystem();
  input.mapAction('up', 'ArrowUp', 'KeyW');
  input.mapAction('down', 'ArrowDown', 'KeyS');
  input.mapAction('left', 'ArrowLeft', 'KeyA');
  input.mapAction('right', 'ArrowRight', 'KeyD');
  input.mapAction('interact', 'Space', 'Enter');
  input.mapAction('hint', 'KeyH');

  const renderer = new RendererSystem(canvas, { width: 640, height: 480, bgColor: '#1a1a2e', pixelScale: 2 });
  const cameraFollow = new CameraFollowSystem();
  const tileMapRenderer = new TileMapRenderer();
  const physics = new GridPhysics();
  const byId = (id) => document.getElementById(id);
  const dialog = new DialogSystem({
    typeSpeed: 35,
    elements: { box: byId('dialog-box'), speaker: byId('dialog-speaker'), text: byId('dialog-text'), prompt: byId('dialog-prompt'), choices: byId('dialog-choices') },
  });
  const audio = new AudioSystem();
  audio.setTracks(TRACKS);
  audio.play('title');
  const scenes = new SceneManager({ fadeRgb: '26,26,46' });

  world.addSystem(input);
  world.addSystem(physics);
  world.addSystem(cameraFollow);
  world.addSystem(tileMapRenderer);
  world.addSystem(renderer);
  world.addSystem(dialog);
  world.addSystem(audio);
  world.addSystem(scenes);

  // Generate sprite assets
  generateAssets(renderer);

  // Register scenes
  scenes.register(new TitleScene());
  scenes.register(new LevelScene());
  scenes.register(new EndingScene());

  // Music toggle button + M key
  const musicBtn = document.getElementById('music-toggle');
  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      const on = audio.toggleMusic();
      musicBtn.textContent = on ? '♪' : '♪✗';
      musicBtn.classList.toggle('muted', !on);
    });
  }
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyM' && !e.repeat) {
      const on = audio.toggleMusic();
      if (musicBtn) {
        musicBtn.textContent = on ? '♪' : '♪✗';
        musicBtn.classList.toggle('muted', !on);
      }
    }
  });

  // Start
  scenes.switchTo('title');
  world.start();
}

// Wait for DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
