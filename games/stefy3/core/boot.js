/** boot.js - builds the world: input map, the frame and present systems, audio and volume, the scenes (title, day 1, the nap dream, yard) */
import { World, SceneManager, InputSystem, AudioSystem } from '../engine.js';
import { FrameSystem, PresentSystem, VIEW_W, VIEW_H } from './view.js';
import { Volume } from './volume.js';
import { TitleScene } from '../scenes/title.js';
import { CampScene } from '../scenes/camp.js';
import { NapScene } from '../scenes/nap.js';
import * as MAP from '../data/map.js';
import { OBJECTS, PEOPLE } from '../data/objects.js';
import { ZONES } from '../data/zones.js';
import { DAY1 } from '../data/days/day1.js';
import { OBJECT_LINES } from '../data/lines-camp.js';
import { GATE_LINES } from '../data/lines-gate.js';
import { RECEPTION_LINES } from '../data/lines-reception.js';
import { SHOWERS_LINES } from '../data/lines-showers.js';
import { UPPER_LINES } from '../data/lines-upper.js';
import { BAR_LINES } from '../data/lines-bar.js';
import { BEACH_LINES } from '../data/lines-beach.js';
import { WOOD_LINES } from '../data/lines-wood.js';
import { SIT_LINES } from '../data/sitspots.js';
import { TOY_LINES } from '../data/toys.js';
import { SEAGULL_LINES } from '../data/seagull.js';
import { YARD } from '../data/yard.js';
import { SFX } from '../data/sfx.js';
import { TRACKS } from '../data/music.js';
import { yardFeatures } from './yard.js';

const LINES = [OBJECT_LINES, GATE_LINES, RECEPTION_LINES, SHOWERS_LINES, UPPER_LINES, BAR_LINES, BEACH_LINES, WOOD_LINES,
  SIT_LINES, TOY_LINES, SEAGULL_LINES];

export const CAMP_DATA = { map: MAP, objects: OBJECTS, people: PEOPLE, zones: ZONES, day: DAY1, lines: LINES };

let _current = null;

/** The live game (read-only use by the playtest page and the real-time bot; no window globals). */
export function currentGame() {
  return _current;
}

/** Maps the signed keys and their alternates to actions (plan 2.3, sign-off 11). */
export function mapKeys(input) {
  input.mapAction('up', 'KeyW', 'ArrowUp');
  input.mapAction('down', 'KeyS', 'ArrowDown');
  input.mapAction('left', 'KeyA', 'ArrowLeft');
  input.mapAction('right', 'KeyD', 'ArrowRight');
  input.mapAction('space', 'Space', 'Enter', 'NumpadEnter');
  input.mapAction('e', 'KeyE', 'KeyX');
  input.mapAction('q', 'KeyQ', 'KeyZ');
  input.mapAction('h', 'KeyH');
  input.mapAction('r', 'KeyR');
  input.mapAction('m', 'KeyM');
  input.mapAction('esc', 'Escape');
}

/**
 * @param {{ pageCanvas: HTMLCanvasElement|null, storage: Storage, makeCanvas?: Function, keyTarget?: EventTarget }} o
 * @returns {{ world: World, scenes: SceneManager }}
 */
export function bootCamp(o) {
  const makeCanvas = o.makeCanvas || ((w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  });
  const offscreen = makeCanvas(VIEW_W, VIEW_H);
  const world = new World();
  const input = new InputSystem({ target: o.keyTarget || window });
  world.addSystem(input);
  mapKeys(input);
  // a key held while the window loses focus never gets its keyup here (alt-tab): she would walk on, so focus loss lets go
  // of every held key
  const release = () => input._keys.clear();
  if (typeof window !== 'undefined') window.addEventListener('blur', release);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
  world.addSystem(new FrameSystem(offscreen));
  const audio = new AudioSystem();
  audio.setTracks(TRACKS);
  world.addSystem(audio);
  world.globals.volume = new Volume(o.storage, audio);
  const scenes = new SceneManager();
  world.addSystem(scenes);
  world.addSystem(new PresentSystem(offscreen, o.pageCanvas));
  const onGame = (g) => { _current = g; };
  scenes.register(new TitleScene(o.storage));
  scenes.register(new CampScene({ name: 'camp', data: CAMP_DATA, storage: o.storage, makeCanvas, sfx: SFX, onGame }));
  scenes.register(new CampScene({ name: 'yard', data: YARD, storage: null, makeCanvas, sfx: SFX, onGame, features: yardFeatures }));
  scenes.register(new NapScene());
  scenes.switchTo(o.startScene || 'title', o.startParams || {});
  return { world, scenes, offscreen };
}
