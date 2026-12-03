/** yard.js - the controls yard (G0): one of each later control on one small map, its objects and its lines */
import { line } from './line.js';

const Y = { kind: 'job', day: 0, area: 'yard' };

export const YARD_MAP = {
  TILE: 16,
  MAP_W: 40,
  MAP_H: 24,
  AREAS: [
    { id: 'gather', name: 'gathering', rect: [1, 1, 9, 8] },
    { id: 'lift', name: 'the lift', rect: [10, 1, 9, 8] },
    { id: 'carry', name: 'the carry', rect: [19, 1, 9, 8] },
    { id: 'fight', name: 'the seagull', rect: [28, 1, 11, 8] },
    { id: 'wind', name: 'the wind', rect: [1, 9, 9, 14] },
    { id: 'cook', name: 'the stove', rect: [10, 9, 9, 14] },
    { id: 'checkin', name: 'check-in', rect: [19, 9, 9, 14] },
    { id: 'torch', name: 'the dark', rect: [28, 9, 11, 14] },
  ],
  WALK: [{ rect: [1, 1, 38, 22], kind: 'grass' }],
  SCENERY: [{ rect: [0, 0, 40, 24], kind: 'hedge' }, { rect: [29, 13, 9, 9], kind: 'wood' }],
  BARRIERS: [],
  SPOTS: { start: [20, 19], mikkelGate: [18, 21], yguest: [23, 12.6] },
  DARK: [29, 13, 9, 9],
};

export const YARD_OBJECTS = [
  { id: 'flowerA', name: 'a flower', tag: 'thing', area: 'gather', at: [2.5, 3], size: [6, 6], gather: 'flower', icon: 'Fl' },
  { id: 'flowerB', name: 'a flower', tag: 'thing', area: 'gather', at: [4.2, 2.2], size: [6, 6], gather: 'flower', icon: 'Fl' },
  { id: 'flowerC', name: 'a flower', tag: 'thing', area: 'gather', at: [6, 3.4], size: [6, 6], gather: 'flower', icon: 'Fl' },
  { id: 'fbox', name: 'the flower box', tag: 'place', area: 'gather', at: [7.4, 5], size: [22, 10], foot: 6, icon: 'Box' },
  { id: 'wood', name: 'the wood pile', tag: 'place', area: 'gather', at: [2, 6.5], size: [22, 12], foot: 8, icon: 'Wood' },
  { id: 'stack', name: 'the wood stack', tag: 'place', area: 'gather', at: [6.2, 7.2], size: [16, 8], foot: 6 },
  { id: 'nest', name: 'the nest', tag: 'thing', area: 'lift', at: [12, 6], size: [8, 6], icon: 'Nest' },
  { id: 'tallPine', name: 'the tall pine', tag: 'place', area: 'lift', at: [15, 1.4], size: [24, 44], foot: 10, high: true, icon: 'Pine' },
  { id: 'crate', name: 'the crate', tag: 'thing', area: 'carry', at: [21, 5], size: [22, 14], big: true, icon: 'Crate' },
  { id: 'gullPerch', name: 'the rocks', tag: 'place', area: 'fight', at: [33, 2], size: [16, 10], foot: 4, icon: 'Gull' },
  { id: 'ytent', name: 'the tent', tag: 'thing', area: 'wind', at: [4, 13], size: [16, 12], windy: true, icon: 'Tent' },
  { id: 'stove', name: 'the stove', tag: 'place', area: 'cook', at: [11.5, 10.2], size: [20, 14], foot: 8, icon: 'Stove' },
  { id: 'store', name: 'the store', tag: 'place', area: 'cook', at: [16.2, 10.2], size: [18, 16], foot: 8 },
  { id: 'guanciale', name: 'the guanciale', tag: 'thing', area: 'cook', at: [16.5, 12], size: [10, 6], mergeInto: 'stove', icon: 'Guanc' },
  { id: 'desk', name: 'the desk', tag: 'place', area: 'checkin', at: [20.5, 10.2], size: [36, 10], foot: 8 },
  { id: 'yduckie', name: 'Duckie', tag: 'place', area: 'torch', at: [35, 19], size: [10, 10], foot: 4, icon: 'Duckie' },
];

export const YARD_PEOPLE = [
  { id: 'yguest', name: 'a guest', tag: 'place', area: 'checkin', size: [12, 22], color: '#50a0a0' },
];

export const YARD_ZONES = [
  { id: 'dropZone', name: 'the crate spot', rect: [25, 2, 2, 2], kind: 'pitch', area: 'carry' },
];

export const YARD_DAY = {
  day: 0,
  minutes: 0,
  combo: 0,
  guests: [],
  hiddenFlower: null,
  flower: '-',
  signLetter: '-',
  nickname: '-',
  jobs: [
    { id: 'y_guanciale', area: 'cook', need: 'Guanc', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'guanciale', place: 'stove', dur: 1 }], wrong: {}, builds: [], hint: 'y_h_cook' },
    { id: 'y_cook', area: 'cook', need: 'Cook', clue: 'pan', owner: 'S', steps: [{ who: 'S', kind: 'use', place: 'stove', dur: 0.5 }],
      wrong: { M: 'cream' }, builds: [], hint: 'y_h_cook' },
  ],
  beats: [{ id: 'start', on: { start: true }, spawn: ['mikkel', 'yguest'], say: ['y_hello'], open: ['y_guanciale', 'y_cook'] }],
  pan: [],
  porch: [],
  lines: [
    line('y_hello', 'S', 'The yard. One of everything. Try it all.', { ...Y, kind: 'story' }),
    line('y_h_cook', 'M', '...the guanciale, by the stove?', { ...Y, kind: 'work' }),
    line('y_gather', 'S', 'One more for the bag.', Y),
    line('y_box_need', 'S', 'Three flowers first.', Y),
    line('y_box_done', 'S', 'A flower box. Pretty. Like me.', Y),
    line('y_haul', 'M', 'Two logs. Easy.', Y),
    line('y_toohigh', 'S', 'Too high. Rude tree.', Y),
    line('y_lifted', 'M', 'Up you go, boss.', { ...Y, tags: ['joke:height'] }),
    line('y_nest', 'S', 'Back home, little birds.', Y),
    line('y_crate_solo', 'S', 'Too heavy alone. Rude crate.', Y),
    line('y_crate_far', 'S', 'Mikkel. Other end. Now.', Y),
    line('y_crate_go', 'M', 'Got my end. Mostly.', Y),
    line('y_crate_done', 'S', 'Down. Gently. Good.', Y),
    line('y_gull_start', 'S', 'You. Seagull. Out.', Y),
    line('y_block', 'M', 'Blocked! Mikkel the wall.', Y),
    line('y_stamp', 'S', '!impissed', { ...Y, tags: ['joke:impissed'] }),
    line('y_hit', 'S', 'Ow. Rude bird.', Y),
    line('y_letme', 'M', 'Let me, boss?', Y),
    line('y_mine', 'S', 'No. My bird. My stamp.', Y),
    line('y_gull_won', 'S', '!permaban. Bye, bird.', { ...Y, tags: ['joke:permaban'] }),
    line('y_hold', 'M', 'Holding it. Peg it, boss!', Y),
    line('y_peg', 'S', 'Pegged. Stay, tent.', Y),
    line('y_flies', 'S', 'Whoa! I fly a little!', Y),
    line('y_dark', 'S', 'Dark. Torch, please.', Y),
    line('y_wish', 'yguest', 'Ombra, per favore!', { ...Y, tags: ['lang:it'] }),
    line('y_best', 'yguest', 'Ombra! Perfetto!', { ...Y, tags: ['lang:it'] }),
    line('y_ok', 'yguest', 'Va bene. Grazie.', { ...Y, tags: ['lang:it'] }),
    line('y_plated', 'S', 'Plated. No cream. Perfect.', { ...Y, tags: ['joke:carbonara'] }),
    line('y_card_wait', 'S', 'No guanciale yet. Mikkel?', Y),
    line('d_cream', 'M', 'I added cream. For flavour.', { kind: 'disaster', tags: ['joke:carbonara'] }),
    line('d_cream_u', 'S', 'We dont wanna a soup. Out.', { kind: 'disaster', needed: true, tags: ['joke:carbonara'] }),
    ...['stove', 'store', 'desk', 'yduckie', 'fbox', 'wood', 'stack', 'tallPine', 'gullPerch'].flatMap(obj => [
      line(`o_${obj}_s1`, 'S', { stove: 'My stove. My rules.', store: 'The store. Guanciale only.', desk: 'Check-in desk.',
        yduckie: 'Duckie! In the dark!', fbox: 'An empty box. Sad.', wood: 'Wood. Heavy. His.', stack: 'A neat stack.',
        tallPine: 'Tall. Taller than 170.', gullPerch: 'The seagull\'s rocks.' }[obj], { kind: 'object', obj, area: 'yard' }),
      line(`o_${obj}_m1`, 'M', { stove: 'Cream?', store: 'Guanciale. Got it.', desk: 'Very official.', yduckie: 'My brand!',
        fbox: 'Needs flowers.', wood: 'I can haul that.', stack: 'My work.', tallPine: 'I can reach. Almost.',
        gullPerch: 'I see the bird.' }[obj], { kind: 'object', obj, area: 'yard' }),
    ]),
    ...['nest', 'crate', 'ytent', 'guanciale', 'flowerA', 'flowerB', 'flowerC'].flatMap(obj => [
      line(`o_${obj}_s1`, 'S', { nest: 'A nest. Gently.', crate: 'Big crate. Together.', ytent: 'A tent. In the wind.',
        guanciale: 'The only bacon.', flowerA: 'A flower.', flowerB: 'A flower.', flowerC: 'A flower.' }[obj],
      { kind: 'object', obj, area: 'yard' }),
      line(`o_${obj}_m1`, 'M', { nest: 'This? The nest. Careful.', crate: 'This? Heavy one.', ytent: 'This? It moves.',
        guanciale: 'This? Guanciale. Not bacon.', flowerA: 'Pretty.', flowerB: 'Pretty.', flowerC: 'Pretty.' }[obj],
      { kind: 'object', obj, area: 'yard' }),
    ]),
  ],
  social: null,
};

export const YARD = { map: YARD_MAP, objects: YARD_OBJECTS, people: YARD_PEOPLE, zones: YARD_ZONES, day: YARD_DAY, lines: [] };
