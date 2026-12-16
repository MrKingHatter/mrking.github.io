/** day3.js - day 3 (Pay day, outline-d3.md): the bar opens (stools, menu board), Ricky, her carbonara from her note, two plates, the wasp; the rent (her basil); the Dutch couple and Ricky's pitch optional */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';
import { RECIPES } from '../recipes.js';

const N = { needed: true, day: 3 };
const STORY = { kind: 'story', needed: true, day: 3 };
const JOB = { kind: 'job', needed: true, day: 3 };
const REACT = { kind: 'job', day: 3 };
const WORK = { kind: 'work', day: 3 };
const GUEST = { kind: 'guest', day: 3 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 3 });


export const DAY3 = {
  day: 3,
  title: 'Day 3. Pay day',
  // the rent (core/rent.js): a sprig from her basil pot at the bar (there since day 1)
  rent: { flower: 'basil', name: 'basil flower', spot: 'basil', spotName: 'her basil pot at the bar', ask: 'rent3_ask',
    give: ['rent3_give1', 'rent3_give2'], jar: 'rent3_jar' },
  // her handwritten carbonara (core/recipe.js): the two portions are the plates' (core/day3.js)
  recipe: RECIPES.carbonara,
  minutes: 7,
  mostOpen: 2,
  flower: 'basil',
  nickname: 'fidus',
  guests: ['ricky', 'dutchWoman'],
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  music: { morning: 'cook', noon: 'cook' },
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'n', 'h', 'talk', 'checkin'],

  // the optional check-ins: Ricky by the bar path, the Dutch couple's camper in the sun (data/guests.js hearts)
  pitches: [
    { id: 'pitch6', n: 6, pic: 'flower', word: 'bar path', say: 'ci3_p6' },
    { id: 'pitch3', n: 3, pic: 'sun', word: 'sun', say: 'ci3_p3' },
    { id: 'pitch4', n: 4, pic: 'pine', word: 'shade', say: 'ci3_p4' },
    { id: 'pitch5', n: 5, pic: 'wave', word: 'sea', say: 'ci3_p5' },
  ],
  checkins: {
    ricky: { job: 'j7d', wish: 'flower', ask: 'ci_ricky', best: 'ci_ricky_best', ok: 'ci_ricky_ok', tent: 0, lang: 'English' },
    dutchWoman: { job: 'j7e', wish: 'sun', ask: 'ci_dutch', best: 'ci_dutch_best', ok: 'ci_dutch_ok', tent: -1, with: 'dutchMan', lang: 'Dutch' },
  },

  jobs: [
    // open the bar: his stools from the stack to the counter, then her menu board ("CARBONARA. NO CREAM.")
    { id: 'j12', area: 'bar', need: 'Stool', clue: 'weight', owner: 'M', ask: 'b3_bar',
      steps: [{ who: 'M', kind: 'pair', thing: 'stools', place: 'bar', dur: 1.4, note: 'The stools: stacked by the bar. E on them, then E on the bar counter.' },
        { who: 'S', kind: 'use', place: 'menuboard', dur: 1.5, hint: 'h3_j12m', recall: 'r3_j12m', note: 'The menu board: by the bar. Space on it: write the menu.' }],
      wrong: { M: true }, builds: ['bar', 'menu'], hint: 'h3_j12', hintHeld: 'h3_j12_held', recallHeld: 'r3_j12_held', done: 'j12_done',
      recall: 'r3_j12', talk: ['t3_j12'] },
    // carbonara: his crate to the stove, her recipe one step at a time (core/recipe.js), then a plate each for Ricky and Mikkel
    { id: 'j13', area: 'bar', guest: 'ricky', need: 'Pan', clue: 'pan', owner: 'S', ask: 'b3_cook',
      steps: [{ who: 'M', kind: 'pair', thing: 'crate', place: 'stove', dur: 1, note: 'The pantry crate: in the bar window. E on it, then E on the stove.' },
        { who: 'S', kind: 'use', place: 'stove', hint: 'h3_j13s', note: 'The stove: her note by it. Space on the stove, one step at a time.' },
        { who: 'S', kind: 'use', place: 'plates', hint: 'h3_j13p', note: 'The plates: in the bar window. Space on them, Space on the stove, then Space on Ricky.' },
        { who: 'S', kind: 'use', place: 'plates', hint: 'h3_j13p2', note: 'The second plate: from the stack. Space on the plates, Space on the stove, then Space on Mikkel.' }],
      wrong: {}, builds: [], hint: 'h3_j13', recall: 'r3_j13', talk: ['t3_j13'] },
    // the wasp: it lands on the terrace floor; Space beside it and it reels off dizzy (core/wasp.js)
    { id: 'j16', area: 'bar', guest: 'ricky', need: 'Wasp', clue: 'hand', owner: 'S', ask: 'b3_wasp',
      steps: [{ who: 'S', kind: 'use', place: 'wasp', note: 'The wasp: landed on the terrace floor by the bar. Space beside it.' }],
      wrong: {}, builds: [], hint: 'h3_j16', recall: 'r3_j16', talk: ['t3_j16'] },
    // Ricky's pitch (from his arrival; checked in, he still eats at his stool first: core/day3.js), the Dutch couple's in the afternoon
    { id: 'j7d', area: 'bar', guest: 'ricky', need: 'Talk', clue: 'talk', owner: 'S', ask: 'ci_ricky',
      steps: [{ who: 'S', kind: 'checkin', place: 'ricky', dur: 2, note: 'Ricky: at the bar. Space on him, then pick his pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h3_j7d', recall: 'r3_j7d' },
    { id: 'j7e', area: 'reception', guest: 'dutchWoman', need: 'Talk', clue: 'talk', owner: 'S', optional: true, ask: 'b3_dutch',
      steps: [{ who: 'S', kind: 'checkin', place: 'dutchWoman', dur: 2, note: 'The Dutch couple: at reception. Space on the Dutch woman, then pick their pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h3_j7e', recall: 'r3_j7e' },
  ],

  beats: [
    { id: 'morning', on: { start: true }, say: ['b3_pay', 'b3_bar'], exchange: true, open: ['j12'] },
    // the bar is open: Ricky walks in through the gate, hungry, with opinions, and takes a stool
    { id: 'ricky', on: { job: 'j12' }, spawn: ['ricky'], say: ['b3_ricky', 'b3_cream', 'b3_cook'], exchange: true, open: ['j13', 'j7d'] },
    // (the wasp: core/day3.js opens j16 as the second plate lands)
    // the afternoon: the Dutch couple in their camper (optional check-in)
    { id: 'dutch', on: { after: 'ricky', wait: 40 }, time: 'noon', spawn: ['dutchWoman', 'dutchMan'], say: ['b3_dutch', 'b3_dutch_man', 'b3_dutch_m'], exchange: true, open: ['j7e'] },
    // after dinner Ricky, still with no pitch, asks for one near the kitchen (his check-in is open from his arrival: playtest 4, 3.8)
    { id: 'rickyPitch', on: { job: 'j16' }, say: ['b3_ricky_pitch'] },
    { id: 'dusk', on: { jobs: ['j12', 'j13', 'j16'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b3_pay: { underWay: 'j12' },
    b3_bar: { underWay: 'j12' },
    b3_cook: { underWay: 'j13' },
    b3_dutch: { underWay: 'j7e' },
    b3_dutch_man: { underWay: 'j7e' },
    b3_dutch_m: { underWay: 'j7e' },
    b3_ricky_pitch: { underWay: 'j7d' },
    h3_j12: { held: 'stools' },
    // "Landed: Space on it." closes with the wasp (core/wasp.js closes it when it lifts too)
    w3_landed: { done: 'j16' },
  },

  // The dusk pan: the bar with its stools and the menu
  pan: [
    { add: 'bar', obj: 'stools', say: 'p3_bar' },
    { add: 'menu', obj: 'menuboard', say: 'p3_menu' },
  ],
  duskStart: 'b3_dusk',
  guestbook: 'gb3_caption',
  guestbookFlowers: 'gb3_flowers',
  duskLine: 'b3_porch',
  porch: ['po3_m', 'po3_s'],

  ambient: [
    // playtest 4 (voice pass): a quiet camp, at most three moments a day, each earned by a deed of hers
    ...OVERHEARD_AMBIENT[3],
    { id: 'amb3_cyc', since: 'j13' },
    { id: 'amb3_m', when: (g) => g.rent?.paid },
  ],

  lines: [
    // the rent: a sprig of her own basil
    line('rent3_ask', 'M', 'Boss. Rent. You\'ll hate where I got it.', STORY),
    line('rent3_give1', 'S', 'You pay me with MY basil?', STORY),
    line('rent3_give2', 'S', '...Accepted. It never goes near a carbonara.', { ...STORY, tags: ['joke:carbonara'] }),
    line('rent3_jar', 'S', 'Three. This one smells good.', STORY),
    line('b3_pay', 'M', 'Pay day, boss. I work for carbonara, remember?', STORY),
    line('b3_bar', 'S', 'Bar first. Then you eat.', STORY),
    line('b3_ricky', 'ricky', 'A bar? Finally. Carbonara? With cream?', STORY),
    line('b3_cream', 'S', 'Say cream again.', { ...STORY, tags: ['joke:carbonara'] }),
    line('b3_cook', 'S', 'Mikkel, the crate. And nobody reads my note but me.', STORY),
    line('b3_wasp', 'S', 'A wasp. On Ricky\'s dinner. No.', STORY),
    line('b3_dutch', 'dutchWoman', 'Zon! Veel zon! Een plek?', { ...STORY, tags: ['lang:nl'] }),
    line('b3_dutch_man', 'dutchMan', 'Hallo. She wants sun. I want coffee.', STORY),
    line('b3_dutch_m', 'M', 'Dutch! I got "zon". Practically Danish.', STORY),
    line('b3_ricky_pitch', 'ricky', 'Fed. Now a bed. Near the kitchen, please.', { ...STORY, needed: false }),
    // the jobs' moments
    line('j12_done', 'S', 'CARBONARA. NO CREAM. Now it\'s a real bar.', { ...REACT, tags: ['joke:carbonara'] }),
    line('w3_crate', 'M', 'Crate at the stove. Chef, it\'s yours.', WORK),
    line('w3_plate', 'S', 'A plate. Now the pan.', WORK),
    line('w3_served_ricky', 'ricky', 'Hm. It smells right. I will judge.', WORK),
    line('w3_served_mikkel', 'M', 'My salary. Cooked by my favourite boss.', WORK),
    line('w3_plate_first', 'S', 'A plate first. From the stack.', WORK),
    line('w3_plate_full', 'S', 'Full plate. To Ricky first, then Mikkel.', WORK),
    line('w3_plate_full_m', 'S', 'Full plate. This one is Mikkel\'s.', WORK),
    line('w3_landed', 'S', 'Landed: Space on it.', JOB),
    line('j16_done', 'ricky', 'The wasp is gone. Now I judge.', REACT),
    line('j16_ban', 'S', '!ban', { ...REACT, tags: ['joke:ban'] }),
    line('w3_eat_ricky', 'ricky', '...No cream. Correct.', { ...REACT, tags: ['joke:carbonara'] }),
    line('w3_eat_mikkel', 'M', 'Best pay ever. I\'d work here for free. Don\'t tell my boss.', REACT),
    line('b3_dusk', 'S', 'Lights on. Paid, fed, nobody said cream twice.', STORY),
    line('p3_bar', 'S', 'My bar. Stools and all.', { kind: 'story', ...N }),
    line('p3_menu', 'S', 'The menu. No cream. Ever.', { kind: 'story', ...N }),
    line('gb3_caption', 'S', 'Day 3. The bar opens. No cream.', { kind: 'postcard', ...N }),
    line('gb3_flowers', 'S', 'Basil for Stefy', { kind: 'postcard', day: 3 }),
    line('b3_porch', 'M', 'Paid in carbonara. Porch, boss?', STORY),
    line('po3_m', 'M', 'Godnat, fidus.', { kind: 'porch', ...N, tags: ['us', 'joke:fidus'] }),
    line('po3_s', 'S', 'Fidus? Like the cat food? Rude.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:fidus'] }),
    // the check-ins
    line('ci_ricky', 'ricky', 'By the bar path. I smell the kitchen from there.', { ...GUEST, needed: true }),
    line('ci_dutch', 'dutchWoman', 'Zon, alstublieft! Voor de camper.', { ...GUEST, needed: true, tags: ['lang:nl'] }),
    line('ci3_p6', 'S', 'Pitch 6. By the bar path.', REACT),
    line('ci3_p3', 'S', 'Pitch 3. The camper pitch. Sun all day.', REACT),
    line('ci3_p4', 'S', 'Pitch 4. Under the trees.', REACT),
    line('ci3_p5', 'S', 'Pitch 5. You hear the sea.', REACT),
    line('ci_ricky_best', 'ricky', 'Kitchen smell. Perfect. I mean, fine.', JOB),
    line('ci_ricky_ok', 'ricky', 'Far from the food. Tragic. Thanks.', JOB),
    line('ci_dutch_best', 'dutchWoman', 'Zon! Dank je wel!', { ...JOB, tags: ['lang:nl'] }),
    line('ci_dutch_ok', 'dutchWoman', 'Geen zon? ...Prima. Dank je.', { ...JOB, tags: ['lang:nl'] }),
    // Hints: Mikkel names the problem first (optional help)
    line('h3_j12', 'M', '...the stools, stacked by the bar, boss?', WORK),
    line('h3_j12_held', 'M', '...these stools, to the bar?', WORK),
    line('h3_j12m', 'M', '...the menu board, standing by the bar?', WORK),
    line('h3_j13', 'M', '...the pantry crate, in the bar window?', WORK),
    line('h3_j13s', 'M', '...your note, by the stove? One step at a time.', WORK),
    line('h3_j13p', 'M', '...the plates, in the bar window? Ricky first.', WORK),
    line('h3_j13p2', 'M', '...one more plate, from the stack? I am hungry too.', WORK),
    line('h3_j16', 'M', '...that wasp. It sits still when it lands, boss.', WORK),
    line('h3_j7d', 'M', '...Ricky, at the bar? He wants a pitch.', WORK),
    line('h3_j7e', 'M', '...the Dutch couple, at reception?', WORK),
    // R: what was the job again
    line('r3_j12', 'S', 'The bar opens. Stools to the bar counter, then my menu board.', WORK),
    line('r3_j12m', 'S', 'My menu board, right of the bar. It needs its words.', WORK),
    line('r3_j12_held', 'S', 'The stools go to the bar. His job.', WORK),
    line('r3_j13', 'S', 'Carbonara. Crate to the stove, my note, two plates.', WORK),
    line('r3_j16', 'S', 'The wasp. When it lands, I stomp beside it.', WORK),
    line('r3_j7d', 'S', 'Ricky wants a pitch by the bar path.', WORK),
    line('r3_j7e', 'S', 'The Dutch couple want sun for the camper.', WORK),
    // Space on Mikkel
    line('t3_j12', 'M', 'Stools are heavy. Stools are mine. Words are yours.', WORK),
    line('t3_j13', 'M', 'I carry the crate. The pan is yours. I only eat.', WORK),
    line('t3_j16', 'M', 'Wasps hate me. It\'s mutual. Stomp it, boss.', WORK),
    line('w_carry_stools', 'M', 'Stools. Four legs each. I counted.', WORK),
    line('w_carry_crate', 'M', 'Guanciale, pecorino, eggs. I did not taste. Much.', WORK),
    // the guests: Space on them
    line('ricky_chat_wait', 'ricky', 'A bar without a menu. Tragic.', { ...GUEST, obj: 'ricky', until: 'j13' }),
    line('ricky_chat', 'ricky', 'Real carbonara. I approve. Barely.', { ...GUEST, obj: 'ricky', since: 'j13' }),
    line('dutchWoman_chat', 'dutchWoman', 'Mooi! And the sun is free. In Holland we pay for sun.', { ...GUEST, obj: 'dutchWoman', tags: ['lang:nl'] }),
    line('dutchMan_chat', 'dutchMan', 'Koffie? No? More for me.', { ...GUEST, obj: 'dutchMan', tags: ['lang:nl'] }),
    line('emma_chat_d3', 'emma', 'The bar smells like guanciale. I live here now.', { ...GUEST, obj: 'emma' }),
    line('cyclist_chat_d3', 'cyclist', 'Mamma mia, la carbonara! Profumo!', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    // the day's things (Space and E)
    line('o_stools_s', 'S', 'Two stools. Tall ones. Not for me.', OBJ('stools')),
    line('o_stools_m', 'M', 'Perfect height. For me, I mean.', OBJ('stools')),
    line('o_crate_s', 'S', 'My pantry crate. Everything for carbonara.', OBJ('crate')),
    line('o_crate_m', 'M', 'Heavy. Smells like payday.', OBJ('crate')),
    line('o_plates_s', 'S', 'Clean plates. Do not drop them.', OBJ('plates')),
    line('o_plates_m', 'M', 'Plates. Round. I can do round.', OBJ('plates')),
    line('o_basil_s', 'S', 'My basil. It flowered. Look at it.', OBJ('basil')),
    line('o_basil_m', 'M', 'Smells like your kitchen. Hungry now.', OBJ('basil')),
    line('amb3_cyc', 'cyclist', 'Carbonara! Senza panna? Bravo!', { kind: 'ambient', day: 3, tags: ['lang:it'] }),
  line('amb3_m', 'M', '(Paid in carbonara and paying rent in basil. Who\'s winning here.)', { kind: 'ambient', day: 3 }),
    line('amb3_emma', 'emma', 'A bar by my beach. Fine. If there\'s food.', { kind: 'ambient', day: 3 }),
  ],
};
