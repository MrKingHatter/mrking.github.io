/** objects-later.js - the object entries of days 2-7 and the art-less day 1 extras (L0): every talking object, sit spot, toy and the gull */
// They stay hidden (`from: 'art'`, a job that never fires) until their area is built and drawn in its D milestone, which
// swaps `from` for the beat that shows each one; the boxes are first placements inside each area's rect (map.js).
// sit: a sit spot (moments in sitspots.js, `sitKey` when the moments use another name); toy: Space rings or throws it
// (toys.js); gull: the stash and the seagull answer with the day's line (seagull.js).

const H = { from: 'art' };
// shown by day 2's own rules (core/day2.js): hidden on day 1
const D2 = { from: 'day2' };
// shown by day 3's own rules (core/day3.js): hidden before it
const D3 = { from: 'day3' };
const place = (id, name, area, at, size, o = {}) => ({ id, name, tag: 'place', area, at, size, foot: 0, ...H, ...o });
const thing = (id, name, area, at, size, o = {}) => ({ id, name, tag: 'thing', area, at, size, ...H, ...o });

export const LATER = [
  // 1 Gate
  place('road', 'the road', 'gate', [28, 0], [64, 10]),
  place('wall', 'the gate wall', 'gate', [24.4, 2.2], [40, 10], { foot: 4, sit: true }),
  // 2 Reception
  place('wordboard', 'the word board', 'reception', [34.3, 6.1], [42, 30], { foot: 4, feet: [[6, 31]], ...D2 }),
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
  thing('sledgehammer', 'the sledgehammer', 'showers', [51, 15.4], [12, 10], { icon: 'Hammer', heavy: true, ...D2 }),
  place('mannequin', 'the mannequin', 'showers', [56.2, 11.2], [12, 22], { foot: 6 }),
  place('firstaid', 'the first-aid shed', 'showers', [55.6, 14.4], [20, 18], { foot: 10 }),
  // 5 Bar
  place('menuboard', 'the NO CREAM board', 'bar', [46.1, 18.1], [34, 28], { foot: 4, ...D3 }),
  place('stove', 'the stove', 'bar', [40.4, 21.4], [14, 12], { foot: 6, ...D3 }),
  place('pizzaOven', 'the pizza oven', 'bar', [46.2, 22.2], [28, 24], { foot: 8, ...D3 }),
  place('radio', 'the radio', 'bar', [38.4, 17.1], [8, 6], { ...D3 }),
  thing('guanciale', 'the guanciale', 'bar', [37.2, 21.2], [8, 6], { icon: 'Guanciale', ...D3 }),
  place('vase', 'the vase', 'bar', [36.6, 17.1], [8, 6], { ...D3 }),
  place('sunrise', 'the sunrise', 'bar', [37, 16], [60, 10]),
  place('stool', 'the bar stool', 'bar', [43.6, 20.2], [10, 12], { foot: 4, sit: true }),
  // 7-8 Lower pitches and the beach
  thing('ball', 'the ball', 'lower', [14, 25], [6, 6]),
  place('boulder', 'the boulder', 'lower', [16.9, 28.4], [34, 24], { foot: 20, icon: 'Rock', standAbove: true, ...D2 }),
  place('cairn', 'the cairn', 'beach', [20.6, 30.3], [14, 20], { foot: 6, sit: true, ...D2 }),
  place('crab', 'the crab', 'beach', [10, 34], [8, 6]),
  place('shells', 'the shells', 'beach', [12.5, 33.5], [8, 6]),
  place('stones', 'the skipping stones', 'beach', [18, 35.2], [10, 6], { toy: true, sfx: 'splash' }),
  place('pier', 'the pier', 'beach', [22, 34], [64, 24]),
  place('pierEnd', 'the end of the pier', 'beach', [25.6, 35.4], [14, 8], { sit: true }),
  place('lanterns', 'the lanterns', 'beach', [24, 33], [8, 14]),
  place('stash', 'the seagull\'s stash', 'beach', [31.2, 29.4], [10, 8], { gull: true, sfx: 'quack' }),
  place('seagull', 'the seagull', 'beach', [32.4, 28.4], [10, 8], { gull: true, sfx: 'quack' }),
  // day 2's new things and places (core/day2.js shows them by the day's state; their spots move with the check-ins)
  thing('parasol', 'the parasol', 'showers', [47.4, 13.6], [14, 24], { icon: 'Parasol', his: true, ...D2 }),
  thing('penguin', 'Pingu', 'beach', [28.6, 31.2], [8, 8], { icon: 'Penguin', ...D2 }),
  place('gullNest', 'the seagull\'s nest', 'beach', [28.4, 31.4], [12, 8], { foot: 0, ...D2 }),
  place('letterA', 'something shiny', 'lower', [17.5, 29.3], [10, 12], { foot: 0, icon: 'A', ...D2 }),
  place('penguins', 'Joel\'s penguins', 'lower', [0, 0], [10, 6], { foot: 0, ...D2 }),
  place('flowerBox', 'the flower box', 'reception', [40.8, 6.3], [28, 14], { foot: 4, icon: 'Box', ...D2 }),
  place('camper', 'the camper van', 'lower', [0, 0], [64, 34], { foot: 10, ...D2 }),
  place('lowerPine', 'the pines', 'lower', [10.3, 21.6], [22, 30], { foot: 8, ...D2 }),
  ...[32.4, 33.1, 33.8, 34.5, 35.2].map((x, i) => thing('bloom' + (i + 1), 'an oleander flower', 'oleander', [x, 18.05], [6, 6],
    { icon: 'Flower', gather: 'flower', pool: 'bloom', ...D2 })),
  thing('hibiscus', 'a hibiscus', 'beach', [2.2, 33.6], [8, 8], { icon: 'Flower', hidden: true, ...D2 }),
  // day 3's new things and places (core/day3.js shows them by the day's state)
  thing('stools', 'the bar stools', 'bar', [37.4, 22.5], [24, 12], { icon: 'Stool', his: true, ...D3 }),
  thing('plates', 'the plates', 'bar', [36.6, 19.6], [8, 6], { icon: 'Plate', ...D3 }),
  thing('rope', 'the rope', 'cove', [44, 29.4], [8, 6], { icon: 'Rope', ...D3 }),
  place('fallenPine', 'the fallen pine', 'upper', [14.6, 16.4], [48, 12], { foot: 0, icon: 'Axe', ...D3 }),
  ...[0, 1, 2, 3, 4, 5].map(i => thing('plank' + (i + 1), 'a plank', 'upper', [14.8 + i * 0.62, 17.3], [8, 5], { icon: 'Plank', gather: 'plank', pool: 'plank', ...D3 })),
  place('letterI', 'something shiny', 'upper', [18.9, 17], [8, 10], { foot: 0, icon: 'I', ...D3 }),
  place('jam', 'the jam table', 'bar', [40.6, 24.2], [14, 10], { foot: 0, icon: 'Wasp', ...D3 }),
  thing('basil', 'a basil pot', 'bar', [36.2, 24.6], [8, 8], { icon: 'Flower', hidden: true, ...D3 }),  // 9 Stream, bridge and the pine wood
  place('stream', 'the stream', 'stream', [7, 10], [20, 60]),
  place('bridge', 'the bridge', 'stream', [6, 14], [48, 32], { icon: 'Bridge', ...D3 }),
  place('mushrooms', 'the mushrooms', 'wood', [2.4, 18], [10, 8]),
  place('hammock', 'the hammock', 'wood', [2, 20], [40, 20], { foot: 6, sit: true }),
  place('nest', 'the bird\'s nest', 'wood', [3.2, 9], [10, 8]),
  // 10 Cliff
  place('lookoutBench', 'the lookout bench', 'cliff', [4, 2.4], [28, 12], { foot: 6, sit: true, sitKey: 'lookout' }),
  place('moon', 'the moon', 'cliff', [6, 0.5], [14, 14]),
];
