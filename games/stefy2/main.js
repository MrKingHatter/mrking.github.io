/**
 * main.js – Bootstrap for Flowers for Stefy 2: Bloom Again
 */
import {
  World, SceneManager,
  RendererSystem, InputSystem, CameraFollowSystem,
  TileMapRenderer, GridPhysics, DialogSystem, AudioSystem,
} from '../engine/index.js';
import { TRACKS } from './data/music.js';
import { TitleScene } from './scenes/title.js';
import { PrologueScene } from './scenes/prologue.js';
import { LevelSelectScene } from './scenes/levelselect.js';
import { StealthScene } from './scenes/stealth.js';
import { PuzzleScene } from './scenes/puzzle.js';
import { ChaseScene } from './scenes/chase.js';
import { ExploreScene } from './scenes/explore.js';
import { TradeScene } from './scenes/trade.js';
import { PrecisionScene } from './scenes/precision.js';
import { FinaleScene } from './scenes/finale.js';
import { VignetteScene } from './scenes/vignette.js';
import { EpilogueScene } from './scenes/epilogue.js';
import { generateAssets } from './assets.js';
import { StealthSystem } from './scenes/fox-guards.js';

// ─── World + Systems Setup ───
const canvas = document.getElementById('game-canvas');
const world = new World();

const input = new InputSystem(canvas);
const renderer = new RendererSystem(canvas);
const cameraFollow = new CameraFollowSystem();
const tileMapRenderer = new TileMapRenderer();
const physics = new GridPhysics();
const stealth = new StealthSystem();
const dialog = new DialogSystem({ typeSpeed: 35 });
const audio = new AudioSystem();
audio.registerTracks(TRACKS);
const scenes = new SceneManager();

world.addSystem(input);
world.addSystem(physics);
world.addSystem(stealth);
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
scenes.register(new PrologueScene());
scenes.register(new LevelSelectScene());
scenes.register(new StealthScene());
scenes.register(new PuzzleScene());
scenes.register(new ChaseScene());
scenes.register(new ExploreScene());
scenes.register(new TradeScene());
scenes.register(new PrecisionScene());
scenes.register(new FinaleScene());
scenes.register(new VignetteScene());
scenes.register(new EpilogueScene());

// Start
scenes.switchTo('title');
world.start();

// ─── Music Toggle ───
const musicBtn = document.getElementById('music-toggle');
musicBtn.addEventListener('click', () => {
  const playing = audio.toggleMusic();
  musicBtn.classList.toggle('muted', !playing);
  musicBtn.textContent = playing ? '♪' : '♪̶';
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && !e.ctrlKey && !e.altKey) {
    musicBtn.click();
  }
});
