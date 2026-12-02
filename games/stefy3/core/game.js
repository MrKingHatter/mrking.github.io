/** game.js - builds the Stefy 3 world: clock, view, pointer, audio, scenes, progress; starts nothing */
import { World, SceneManager, AudioSystem } from '../../engine/index.js';
import { ClockSystem } from './clock.js';
import { RenderAdapter } from './render-adapter.js';
import { PointerSystem } from './pointer.js';
import { Music } from './music.js';
import { Progress } from './progress.js';
import { TRACKS } from '../data/tracks.js';
import { TitleScene } from '../scenes/title.js';
import { AdventScene } from '../scenes/advent.js';
import { Door1Scene } from '../scenes/door1.js';
import { Door2Scene } from '../scenes/door2.js';
import { Door3Scene } from '../scenes/door3.js';
import { Door4Scene } from '../scenes/door4.js';
import { Door5Scene } from '../scenes/door5.js';
import { Door6Scene } from '../scenes/door6.js';
import { EndingScene } from '../scenes/ending.js';

const FADE_RGB = '11,9,18';

/**
 * Creates the world on `canvas` with progress kept in `storage` (localStorage in the game, an in-memory store
 * on the playtest page). The caller starts it: `world.start()` in the game, `stepWorld` on the playtest page.
 */
export function createGame({ canvas, storage }) {
  const world = new World();
  const clock = new ClockSystem();
  const view = new RenderAdapter(canvas);
  const pointer = new PointerSystem(canvas);
  const audio = new AudioSystem();
  audio.setTracks(TRACKS);
  const scenes = new SceneManager({ fadeRgb: FADE_RGB });
  world.addSystem(clock);
  world.addSystem(view);
  world.addSystem(pointer);
  world.addSystem(audio);
  world.addSystem(scenes);
  const music = new Music(audio, () => clock.now);
  const progress = new Progress(storage);
  const game = { world, clock, view, pointer, audio, scenes, music, progress };
  scenes.register(new TitleScene(game));
  scenes.register(new AdventScene(game));
  scenes.register(new Door1Scene(game));
  scenes.register(new Door2Scene(game));
  scenes.register(new Door3Scene(game));
  scenes.register(new Door4Scene(game));
  scenes.register(new Door5Scene(game));
  scenes.register(new Door6Scene(game));
  scenes.register(new EndingScene(game));
  scenes.switchTo('title');
  return game;
}
