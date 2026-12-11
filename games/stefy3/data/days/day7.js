/** day7.js - day 7 (Festa, about 10 min with the ending): the stage finished, the festa dinner, the cake carried together, the seagull rematch and the last letter, Charmie and the fireworks, the lookout bench */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 7 };
const STORY = { kind: 'story', needed: true, day: 7 };
const REACT = { kind: 'job', day: 7 };
const WORK = { kind: 'work', day: 7 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 7 });
// a festa recall: what each guest brought back from their day, said once at the festa (core/day7.js)
const RECALL = { kind: 'recall', day: 7 };

// every guest at the festa, by their day: what they recall (core/day7.js says it on her first Space on them)
const GUEST_RECALLS = [
  ['emma', 'Fairy lights on my tent. Best pitch by the sea.'],
  ['cyclist', 'I came for one night. I stayed the week. Your fault.'],
  ['joel', 'Pingu is home! The seagull can look, not touch.'],
  ['ollie', 'Little buns, she called us. Rude. We love it.'],
  ['andri', 'Gracias, jefa. My best translation job.'],
  ['fisherman', 'The beach is open, thanks to the boulder.'],
  ['germanKid', 'Bubbles! No machine this time. Promise.'],
  ['dutchWoman', 'Mooi festa. The camper even has a garland.'],
  ['dutchMan', 'I counted the stars on the bar menu. Five.'],
  ['ricky', 'I stay behind the rope. I know. No cream.'],
  ['liiv', 'The storm night, remember? Charmie still loves that pillow.'],
  ['brambuska', 'No money no party. Today: party. Free.'],
  ['charmie', 'Wuff! (A happy little spin.)'],
  ['frenchGuest', 'Oui, the pier! I walked to the end. Magnifique.'],
  ['ju', 'I run the music tonight. Requests in the Discord.'],
];

// the week's marks on the map (M8): her look and his at the festa, one each
const MARKS = [
  ['sign', 'The sign. Every letter, and lit tonight.', 'Day one it said C_MPEGGIO. Look now.'],
  ['lights', 'His string lights. Day one. Still up. Still blinking.', 'I hung those. Taller than 170, see.'],
  ['tent', 'Emma\'s tent. Still standing. Still dry.', 'Pitched by me. The sea never got it again.'],
  ['shower', 'The shower works since day one. Mostly.', 'Fixed with a wrench and two tries.'],
  ['wordboard', 'The word board. Full of everybody\'s words.', 'Bølle, bolle, boble. All there.'],
  ['cairn', 'The cairn where the boulder was. The beach is ours.', 'I broke that boulder. With style.'],
  ['menuboard', 'NO CREAM. Still true. Forever true.', 'I read it every day. Out loud.'],
  ['bridge', 'The bridge. His planks, my rope.', 'Six planks. I counted. Twice.'],
  ['roseVase', 'The storm rose. Still alive in its vase.', 'We saved it in the rain. You did, boss.'],
  ['pier', 'The pier. Carried together, wobbled together.', 'It only wobbles a little. Character.'],
  ['lanterns', 'The lanterns from game night. Lit for the festa.', 'We carried those over the sand. Heavy.'],
  ['hammock', 'The hammock from the storm\'s tent. Comfy.', 'Torn canvas, happy ending.'],
  ['firstaid', 'The first-aid shed. Open, plasters inside.', 'Key from a seagull. What a week.'],
  ['mannequin', 'The dummy with the towel. Still calm.', 'It stares less now. Thanks to you.'],
  ['tomBasket', 'Tom\'s basket. Tom finally sleeps near people.', 'He hissed at me. Fair.'],
  ['stage', 'Our stage. Half in the dark, half today.', 'Every plank, mine. Every flag, yours.'],
  ['lookoutBench', 'The lookout bench. For the end of the night.', 'I\'ll save you a seat. The best one.'],
];

export const DAY7 = {
  day: 7,
  minutes: 10,
  combo: 1,
  mostOpen: 3,
  // the guest book's last page: the week's seven pressed flowers together (gfx/art/ui/guestbook.js `seven`)
  flower: 'seven',
  // the seventh godnat: his last nickname for her, said at the bench and kept on its card like nights 1-6 (Mikkel, 9 Dec)
  nickname: 'Mus',
  // the last letter, the R, comes back out of the seagull's stash (job 39); the dusk pan lights the whole sign
  signLetter: '-',
  hiddenFlower: 'forgetmenot',
  noneHint: 'h7_none',
  noneRecall: 'r7_none',
  flowerPick: 'flower7_pick',
  guests: [],
  // Emma behind her tent: the sand in front of it is the way to his fireworks (d7 gate: the two of them squeezed past her)
  cast: { emma: 'emmaFesta', cyclist: 'cyclistPitch' },
  startTime: 'noon',
  // the festa's own tune all day and into the evening; the lookout at night keeps the night's
  music: { noon: 'festa', dusk: 'festa' },
  // the porch is the lookout bench tonight (plan 2.3, the day flow's step 7)
  porchObj: 'lookoutBench',
  // the week's last day: its end card leads to the credits (scenes/credits.js), then the title
  ending: true,
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk', 'checkin', 'both'],

  jobs: [
    // only when day 5 left the cliff path: he lifts the rocks, she cuts the bramble (core/day7.js marks it done otherwise)
    { id: 'j36a', area: 'upper', need: 'rock', clue: 'weight', owner: 'T',
      steps: [{ who: 'M', kind: 'use', place: 'cliffRocks', dur: 1.5, hint: 'h7_j36ar', recall: 'r7_j36ar' },
        { who: 'S', kind: 'use', place: 'bramble', dur: 1.5, tool: 'shears', say: ['j36a_b'], hint: 'h7_j36ab', recall: 'r7_j36ab' }],
      wrong: {}, notYours: { S: 'w7_rocks_s', M: 'w7_bramble_m' }, builds: ['lookout'], done: 'j36a_done', hint: 'h7_j36a', recall: 'r7_j36a', talk: ['t7_j36a'] },
    // the stage: he lays the last planks, she puts the flowers up, he hangs the festa lights on it
    { id: 'j36', area: 'oleander', need: 'lights', clue: 'up', owner: 'T',
      steps: [{ who: 'M', kind: 'use', place: 'stage', dur: 2, hint: 'h7_j36p', recall: 'r7_j36p' },
        { who: 'S', kind: 'use', place: 'stage', dur: 1.5, say: ['j36_f'], hint: 'h7_j36f', recall: 'r7_j36f' },
        { who: 'M', kind: 'pair', thing: 'festaLights', place: 'stage', dur: 3, hint: 'h7_j36l', recall: 'r7_j36l' }],
      // his lights at the stage before the planks and her flowers: he says what comes first (audit d7)
      early: { M: 'w7_lights_early' },
      wrong: {}, notYours: { S: 'w7_stage_s', M: 'w7_stage_m' }, builds: ['stageFull'], done: 'j36_done', hint: 'h7_j36', recall: 'r7_j36', talk: ['t7_j36'] },
    // the festa dinner: she cooks (him at the stove is the cream again), he carries the pot to the festa table
    { id: 'j37', area: 'bar', need: 'pot', clue: 'hand', owner: 'T',
      steps: [{ who: 'S', kind: 'use', place: 'stove', dur: 3, say: ['j37_cook'], hint: 'h7_j37c', recall: 'r7_j37c' },
        { who: 'M', kind: 'pair', thing: 'festaPot', place: 'festaTable', dur: 1, hint: 'h7_j37t', recall: 'r7_j37t' }],
      wrong: { M: 'festaCream' }, builds: ['festaDinner'], done: 'j37_done', hint: 'h7_j37', recall: 'r7_j37', talk: ['t7_j37'] },
    // the cake: too big for one, carried together (day 5's carry), wobbling, to the festa table
    { id: 'j38', area: 'bar', need: 'cake', clue: 'weight', owner: 'T',
      steps: [{ who: 'S', kind: 'carry', thing: 'cake', place: 'festaTable', hint: 'h7_j38c', recall: 'r7_j38c' }],
      wrong: {}, builds: ['cakeUp'], done: 'j38_done', hint: 'h7_j38', recall: 'r7_j38', talk: ['t7_j38'] },
    // the seagull rematch: her stamps and his block (the fight); its whole stash goes back, with the sign's R
    { id: 'j39', area: 'beach', need: 'seagull', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'use', place: 'gullNest', dur: 0.5 }], wrong: { M: 'gullBoss7' }, builds: ['stashBack', 'signR'], done: 'j39_done',
      hint: 'h7_j39', recall: 'r7_j39', talk: ['t7_j39'] },
    // Charmie and the fireworks: he lights them (E), the bangs scare her, the pillow is hers to bring (him: under it, again)
    { id: 'j40', area: 'cove', need: 'pillow', clue: 'hand', owner: 'T',
      steps: [{ who: 'M', kind: 'use', place: 'fireworks', dur: 1.5, hint: 'h7_j40f', recall: 'r7_j40f' },
        { who: 'S', kind: 'pair', thing: 'pillow', place: 'charmie', hint: 'h7_j40p', recall: 'r7_j40p' }],
      wrong: { M: 'pillowAgain' }, notYours: { S: 'w7_fire_s' }, builds: ['fireworksUp'], done: 'j40_done',
      hint: 'h7_j40', hintHeld: 'h7_j40_held', recall: 'r7_j40', recallHeld: 'r7_j40_held', talk: ['t7_j40'] },
  ],

  beats: [
    { id: 'morning', on: { start: true }, say: ['b7_open', 'b7_open_m'], exchange: true, open: ['j36a', 'j36', 'j37'] },
    { id: 'cake', on: { jobs: ['j36', 'j37'], quiet: true }, say: ['b7_cake', 'b7_cake_m'], exchange: true, open: ['j38'], keyHint: 'eCarry' },
    { id: 'nap', on: { jobs: ['j36a', 'j36', 'j37', 'j38'] }, say: ['b7_nap_m'], nap: 'dream7' },
    { id: 'gull', on: { after: 'nap', napped: true, quiet: true }, sfx: 'quack', say: ['b7_gull', 'b7_gull_2'], exchange: true, open: ['j39'] },
    // the festa: the evening comes, everyone is at their spot, the music; then his fireworks
    { id: 'festa', on: { job: 'j39' }, time: 'dusk', festa: true, say: ['b7_festa', 'b7_festa_m'], exchange: true, open: ['j40'] },
    { id: 'dusk', on: { jobs: ['j36a', 'j36', 'j37', 'j38', 'j39', 'j40'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b7_open: { underWay: 'j36' },
    b7_open_m: { underWay: 'j36' },
    b7_cake: { underWay: 'j38' },
    b7_cake_m: { underWay: 'j38' },
    b7_gull: { underWay: 'j39' },
    b7_gull_2: { underWay: 'j39' },
    b7_festa: { underWay: 'j40' },
    b7_festa_m: { underWay: 'j40' },
  },

  // The dusk pan: the whole sign lit, the stage, the dinner and the cake, the stash given back, the lookout bench
  pan: [
    { add: 'signLit', obj: 'sign', say: 'p7_sign', build: 'signLit' },
    { add: 'stageFull', obj: 'stage', say: 'p7_stage' },
    { add: 'festaDinner', obj: 'festaTable', say: 'p7_table' },
    { add: 'stashBack', obj: 'stash', say: 'p7_stash' },
    { add: 'fireworksUp', obj: 'fireworks', say: 'p7_fireworks' },
    { add: 'lookout', obj: 'lookoutBench', say: 'p7_lookout' },
  ],
  duskStart: 'b7_dusk',
  guestbook: 'gb7_caption',
  guestbookFlowers: 'gb7_flowers',
  duskLine: 'b7_porch',
  // the ending on the lookout bench: the tulip for him, the camp's first season, the seventh godnat, her goodbye as its reply
  porch: ['po7_1', 'po7_2', 'po7_3', 'po7_4', 'po7_5', 'po7_m', 'po7_6'],
  starLines: { guests: 'st7_guests', flower: 'st7_flower', together: 'st7_together' },

  ambient: [
    { id: 'amb7_music', since: 'j36' },
    { id: 'amb7_ricky', area: 'bar' },
    ...OVERHEARD_AMBIENT[7],
  ],

  recalls: GUEST_RECALLS.map(([who]) => who),

  lines: [
    line('b7_open', 'S', 'Festa day! Everyone is back. The stage, the dinner.', STORY),
    line('b7_open_m', 'M', 'Planks and lights: me. Flowers and cooking: you.', STORY),
    line('b7_cake', 'S', 'Stage and dinner done. Now the cake! It\'s huge.', STORY),
    line('b7_cake_m', 'M', 'Too big for one. We carry it together: E.', STORY),
    line('b7_nap_m', 'M', 'Stand still, boss. One last nap before the party.', STORY),
    line('b7_gull', 'S', 'The seagull. On its nest. With everything.', STORY),
    line('b7_gull_2', 'S', 'Rematch. I stamp, Mikkel blocks. Then: banned.', STORY),
    line('b7_festa', 'S', 'Festa! The music, the lights, everyone.', STORY),
    line('b7_festa_m', 'M', 'Fireworks at the cove, boss. E: I light them.', STORY),
    // the jobs' lines
    line('j36a_b', 'S', 'Snip, snip. Careful with the thorns...', REACT),
    line('j36a_done', 'S', 'The path is open. The lookout, at last!', REACT),
    line('j36_f', 'S', 'Flowers on the stage. Every colour.', REACT),
    line('j36_p', 'M', 'Planks done. The flowers are yours, boss: Space.', REACT),
    line('j36_done', 'S', 'A whole stage. With lights. We did that.', REACT),
    line('j37_cook', 'S', 'Carbonara for the whole camp. No cream.', REACT),
    line('j37_pot', 'M', 'The pot is ready. E on it, E on the table.', REACT),
    line('j37_done', 'S', 'Dinner on the festa table! Ricky wants a plate. From behind his rope.', REACT),
    line('j38_done', 'S', 'The cake made it. Mostly. It wobbles.', REACT),
    line('j39_done', 'S', '!permaban. Everything back to the guests.', REACT),
    line('j39_r', 'S', 'And my R! Told you, bird. It goes up on the sign at dusk.', { ...REACT, tags: ['sure'] }),
    line('j40_bang', 'S', 'Charmie, at Liiv\'s tent! The bangs scare her. Her pillow!', REACT),
    line('j40_done', 'S', 'Charmie under her pillow. Safe. Again.', REACT),
    // not yours, the fight, the carry
    line('w7_rocks_s', 'S', 'The rocks are his. E: Mikkel lifts them.', WORK),
    line('w7_bramble_m', 'M', 'The bramble is yours, boss. Your careful hands.', WORK),
    line('w7_stage_s', 'S', 'His step first. E: Mikkel does it.', WORK),
    line('w7_stage_m', 'M', 'The flowers are yours, boss. Space.', WORK),
    line('w7_lights_early', 'M', 'Not yet, boss. Planks first, then your flowers.', WORK),
    line('w7_fire_s', 'S', 'Fireworks are his. E. I watch from far away.', WORK),
    line('w7_solo', 'S', 'This cake is huge. Mikkel! E, together.', WORK),
    line('w7_far', 'S', 'Mikkel, come! The other side of the cake.', WORK),
    line('w7_down', 'S', 'Not here. The cake goes on the festa table.', WORK),
  line('w7_cake_wait', 'S', 'Not yet. The stage and dinner first, then the cake.', WORK),
    line('w7_cake_down', 'M', 'Down, gently. It survived.', WORK),
    line('w7_gull_start', 'S', 'Rematch! Q: stamp when it lands. E: he blocks.', WORK),
    line('w7_gull_won', 'S', 'You, bird, are banned. Forever.', WORK),
    line('w7_gull_block', 'M', 'Blocked! Not today, bird.', WORK),
    line('w7_gull_stamp', 'S', '!permaban!', WORK),
    line('w7_gull_hit', 'S', 'Ow. Feathers. Rude bird.', WORK),
    line('w7_gull_letme', 'M', 'Let me, boss?', WORK),
    line('w7_gull_mine', 'S', 'No. This bird is mine.', WORK),
    // the dusk, the pan, the book, the stars, the porch
    line('b7_dusk', 'S', 'The lights, the music. Look at my camp.', STORY),
    line('p7_sign', 'S', 'CAMPEGGIO GARA. Every letter. And it glows!', { kind: 'story', ...N }),
    line('p7_stage', 'S', 'The stage, finished. Lights and flowers.', { kind: 'story', ...N }),
    line('p7_table', 'S', 'The festa table. Carbonara and a brave cake.', { kind: 'story', ...N }),
    line('p7_stash', 'S', 'The stash is empty. Everyone has their things.', { kind: 'story', ...N }),
    line('p7_fireworks', 'S', 'Fireworks over the cove. Charmie, safe.', { kind: 'story', ...N }),
    line('p7_lookout', 'S', 'And the lookout bench. Waiting for us.', { kind: 'story', ...N }),
    line('gb7_caption', 'S', 'Day 7. The festa. Everyone came back.', { kind: 'postcard', ...N }),
    line('gb7_flowers', 'S', 'Seven flowers for Stefy', { kind: 'postcard', day: 7 }),
    line('st7_guests', 'S', 'Every guest at the festa. A star.', REACT),
    line('st7_flower', 'S', 'A forget-me-not. Very subtle. A star.', REACT),
    line('st7_together', 'S', 'Lights and dinner at once. A star.', REACT),
    line('b7_porch', 'M', 'The lookout bench, boss? Up the cliff steps.', STORY),
    line('po7_1', 'M', 'The sign is lit. Every letter. Your camp.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_2', 'S', 'Here. The blue tulip from the bar. A flower for you.', { kind: 'porch', ...N, tags: ['us', 'joke:tulip'] }),
    line('po7_3', 'M', 'At least I get a flower, finally. A \'flower\'.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:tulip'] }),
    line('po7_4', 'M', 'Oh, and happy first season, boss. The camp is open.', { kind: 'porch', ...N, tags: ['us', 'joke:season'] }),
    line('po7_5', 'S', 'A whole camp? Just what I wanted!!', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:season'] }),
    line('po7_m', 'M', 'Godnat, Mus.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_6', 'S', 'You\'re still fired. See u next summer.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // H and R with nothing open
    line('h7_none', 'M', 'Nothing open, boss. Stand still: a nap, then the bird.', WORK),
    line('r7_none', 'S', 'Nothing open. A nap, then the seagull. Then festa.', WORK),
    // Hints: Mikkel names the place and the next open step
    line('h7_j36a', 'M', '...the cliff path, above the pitches? Rocks: me.', WORK),
    line('h7_j36ar', 'M', '...the rocks on the cliff path? E: I lift them.', WORK),
    line('h7_j36ab', 'M', '...the bramble on the path? Space: you cut it.', WORK),
    line('h7_j36', 'M', '...the stage, on the oleander path? Planks: me.', WORK),
    line('h7_j36p', 'M', '...the stage? E: I lay the last planks.', WORK),
    line('h7_j36f', 'M', '...flowers on the stage? Space, boss.', WORK),
    line('h7_j36l', 'M', '...the festa lights by reception? E on them, E on the stage.', WORK),
    line('h7_j37', 'M', '...the festa dinner, at the stove by the bar?', WORK),
    line('h7_j37c', 'M', '...the stove, by the bar? Space: you cook.', WORK),
    line('h7_j37t', 'M', '...the pot by the stove? E on it, E on the festa table.', WORK),
    line('h7_j38', 'M', '...the cake, below the bar by Emma\'s tent? E: we carry it.', WORK),
    line('h7_j38c', 'M', '...the cake? E: I take one end. Then the festa table.', WORK),
    line('h7_j39', 'M', '...the seagull on its nest, down on the beach? Space.', WORK),
    line('h7_j40', 'M', '...the fireworks at the cove? E: I light them.', WORK),
    line('h7_j40f', 'M', '...the fireworks box at the cove? E: I light them.', WORK),
    line('h7_j40_held', 'M', '...that pillow, to Charmie at Liiv\'s tent? Space on her.', WORK),
    line('h7_j40p', 'M', '...Charmie\'s pillow, at reception? Then to her, at Liiv\'s tent.', WORK),
    // R: what was the job again
    line('r7_j36a', 'S', 'The cliff path. His rocks, my bramble.', WORK),
    line('r7_j36ar', 'S', 'The rocks on the cliff path. Mikkel: E.', WORK),
    line('r7_j36ab', 'S', 'The bramble on the cliff path. Mine: Space.', WORK),
    line('r7_j36', 'S', 'The stage. His planks, my flowers, his lights.', WORK),
    line('r7_j36p', 'S', 'The last planks on the stage. Mikkel: E.', WORK),
    line('r7_j36f', 'S', 'Flowers on the stage. Mine: Space.', WORK),
    line('r7_j36l', 'S', 'The festa lights by reception, up on the stage. E, E.', WORK),
    line('r7_j37', 'S', 'The festa dinner. I cook, he carries.', WORK),
    line('r7_j37c', 'S', 'The stove by the bar. I cook: Space.', WORK),
    line('r7_j37t', 'S', 'The pot to the festa table. Mikkel: E, E.', WORK),
    line('r7_j38', 'S', 'The cake to the festa table. Together.', WORK),
    line('r7_j38c', 'S', 'The cake, below the bar by Emma\'s tent. E: together.', WORK),
    line('r7_j39', 'S', 'The seagull, on the beach. Rematch.', WORK),
    line('r7_j40', 'S', 'The fireworks, and Charmie needs her pillow.', WORK),
    line('r7_j40f', 'S', 'The fireworks at the cove. His: E.', WORK),
    line('r7_j40_held', 'S', 'This pillow goes to Charmie, at Liiv\'s tent. Space on her.', WORK),
    line('r7_j40p', 'S', 'Charmie\'s pillow, at reception. Then to her, at Liiv\'s tent.', WORK),
    // Space on Mikkel
    line('t7_j36a', 'M', 'Rocks are mine, bramble is yours. Then the lookout.', WORK),
    line('t7_j36', 'M', 'Planks, then your flowers, then my lights.', WORK),
    line('t7_j37', 'M', 'You cook. I carry. I don\'t touch the cream.', WORK),
    line('t7_j38', 'M', 'The cake needs four hands. E, boss.', WORK),
    line('t7_j39', 'M', 'You stamp, I block. Then it\'s banned.', WORK),
    line('t7_j40', 'M', 'I light, you comfort Charmie. The pillow.', WORK),
    // the day's things and places
    line('o7_festaLights_s', 'S', 'A coil of festa lights. His job.', OBJ('festaLights')),
    line('o7_festaLights_m', 'M', 'Lights for the stage. Up high: me.', OBJ('festaLights')),
    line('o7_festaTable_s', 'S', 'The festa table. A tablecloth with flowers.', OBJ('festaTable')),
    line('o7_festaTable_m', 'M', 'Table for everyone. Ricky sits at the end.', OBJ('festaTable')),
    line('o7_festaPot_s', 'S', 'My carbonara. For the whole camp.', OBJ('festaPot')),
    line('o7_festaPot_m', 'M', 'It smells like Turin. I think.', OBJ('festaPot')),
    line('o7_cake_s', 'S', 'A huge cake. Three floors. Wobbly.', OBJ('cake')),
    line('o7_cake_m', 'M', 'I didn\'t lick it. Much.', OBJ('cake')),
    line('o7_fireworks_s', 'S', 'Fireworks. Poor Charmie.', OBJ('fireworks')),
    line('o7_fireworks_m', 'M', 'Rockets. I read the instructions. Twice.', OBJ('fireworks')),
    line('o7_forgetmenot_s', 'S', 'A tiny blue flower. Forget-me-not.', OBJ('forgetmenot')),
    line('o7_forgetmenot_m', 'M', 'Small and blue. Don\'t forget it.', OBJ('forgetmenot')),
    line('o7_stash_s', 'S', 'The seagull\'s stash. Everything it took this week.', OBJ('stash')),
    line('o7_stash_m', 'M', 'It all goes home today. Banned bird, empty nest.', { ...OBJ('stash'), since: 'j39' }),
    ...MARKS.flatMap(([obj, s, m]) => [line(`o7_${obj}_s`, 'S', s, OBJ(obj)), line(`o7_${obj}_m`, 'M', m, OBJ(obj))]),
    // the festa recalls: one per guest
    ...GUEST_RECALLS.map(([who, text]) => line('fr7_' + who, who, text, RECALL)),
    // the hidden flower
    line('flower7_pick', 'S', 'A forget-me-not. As if I could.', { kind: 'sitspot', day: 7 }),
    // the camp's small moments
    line('amb7_music', 'M', 'Ju made a playlist. It\'s all your music, boss.', { kind: 'ambient', day: 7 }),
    line('amb7_ricky', 'ricky', 'A plate for me? I wait here, behind my rope. I know.', { kind: 'ambient', day: 7 }),
  ],
};
