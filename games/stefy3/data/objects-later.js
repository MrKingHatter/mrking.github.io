/** objects-later.js - the object entries of days 2-7 and the art-less day 1 extras (L0): every talking object, sit spot, toy and the gull */
// They stay hidden (`from: 'art'`, a job that never fires) until their area is built and drawn in its D milestone, which
// swaps `from` for the beat that shows each one; the boxes are first placements inside each area's rect (map.js).
// sit: a sit spot (moments in sitspots.js, `sitKey` when the moments use another name); toy: Space rings or throws it
// (toys.js); gull: the stash and the seagull answer with the day's line (seagull.js).

const H = { from: 'art' };
const place = (id, name, area, at, size, o = {}) => ({ id, name, tag: 'place', area, at, size, foot: 0, ...H, ...o });
const thing = (id, name, area, at, size, o = {}) => ({ id, name, tag: 'thing', area, at, size, ...H, ...o });

export const LATER = [
  // 1 Gate
  place('road', 'the road', 'gate', [28, 0], [64, 10]),
  place('wall', 'the gate wall', 'gate', [24.4, 2.2], [40, 10], { foot: 4, sit: true }),
  // 2 Reception
  place('wordboard', 'the word board', 'reception', [35.4, 2.2], [16, 12], { foot: 4 }),
  place('gameboy', 'the Game Boy', 'reception', [41.2, 8.8], [8, 6]),
  place('keyrack', 'the key rack', 'reception', [46.2, 3], [12, 10]),
  place('cacti', 'the cacti', 'reception', [46.4, 7.4], [10, 12], { foot: 4 }),
  place('tomBasket', 'Tom\'s basket', 'reception', [40.4, 7.2], [14, 10], { foot: 4 }),
  place('step', 'the reception step', 'reception', [38.2, 9.4], [24, 8], { foot: 4, sit: true }),
  // 3 Upper pitches and the oleander path
  place('washingLine', 'the washing line', 'upper', [18.6, 10.6], [60, 14]),
  thing('sock', 'the sock', 'upper', [21.6, 11.6], [6, 6]),
  place('emmaChair', 'Emma\'s hammock chair', 'upper', [21.8, 12.8], [14, 12], { foot: 4, sit: true }),
  place('plush', 'the crocheted plush', 'upper', [16.6, 14.6], [8, 8], { toy: true, sfx: 'pickup' }),
  place('lamp', 'the oleander lamp', 'oleander', [33.2, 18.6], [8, 22], { foot: 4 }),
  // 4 Showers
  thing('sledgehammer', 'the sledgehammer', 'showers', [51, 15.6], [10, 10]),
  place('mannequin', 'the mannequin', 'showers', [56.2, 11.2], [12, 22], { foot: 6 }),
  place('firstaid', 'the first-aid shed', 'showers', [55.6, 14.4], [20, 18], { foot: 10 }),
  // 5 Bar
  place('menuboard', 'the menu board', 'bar', [45.8, 18], [14, 16], { foot: 4 }),
  place('stove', 'the stove', 'bar', [40.2, 17.2], [14, 12], { foot: 6 }),
  place('pizzaOven', 'the pizza oven', 'bar', [46.2, 22], [20, 24], { foot: 8 }),
  place('radio', 'the radio', 'bar', [38.4, 17.1], [8, 6]),
  place('guanciale', 'the guanciale', 'bar', [41.4, 17.1], [8, 6]),
  place('vase', 'the vase', 'bar', [36.6, 17.1], [8, 6]),
  place('sunrise', 'the sunrise', 'bar', [37, 16], [60, 10]),
  place('stool', 'the bar stool', 'bar', [43.6, 20.2], [10, 12], { foot: 4, sit: true }),
  // 7-8 Lower pitches and the beach
  thing('ball', 'the ball', 'lower', [14, 25], [6, 6]),
  place('boulder', 'the boulder', 'beach', [16.5, 31], [24, 18], { foot: 10 }),
  place('cairn', 'the cairn', 'lower', [20, 32], [14, 16], { foot: 6, sit: true }),
  place('crab', 'the crab', 'beach', [10, 34], [8, 6]),
  place('shells', 'the shells', 'beach', [12.5, 33.5], [8, 6]),
  place('stones', 'the skipping stones', 'beach', [18, 35.2], [10, 6], { toy: true, sfx: 'splash' }),
  place('pier', 'the pier', 'beach', [22, 34], [64, 24]),
  place('pierEnd', 'the end of the pier', 'beach', [25.6, 35.4], [14, 8], { sit: true }),
  place('lanterns', 'the lanterns', 'beach', [24, 33], [8, 14]),
  place('stash', 'the seagull\'s stash', 'beach', [31.2, 29.4], [10, 8], { gull: true, sfx: 'quack' }),
  place('seagull', 'the seagull', 'beach', [32.4, 28.4], [10, 8], { gull: true, sfx: 'quack' }),
  // 9 Stream, bridge and the pine wood
  place('stream', 'the stream', 'stream', [7, 10], [20, 60]),
  place('bridge', 'the bridge', 'stream', [6, 14], [48, 32]),
  place('mushrooms', 'the mushrooms', 'wood', [2.4, 18], [10, 8]),
  place('hammock', 'the hammock', 'wood', [2, 20], [40, 20], { foot: 6, sit: true }),
  place('nest', 'the bird\'s nest', 'wood', [3.2, 9], [10, 8]),
  // 10 Cliff
  place('lookoutBench', 'the lookout bench', 'cliff', [4, 2.4], [28, 12], { foot: 6, sit: true, sitKey: 'lookout' }),
  place('moon', 'the moon', 'cliff', [6, 0.5], [14, 14]),
];
