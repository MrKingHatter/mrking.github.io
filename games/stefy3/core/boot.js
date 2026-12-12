/** boot.js - builds the world: input map, the frame and present systems, audio and volume, the scenes (title, the days, the credits, yard) */
import { World, SceneManager, InputSystem, AudioSystem } from '../engine.js';
import { FrameSystem, PresentSystem, VIEW_W, VIEW_H } from './view.js';
import { Volume } from './volume.js';
import { TitleScene } from '../scenes/title.js';
import { CampScene } from '../scenes/camp.js';
import { CreditsScene } from '../scenes/credits.js';
import * as MAP from '../data/map.js';
import { OBJECTS, PEOPLE } from '../data/objects.js';
import { ZONES, ZONES_D2, ZONES_D4, ZONES_D5 } from '../data/zones.js';
import { DAY1 } from '../data/days/day1.js';
import { DAY2 } from '../data/days/day2.js';
import { DAY3 } from '../data/days/day3.js';
import { DAY4 } from '../data/days/day4.js';
import { DAY5 } from '../data/days/day5.js';
import { DAY6 } from '../data/days/day6.js';
import { DAY7 } from '../data/days/day7.js';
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
import { CHATTER_LINES } from '../data/chatter.js';
import { WALKTALK_LINES } from '../data/walktalk.js';
import { POSTCARD_LINES } from '../data/postcards.js';
import { OVERHEARD_LINES } from '../data/overheard.js';
import { YARD } from '../data/yard.js';
import { SFX } from '../data/sfx.js';
import { TRACKS } from '../data/music.js';
import { yardFeatures } from './yard.js';
import { day1Features } from './day1.js';
import { day2Features } from './day2.js';
import { day3Features } from './day3.js';
import { day4Features } from './day4.js';
import { day5Features } from './day5.js';
import { day6Features } from './day6.js';
import { day7Features } from './day7.js';

const LINES = [OBJECT_LINES, GATE_LINES, RECEPTION_LINES, SHOWERS_LINES, UPPER_LINES, BAR_LINES, BEACH_LINES, WOOD_LINES,
  SIT_LINES, TOY_LINES, SEAGULL_LINES, WALKTALK_LINES, CHATTER_LINES, POSTCARD_LINES, OVERHEARD_LINES];

export const CAMP_DATA = { map: MAP, objects: OBJECTS, people: PEOPLE, zones: ZONES, day: DAY1, lines: LINES, features: day1Features };

/** The map as it stands on a day: day 2 on adds the lower pitches, the beach and the day's spots. */
export function mapFor(day) {
  if (day < 2) return MAP;
  const A = MAP.DAY2_ADDS;
  const map = { ...MAP, AREAS: [...MAP.AREAS, ...A.AREAS], WALK: [...MAP.WALK, ...A.WALK], SPOTS: { ...MAP.SPOTS, ...A.SPOTS }, OPEN_EDGES: [...MAP.OPEN_EDGES, ...A.OPEN_EDGES] };
  if (day < 3) return map;
  const B = MAP.DAY3_ADDS;
  const map3 = { ...map, WALK: [...map.WALK, ...B.WALK], SPOTS: { ...map.SPOTS, ...B.SPOTS }, OPEN_EDGES: [...map.OPEN_EDGES, ...B.OPEN_EDGES] };
  if (day < 4) return map3;
  const map4 = { ...map3, SPOTS: { ...map3.SPOTS, ...MAP.DAY4_ADDS.SPOTS } };
  if (day < 5) return map4;
  const C = MAP.DAY5_ADDS;
  return { ...map4, WALK: [...map4.WALK, ...C.WALK], SPOTS: { ...map4.SPOTS, ...C.SPOTS }, BARRIERS: [...(map4.BARRIERS || []), ...C.BARRIERS] };
}

/** A day's camp data (1 or 2); eatures the day's own mechanics. */
export function campData(day = 1) {
  if (day < 2) return CAMP_DATA;
  if (day >= 7) {
    return { map: mapFor(5), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2, ...ZONES_D4, ...ZONES_D5], day: DAY7, lines: LINES,
      features: day7Features };
  }
  if (day >= 6) {
    return { map: mapFor(5), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2, ...ZONES_D4, ...ZONES_D5], day: DAY6, lines: LINES,
      features: day6Features };
  }
  if (day >= 5) {
    return { map: mapFor(5), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2, ...ZONES_D4, ...ZONES_D5], day: DAY5, lines: LINES,
      features: day5Features };
  }
  if (day >= 4) return { map: mapFor(4), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2, ...ZONES_D4], day: DAY4, lines: LINES, features: day4Features };
  if (day >= 3) return { map: mapFor(3), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2], day: DAY3, lines: LINES, features: day3Features };
  return { map: mapFor(2), objects: OBJECTS, people: PEOPLE, zones: [...ZONES, ...ZONES_D2], day: DAY2, lines: LINES, features: day2Features };
}

/** The day a camp scene starts: the save's day, or the day asked for (a finished day 1 goes on to day 2). */
export function dayOf(params = {}) {
  return params.save?.day || params.day || 1;
}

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
  input.mapAction('n', 'KeyN');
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
  scenes.register(new CampScene({ name: 'camp', data: (p) => campData(dayOf(p)), storage: o.storage, makeCanvas, sfx: SFX, onGame }));
  scenes.register(new CampScene({ name: 'yard', data: YARD, storage: null, makeCanvas, sfx: SFX, onGame, features: yardFeatures }));
  scenes.register(new CreditsScene());
  scenes.switchTo(o.startScene || 'title', o.startParams || {});
  return { world, scenes, offscreen };
}
