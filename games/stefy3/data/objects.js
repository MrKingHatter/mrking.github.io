/** objects.js - every object on the day 1 camp: things (carryable) and places (stay put), with hit boxes in pixels */
// at: top-left in tiles; size: [w, h] in px; solid: the bottom `foot` px of the box block walking. A building's `solid`
// reaches 4 px past its side walls, so a body beside it is never drawn half inside it (playtest 4, 5.1: into the bar).
// icon: the need/thing icon text; from: shown from this beat or job on; day1 only.
// his: Mikkel's to carry (the intro's jobs that teach E): she cannot pick it up, and Space on it points her to him.
// sitKey: the sit moments' name when it differs from the id. LATER: the entries of days 2-7 and the art-less extras.
import { LATER } from './objects-later.js';

export const OBJECTS = [
  // 1 Gate and sign
  { id: 'sign', name: 'the sign', tag: 'place', area: 'gate', at: [26, 1.6], size: [72, 14], foot: 6, icon: 'Sign', outlineUp: 9 },
  { id: 'letterC', name: 'the C', tag: 'thing', area: 'gate', at: [30.2, 5], size: [8, 8], icon: 'C', mergeInto: 'sign' },
  // against reception's wall (SOLID from 35.125): no slot between them or behind it to wedge into (blind D9-full-02)
  { id: 'postbox', name: 'the postbox', tag: 'place', area: 'gate', at: [34.5, 2], size: [10, 14], foot: 14 },
  { id: 'arch', name: 'the arch', tag: 'place', area: 'gate', at: [29.4, 1], size: [20, 8], foot: 0 },
  // 2 Reception
  { id: 'bell', name: 'the bell', tag: 'place', area: 'reception', at: [37, 5], size: [8, 6], foot: 0, toy: true },
  { id: 'duckie', name: 'Duckie', tag: 'place', area: 'reception', sfx: 'quack', at: [39.5, 4.8], size: [10, 10], foot: 0 },
  { id: 'peach', name: 'Peach', tag: 'place', area: 'reception', at: [42, 4.7], size: [10, 12], foot: 0 },
  { id: 'guestbook', name: 'the guest book', tag: 'place', area: 'reception', at: [44.5, 5], size: [10, 6], foot: 0 },
  // the rent: the jar on the counter (core/rent.js), the flower she holds on the way to it, his forget-me-not pot by the
  // porch bench ("Don't touch. Day seven.")
  { id: 'jar', name: 'the rent jar', tag: 'place', area: 'reception', at: [40.5, 4.45], size: [20, 16], foot: 0 },
  { id: 'rentFlower', name: 'the rent flower', tag: 'thing', area: 'reception', at: [40.7, 6], size: [7, 11], from: 'rent', carry: false },
  { id: 'fmnPot', name: 'his little pot', tag: 'place', area: 'reception', at: [45.5, 8.6], size: [10, 10], foot: 0, from: 'pot' },
  { id: 'porch', name: 'the porch bench', tag: 'place', area: 'reception', at: [43.6, 8.6], size: [28, 10], foot: 6 },
  { id: 'lights', name: 'the string lights', tag: 'place', area: 'reception', at: [33.2, 7.3], size: [8, 28], foot: 6, feet: [[1.5, 2.4]], icon: 'Lights' },
  // 4 Showers and the shed
  { id: 'shed', name: 'the tool shed', tag: 'place', area: 'showers', at: [48.5, 10], size: [56, 26], foot: 20, solid: [-4, -20, 64, 46] },
  { id: 'ladder', name: 'the ladder', tag: 'thing', area: 'showers', at: [46.4, 12.2], size: [10, 20], icon: 'Ladder', his: true },
  { id: 'wrench', name: 'the wrench', tag: 'thing', area: 'reception', at: [35.2, 9.4], size: [10, 6], icon: 'Wrench', verb: 'fix', from: 'shower' },
  { id: 'shower', name: 'the shower', tag: 'place', area: 'showers', at: [53, 13], size: [36, 28], foot: 18, solid: [-4, -8, 44, 36], icon: 'Shower' },
  { id: 'demure', name: 'the shower sign', tag: 'place', area: 'showers', at: [50.4, 14.6], size: [14, 10], foot: 4 },
  // 3 Upper pitches
  { id: 'pine', name: 'the tall tree', tag: 'place', area: 'upper', at: [17.5, 11], size: [26, 36], foot: 10, feet: [[9, 8]], icon: 'Pine' },
  { id: 'tent', name: 'Emma\'s tent', tag: 'thing', area: 'upper', at: [19.1, 13.5], size: [16, 12], icon: 'Tent', from: 'emmaBags', his: true, pitchable: true,
    solid: [-11, -14, 38, 25] },
  { id: 'chair', name: 'Emma\'s chair', tag: 'thing', area: 'upper', at: [23.8, 13.4], size: [10, 8], icon: 'Chair', from: 'emmaBags' },
  { id: 'tap', name: 'the tap', tag: 'place', area: 'upper', at: [26.3, 12], size: [8, 12], foot: 5 },
  // 6 Oleander path
  { id: 'bench', name: 'the bench', tag: 'place', area: 'oleander', at: [24.6, 18.1], size: [28, 10], foot: 6, sit: true, sitKey: 'hedgeBench' },
  { id: 'hedge', name: 'the oleander hedge', tag: 'place', area: 'oleander', at: [32.2, 17.2], size: [56, 12], foot: 12 },
  // 5 Bar
  { id: 'bar', name: 'the bar', tag: 'place', area: 'bar', at: [38, 18], size: [96, 28], foot: 18, solid: [-4, -22, 104, 46] },
  { id: 'umbrella', name: 'the bar umbrella', tag: 'place', area: 'bar', at: [44.2, 21.5], size: [14, 24], foot: 6, feet: [[3, 8]] },
  // The cove
  { id: 'boat', name: 'the rowing boat', tag: 'place', area: 'cove', at: [42.8, 27.6], size: [30, 12], foot: 8 },
  ...LATER,
];

export const PEOPLE = [
  { id: 'emma', name: 'Emma', tag: 'place', area: 'upper', size: [12, 22], color: '#c070c8', from: 'emma' },
  { id: 'cyclist', name: 'the cyclist', tag: 'place', area: 'reception', size: [12, 22], color: '#50a060', from: 'j4' },
  // day 2's guests (spawned by its beats); `follows`: walks with that guest
  { id: 'joel', name: 'Joel', tag: 'place', area: 'reception', size: [12, 22], color: '#4a7ac8', from: 'day2' },
  { id: 'ollie', name: 'Ollie', tag: 'place', area: 'reception', size: [12, 22], color: '#c8a04a', from: 'day2', follows: 'joel', side: -1 },
  { id: 'andri', name: 'Andri', tag: 'place', area: 'reception', size: [12, 22], color: '#c84a6a', from: 'day2' },
  { id: 'fisherman', name: 'the fisherman', tag: 'place', area: 'reception', size: [12, 22], color: '#5a7a5a', from: 'day2' },
  { id: 'dutchWoman', name: 'the Dutch woman', tag: 'place', area: 'reception', size: [12, 22], color: '#e08030', from: 'day2' },
  { id: 'dutchMan', name: 'the Dutch man', tag: 'place', area: 'reception', size: [12, 22], color: '#e09050', from: 'day2', follows: 'dutchWoman', side: 1 },
  // day 3's guest, and Tom at the shed
  { id: 'ricky', name: 'Ricky', tag: 'place', area: 'bar', size: [12, 22], color: '#8a8a98', from: 'day3' },
  { id: 'tom', name: 'Tom', tag: 'place', area: 'showers', size: [12, 22], color: '#6a8a4a', from: 'day3' },
  // day 4's guests: Liiv, brambuska with her, and Charmie (Liiv's little dog)
  { id: 'liiv', name: 'Liiv', tag: 'place', area: 'reception', size: [12, 22], color: '#a0d0b0', from: 'day4' },
  { id: 'brambuska', name: 'brambuska', tag: 'place', area: 'reception', size: [12, 22], color: '#3a8a8a', from: 'day4', follows: 'liiv', side: -1 },
  { id: 'charmie', name: 'Charmie', tag: 'place', area: 'reception', size: [10, 10], color: '#f0f0f0', from: 'day4' },
  // day 5's guests: the French guest (a baguette under the arm) and Ju, who came on the same train
  { id: 'frenchGuest', name: 'the French guest', tag: 'place', area: 'reception', size: [12, 22], color: '#3050a0', from: 'day5' },
  { id: 'ju', name: 'Ju', tag: 'place', area: 'reception', size: [12, 22], color: '#b06030', from: 'day5', follows: 'frenchGuest', side: -1 },
];
