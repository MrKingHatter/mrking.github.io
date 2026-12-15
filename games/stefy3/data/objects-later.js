/** objects-later.js - the object entries of days 2-7 and the art-less day 1 extras (L0): every talking object, sit spot, toy and the gull */
// They stay hidden (`from: 'art'`, a job that never fires) until their area is built and drawn in its D milestone, which
// swaps `from` for the beat that shows each one; the boxes are first placements inside each area's rect (map.js).
// sit: a sit spot (moments in sitspots.js, `sitKey` when the moments use another name); toy: Space rings or throws it
// (toys.js); gull: the stash and the seagull answer with the day's line (seagull.js); bloom: a hidden flower's own colour
// (its little dot in the world: scenes/camp.js).

const H = { from: 'art' };
// shown by day 2's own rules (core/day2.js): hidden on day 1
const D2 = { from: 'day2' };
// shown by day 3's own rules (core/day3.js): hidden before it
const D3 = { from: 'day3' };
// shown by day 4's own rules (core/day4.js): hidden before it
const D4 = { from: 'day4' };
// shown by day 5's own rules (core/day5.js): hidden before it
const D5 = { from: 'day5' };
// shown by day 6's own rules (core/day6.js): hidden before it
const D6 = { from: 'day6' };
// shown by day 7's own rules (core/day7.js): hidden before it
const D7 = { from: 'day7' };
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
  // Tom's empty basket (day 6 carries it from left of the desk to the desk's right end, where Tom sleeps in it from then on)
  thing('tomBasket', 'Tom\'s basket', 'reception', [36.2, 6.8], [24, 14], { icon: 'basket', his: true, ...D6 }),
  // where the basket goes, at the desk's right end off the way to the porch, and where Duckie sits on the desk (Mikkel puts it back there)
  // where Tom sleeps by the bins: his basket is brought to him there (playtest 5, 6.2)
  place('basketSpot', 'the bins corner', 'bar', [43.0, 25.8], [24, 14], { foot: 0, ...D6 }),
  place('duckieSpot', 'the desk', 'reception', [39.5, 4.8], [10, 10], { foot: 0, ...D6 }),
  place('step', 'the reception step', 'reception', [38.2, 9.4], [24, 8], { foot: 4, sit: true }),
  // 3 Upper pitches and the oleander path
  place('washingLine', 'the washing line', 'upper', [18.6, 10.6], [60, 14]),
  thing('sock', 'the sock', 'upper', [21.6, 11.6], [6, 6]),
  place('emmaChair', 'Emma\'s hanging chair', 'upper', [21.8, 12.8], [14, 12], { foot: 4, sit: true }),
  place('plush', 'the crocheted plush', 'upper', [16.6, 14.6], [8, 8], { toy: true, sfx: 'pickup' }),
  place('lamp', 'the oleander lamp', 'oleander', [33.2, 18.6], [8, 22], { foot: 4 }),
  // 4 Showers
  thing('sledgehammer', 'the sledgehammer', 'showers', [51, 15.4], [12, 10], { icon: 'Hammer', heavy: true, verb: 'smash', ...D2 }),
  // 5 Bar
  // the menu board and the oven beside the bar, on the bar's ground (playtest 2: both stood in the hedge east of it)
  place('menuboard', 'the menu board', 'bar', [43.85, 18.1], [34, 28], { foot: 4, ...D3 }),
  place('stove', 'the stove', 'bar', [40.4, 21.4], [14, 12], { foot: 6, ...D3 }),
  // the radio on the reception desk (day 4: the storm warning)
  place('radio', 'the radio', 'reception', [38.2, 4.9], [10, 8], { ...D4 }),
  thing('guanciale', 'the guanciale', 'bar', [37.2, 21.2], [8, 6], { icon: 'Guanciale', ...D3 }),
  place('vase', 'the vase', 'bar', [36.6, 17.1], [8, 6], { ...D3 }),
  place('sunrise', 'the sunrise', 'bar', [37, 16], [60, 10]),
  place('stool', 'the bar stool', 'bar', [43.6, 20.2], [10, 12], { foot: 4, sit: true }),
  // 7-8 Lower pitches and the beach
  thing('ball', 'the ball', 'lower', [14, 25], [6, 6]),
  place('boulder', 'the boulder', 'lower', [16.9, 28.4], [34, 24], { foot: 20, feet: [[2.6, 28]], icon: 'Rock', standAbove: true, ...D2 }),
  place('cairn', 'the cairn', 'beach', [20.6, 30.3], [14, 20], { foot: 6, sit: true, ...D2 }),
  place('crab', 'the crab', 'beach', [10, 34], [8, 6]),
  place('shells', 'the shells', 'beach', [12.5, 33.5], [8, 6]),
  place('stones', 'the skipping stones', 'beach', [18, 35.2], [10, 6], { toy: true, sfx: 'splash' }),
  // the pier (day 5, job 24): its old posts stand in the water from the morning; the walk onto it opens with the job
  place('pier', 'the pier', 'beach', [21.9, 34.6], [36, 70], { icon: 'driftwood', standAbove: true, ...D5 }),
  place('pierEnd', 'the end of the pier', 'beach', [22.1, 37.4], [32, 8], { sit: true, ...D5 }),
  // the low posts by the pier (day 5): three lanterns hang on them, one per carry, and he lights them (the art counts them)
  place('lanterns', 'the lantern posts', 'beach', [17.0, 32.375], [40, 18], { foot: 4, ...D5 }),
  place('stash', 'the seagull\'s stash', 'beach', [25.4, 31.9], [30, 14], { gull: true, sfx: 'quack', ...D5 }),
  place('seagull', 'the seagull', 'beach', [32.4, 28.4], [10, 8], { gull: true, sfx: 'quack' }),
  // day 2's new things and places (core/day2.js shows them by the day's state; their spots move with the check-ins)
  thing('parasol', 'the parasol', 'showers', [47.4, 13.6], [14, 24], { icon: 'Parasol', his: true, ...D2 }),
  thing('penguin', 'Pingu', 'beach', [28.6, 31.2], [8, 8], { icon: 'Penguin', ...D2 }),
  place('gullNest', 'the seagull\'s nest', 'beach', [28.4, 31.4], [12, 8], { foot: 0, ...D2 }),
  place('penguins', 'Joel\'s penguins', 'lower', [0, 0], [10, 6], { foot: 0, ...D2 }),
  // its mask is the van's drawn rows (P3 M12: the roof and wheels stopped her a cell short of them)
  place('camper', 'the camper van', 'lower', [0, 0], [64, 34], { foot: 10, solid: [0, 2, 64, 30], ...D2 }),
  place('lowerPine', 'the pines', 'lower', [10.3, 21.6], [22, 30], { foot: 8, feet: [[9, 5]], ...D2 }),
  // the shade at pitch 9 (day 4's check-in card: "Pitch 9, under the pines"; audit d4: no tree stood near it), on the lawn
  // once the lower pitches open (j8); no solid: the lane past pitch 9's tent stays open (its trunk narrowed it: p2b gate d7)
  place('shadePine', 'the pines', 'lower', [22.7, 25.0], [22, 30], { from: 'j8' }),
  ...[32.4, 33.1, 33.8, 34.5, 35.2].map((x, i) => thing('bloom' + (i + 1), 'an oleander flower', 'oleander', [x, 18.05], [6, 6],
    { icon: 'Flower', gather: 'flower', pool: 'bloom', ...D2 })),
  thing('hibiscus', 'the red hibiscus', 'beach', [26.9, 30.9], [8, 8], { icon: 'Flower', carry: false, bloom: '#ce3a32', ...D2 }),
  // day 3's new things and places (core/day3.js shows them by the day's state)
  thing('stools', 'the bar stools', 'bar', [37.4, 22.5], [24, 12], { icon: 'Stool', his: true, ...D3 }),
  // in the bar window, on its counter (playtest 5, 3.1: shown as the bar opens, taken from there): the box at the bar's
  // front, where she stands, the art lifted onto the counter (artDy)
  thing('plates', 'the plates', 'bar', [39.3, 19.75], [8, 6], { icon: 'Plate', artDy: 20, ...D3 }),
  thing('rope', 'the rope', 'cove', [44, 29.4], [8, 6], { icon: 'Rope', ...D3 }),
  place('fallenPine', 'the fallen pine', 'upper', [14.6, 16.4], [48, 12], { foot: 0, icon: 'Axe', ...D3 }),
  ...[0, 1, 2, 3, 4, 5].map(i => thing('plank' + (i + 1), 'a plank', 'upper', [14.8 + i * 0.62, 17.3], [8, 5], { icon: 'Plank', gather: 'plank', pool: 'plank', ...D3 })),
  place('jam', 'the jam table', 'bar', [40.6, 24.2], [14, 10], { foot: 0, icon: 'Wasp', ...D3 }),
  thing('basil', 'her basil pot', 'bar', [36.2, 24.6], [8, 8], { icon: 'Flower', carry: false, bloom: '#6a963e', ...D3 }),
  // the pantry crate in the bar window beside the plates (his to carry to the stove) and the one plate she carries from the stack
  thing('crate', 'the pantry crate', 'bar', [40.6, 19.75], [12, 10], { icon: 'crate', his: true, artDy: 24, ...D3 }),
  thing('plate', 'a plate', 'bar', [39.3, 19.75], [10, 5], { icon: 'Plate', carry: false, ...D3 }),
  // day 4's things and places (core/day4.js shows them by the day's state)
  thing('pillow', 'the pillow', 'reception', [41.4, 9.7], [10, 6], { icon: 'pillow', ...D4 }),
  thing('flytrap', 'the flytrap', 'reception', [45.9, 9.4], [8, 10], { icon: 'flytrap', ...D4 }),
  thing('rose', 'her rose', 'reception', [46.6, 9.4], [8, 10], { icon: 'rose', ...D4 }),
  place('shelf', 'the reception shelf', 'reception', [47.0, 6.0], [16, 12], { foot: 4, icon: 'Box', ...D4 }),
  // Liiv's tent in its bag (he carries it to her pitch) and the branch the storm breaks off the pine onto the path
  thing('tentBag', 'Liiv\'s tent bag', 'reception', [36.4, 9.4], [12, 8], { icon: 'Tent', his: true, ...D4 }),
  place('stormBranch', 'the fallen branch', 'upper', [18.4, 15.0], [34, 10], { foot: 0, ...D4 }),
  place('roseVase', 'the rose in the vase', 'bar', [39.6, 19.1], [10, 12], { foot: 0, ...D4 }),
  // her blue tulip in the bar vase, from day 3 (core/game.js shows it; the bench gives it to him on day 7): on the bar's
  // counter, like the rose's vase (playtest 2: it stood off the bar's left end, in the air)
  place('tulipVase', 'the blue tulip', 'bar', [38.6, 19.4], [8, 8], { foot: 0, pool: 'vase' }),
  place('stormTentA', 'Liiv\'s tent', 'lower', [0, 0], [30, 16], { foot: 0, solid: [-4, -10, 38, 25], icon: 'Tent', ...D4 }),
  place('stormTentB', 'Charmie\'s tent', 'lower', [0, 0], [30, 16], { foot: 0, solid: [-4, -10, 38, 25], icon: 'Tent', ...D4 }),
  place('fallenM', 'a fallen letter', 'gate', [27.6, 5.4], [8, 8], { foot: 0, icon: 'M', ...D4 }),
  place('fallenP', 'a fallen letter', 'upper', [24.2, 12.6], [8, 8], { foot: 0, icon: 'P', ...D4 }),
  place('fallenG', 'a fallen letter', 'reception', [34.4, 10.0], [8, 8], { foot: 0, icon: 'G', ...D4 }),
  place('driftwood', 'the driftwood', 'beach', [8.6, 33.2], [30, 10], { foot: 0, ...D4 }),
  ...[[15.0, 12.2], [30.4, 14.6], [38.6, 23.2], [47.6, 14.4]].map(([x, y], i) => place('mess' + (i + 1), i % 2 ? 'storm leaves' : 'a storm branch', 'upper', [x, y], [16, 8],
    { foot: 0, ...D4 })),
  thing('daisy', 'a little daisy', 'cove', [38.2, 29.1], [8, 8], { icon: 'Flower', carry: false, bloom: '#faf8f0', ...D4 }),
  // day 5's things and places (core/day5.js shows them by the day's state)
  thing('beam', 'the driftwood beam', 'beach', [11.6, 32.6], [28, 8], { icon: 'driftwood', big: true, ...D5 }),
  // the storm's branch on the path under the tall pine (day 4's stormBranch falls there; day 5 drags it to the woodpile,
  // where it stays for day 7's stage)
  thing('fallenBranch', 'the storm\'s branch', 'upper', [18.4, 15.0], [34, 10], { icon: 'branch', his: true, heavy: true, mergeInto: 'woodpile', ...D5 }),
  thing('cyclamen', 'a little cyclamen', 'upper', [19.6, 15.3], [6, 6], { icon: 'Flower', carry: false, bloom: '#ec76a6', ...D5 }),
  place('woodpile', 'the woodpile', 'showers', [45.0, 14.4], [26, 12], { foot: 4, ...D5 }),
  ...[42.8, 43.25, 43.7].map((x, i) => thing('lantern' + (i + 1), 'a lantern', 'reception', [x, 5.0], [6, 8],
    { icon: 'lantern', mergeInto: 'lanterns', ...D5 })),
  place('bramble', 'the bramble', 'upper', [14.1, 6.0], [26, 16], { foot: 0, icon: 'Flower', ...D5 }),
  place('cliffRocks', 'the rocks on the path', 'upper', [12.6, 7.3], [26, 14], { foot: 0, icon: 'Rock', ...D5 }),
  place('cliffSteps', 'the cliff steps', 'cliff', [10.4, 2.2], [30, 44], { foot: 0, ...D5 }),
  // 9 Stream, bridge and the pine wood
  place('stream', 'the stream', 'stream', [7, 10], [20, 60]),
  place('bridge', 'the bridge', 'stream', [6, 14], [48, 32], { icon: 'Bridge', ...D3 }),
  place('mushrooms', 'the mushrooms', 'wood', [2.4, 18], [10, 8]),
  // 10 Cliff
  place('lookoutBench', 'the lookout bench', 'cliff', [3.4, 1.4], [48, 26], { foot: 6, sit: true, sitKey: 'lookout', ...D5 }),
  // her moonflower over the bins corner south of the bar: a bud all week, open on day 6's night (its rent)
  thing('moonflower', 'a moonflower', 'bar', [45.4, 24.2], [6, 6], { icon: 'Flower', carry: false, bloom: '#eeeed8', ...D6 }),
  place('moon', 'the moon', 'cliff', [6, 0.5], [14, 14]),
  // day 6's things and places (core/day6.js shows them by the day's state)
  place('torchStand', 'the torch', 'reception', [35.0, 6.6], [8, 12], { icon: 'torch', ...D6 }),
  place('bin', 'the bins', 'bar', [44.4, 24.6], [14, 14], { foot: 4, ...D6 }),
  // Duckie, where Tom sleeps on it at the bins corner (core/day6.js puts it under him), until Mikkel takes it back to the desk
  thing('duckieLoose', 'Duckie', 'bar', [44.9, 25.4], [10, 10], { icon: 'Duckie', mergeInto: 'duckieSpot', ...D6 }),
  // where Tom ran: out of the door, down the main path, along the oleander path to the bins corner
  ...[[30.0, 12.6], [34.4, 19.4], [42.6, 24.6]].map(([x, y], i) => place('fluff' + (i + 1), 'Duckie\'s fluff', 'oleander', [x, y], [8, 6], { icon: 'fluff', ...D6 })),
  place('stagePlanks', 'the festa stage planks', 'oleander', [25.2, 19.6], [24, 10], { ...D6 }),
  place('stage', 'the festa stage', 'oleander', [24.4, 18.0], [72, 28], { solid: [0, 12, 72, 6], ...D7 }),
  place('bunting', 'the bunting', 'oleander', [24.8, 18.0], [60, 10], { ...D6 }),
  // day 7's things and places (core/day7.js shows them by the day's state)
  thing('festaLights', 'the festa lights', 'reception', [34.4, 9.8], [10, 8], { icon: 'lights', his: true, ...D7 }),
  place('festaTable', 'the festa table', 'oleander', [29.6, 20.0], [32, 14], { foot: 4, solid: [0, 0, 32, 14], icon: 'plate', ...D7 }),
  thing('festaPot', 'the risotto pot', 'bar', [41.6, 22.4], [10, 8], { icon: 'pot', his: true, ...D7 }),
  // the stage's planks beside day 5's woodpile by the shed (its storm wood), two loads; the delivery van at the gate with
  // the new crate for the risotto, carried to the pantry by the bar (day 3's crate there is empty)
  thing('plankA', 'the planks', 'showers', [46.8, 14.5], [16, 8], { icon: 'planks', his: true, ...D7 }),
  thing('plankB', 'the planks', 'showers', [46.8, 15.1], [16, 8], { icon: 'planks', his: true, ...D7 }),
  // (bigger since playtest 5, 7.1; its solid foot stays the old van's width, so the way in from the gate keeps its room)
  place('van', 'the delivery van', 'gate', [30.4, 1.0], [52, 28], { foot: 4, feet: [[6, 36]], ...D7 }),
  thing('newCrate', 'the new crate', 'gate', [33.4, 3.4], [12, 10], { icon: 'crate', his: true, ...D7 }),
  place('pantry', 'the pantry by the bar', 'bar', [36.7, 17.8], [12, 10], { foot: 0, ...D7 }),
];
