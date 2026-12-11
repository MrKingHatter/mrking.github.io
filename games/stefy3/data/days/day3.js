/** day3.js - day 3 (Carbonara night, about 7 min): the bar opens, Ricky and his opinions, a pizza, the bridge over the stream, the wasps */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 3 };
const STORY = { kind: 'story', needed: true, day: 3 };
const JOB = { kind: 'job', needed: true, day: 3 };
const REACT = { kind: 'job', day: 3 };
const WORK = { kind: 'work', day: 3 };
const GUEST = { kind: 'guest', day: 3 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 3 });

export const DAY3 = {
  day: 3,
  minutes: 7,
  combo: 1,
  mostOpen: 3,
  flower: 'basil',
  nickname: 'fidus',
  signLetter: 'I',
  hiddenFlower: 'basil',
  flowerPick: 'flower3_pick',
  guests: ['ricky'],
  // day 1's people where day 1 left them; the morning starts at the bar
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  music: { morning: 'cook', noon: 'cook' },
  // teach only what is new today: the keys days 1 and 2 taught stay taught
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk', 'checkin', 'both'],

  jobs: [
    // the bar: his stools, then her menu board (him at the board writes "cream")
    { id: 'j12', area: 'bar', need: 'Stool', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'stools', place: 'bar', dur: 1.4 },
        { who: 'S', kind: 'use', place: 'menuboard', dur: 1.5, hint: 'h3_j12m', recall: 'r3_j12m' }],
      wrong: { M: 'creamMenu' }, builds: ['bar'], hint: 'h3_j12', hintHeld: 'h3_j12_held', recallHeld: 'r3_j12_held',
      recall: 'r3_j12', talk: ['t3_j12'] },
    // carbonara for Ricky: the guanciale to the stove (him), the cooking card (her), the plates to the bar (him)
    { id: 'j13', area: 'bar', guest: 'ricky', need: 'Guanciale', clue: 'pan', owner: 'S',
      steps: [{ who: 'M', kind: 'pair', thing: 'guanciale', place: 'stove', dur: 1 },
        { who: 'S', kind: 'use', place: 'stove', dur: 0.5, hint: 'h3_j13c' },
        { who: 'M', kind: 'pair', thing: 'plates', place: 'bar', dur: 1, hint: 'h3_j13p' }],
      wrong: { M: 'creamBar' }, builds: ['menu'], hint: 'h3_j13', hintHeld: 'h3_j13_held', recallHeld: 'r3_j13_held',
      recall: 'r3_j13', recallLast: 'r3_j13_last', talk: ['t3_j13'] },
    // pizza: his oven (her at the oven burns it)
    { id: 'j14', area: 'bar', need: 'Pizza', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'use', place: 'pizzaOven', dur: 2 }], wrong: { S: 'pizzaBurnt' }, builds: ['oven'],
      hint: 'h3_j14', recall: 'r3_j14', talk: ['t3_j14'] },
    // the bridge: his axe on the fallen pine (six planks), her rope from the cove, six planks on the bridge, the I under it
    { id: 'j15', area: 'upper', need: 'Plank', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'use', place: 'fallenPine', dur: 2 },
        { who: 'S', kind: 'pair', thing: 'rope', place: 'bridge', dur: 1, hint: 'h3_j15r', recall: 'r3_j15r' },
        { who: 'S', kind: 'use', place: 'bridge', dur: 1.5, needs: { plank: 6 }, hint: 'h3_j15b' },
        { who: 'S', kind: 'use', place: 'letterI', dur: 1, now: true, say: ['j15_pick'], hint: 'h3_j15a', recall: 'r3_j15a' }],
      wrong: { M: 'planksFloat' }, builds: ['bridge'], hint: 'h3_j15', hintHeld: 'h3_j15_held', recallHeld: 'r3_j15_held',
      recall: 'r3_j15', talk: ['t3_j15_1', 't3_j15_2'] },
    // wasps at the jam table: the fight (E blocks, Q stamps; core/day3.js)
    { id: 'j16', area: 'bar', need: 'Wasp', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'use', place: 'jam', dur: 0.5 }], wrong: { M: 'waspsBad' }, builds: [],
      hint: 'h3_j16', recall: 'r3_j16', talk: ['t3_j16'] },
  ],

  // Ricky's social step: her crochet is "too dark, use wool"; the `!ban` is the best answer
  social: { id: 'rickySocial', guest: 'ricky', after: 'j12', ask: 'so3_ask',
    choices: [{ icon: '♥', word: 'sweet', reply: 'so3_sweet', thanks: 'so3_thanks' },
      { icon: '!', word: '!ban', reply: 'so3_ban', thanks: 'so3_thanks_ban', best: true },
      { icon: '?', word: 'plain', reply: 'so3_plain', thanks: 'so3_thanks' }] },

  beats: [
    { id: 'morning', on: { start: true }, say: ['b3_open', 'b3_open_m'], open: ['j12'] },
    { id: 'ricky', on: { job: 'j12' }, spawn: ['ricky'], say: ['b3_ricky', 'b3_ricky_s'], exchange: true, open: ['j13'] },
    { id: 'pizza', on: { job: 'j13' }, say: ['b3_pizza'], open: ['j14'] },
    { id: 'nap', on: { jobs: ['j12', 'j13'] }, say: ['b3_nap_m'], nap: 'dream3' },
    { id: 'bridgeIn', on: { after: 'nap', napped: true }, time: 'noon', spawn: ['tom'], say: ['b3_tom', 'b3_tom_s'], exchange: true, open: ['j15'] },
    { id: 'wasps', on: { jobs: ['j14', 'j15'] }, say: ['b3_wasps'], open: ['j16'] },
    { id: 'dusk', on: { jobs: ['j12', 'j13', 'j14', 'j15', 'j16'] }, dusk: true },
  ],

  instead: {},
  // her line on picking up a thing: where it goes (blind d3-3: the rope in hand, nothing said where)
  pickLines: { rope: 'w3_rope_pick' },

  moments: {
    b3_open: { underWay: 'j12' },
    b3_open_m: { underWay: 'j12' },
    b3_pizza: { done: 'j13' },
    b3_tom: { underWay: 'j15' },
    b3_tom_s: { underWay: 'j15' },
    b3_wasps: { done: 'j16' },
    h3_j12: { held: 'stools' },
    h3_j13: { held: 'guanciale' },
    h3_j15: { held: 'rope' },
  },

  // The dusk pan: one stop per map addition; the sign's stop puts the I up (`build`)
  pan: [
    { add: 'signI', obj: 'sign', say: 'p3_sign', build: 'signI', spend: 'letter I', now: 'w3_sign_i' },
    { add: 'bar', obj: 'stools', say: 'p3_bar' },
    { add: 'menu', obj: 'menuboard', say: 'p3_menu' },
    { add: 'oven', obj: 'pizzaOven', say: 'p3_oven' },
    { add: 'bridge', obj: 'bridge', say: 'p3_bridge' },
  ],
  duskStart: 'b3_dusk',
  guestbook: 'gb3_caption',
  guestbookFlowers: 'gb3_flowers',
  duskLine: 'b3_porch',
  porch: ['po3_m', 'po3_s'],
  starLines: { guests: 'st3_guests', flower: 'st3_flower', together: 'st3_together' },

  ambient: [
    { id: 'amb3_radio', after: 'ricky' },
    { id: 'amb3_cyc', since: 'j13' },
    { id: 'amb3_emma', area: 'cove' },
    { id: 'amb3_tom', since: 'j15', reply: 'amb3_tom_s' },
    ...OVERHEARD_AMBIENT[3],
  ],

  lines: [
    // the nap's lead-in: the dream never cuts in unannounced (blind D9-full-02 took it for the day's end)
    line('b3_nap_m', 'M', 'Full bellies, quiet camp. Stand still, boss: siesta.', { ...STORY, needed: false, tags: ['sure'] }),
    line('b3_open', 'S', 'Day three. The bar opens tonight.', STORY),
    line('b3_open_m', 'M', 'Stools first, boss: to the bar counter. Then your menu board.', STORY),
    line('b3_ricky', 'ricky', 'A bar? Finally. I have opinions.', STORY),
    line('b3_ricky_s', 'S', 'Carbonara for the nice man. Mikkel, guanciale.', STORY),
    line('b3_pizza', 'S', 'Pizza next. The oven is yours, Mikkel.', STORY),
    line('b3_tom', 'tom', 'Hey! Your bridge is gone. The stream is wet.', STORY),
    line('b3_tom_s', 'S', 'Planks, rope, Mikkel. The pine wood waits.', STORY),
    line('b3_wasps', 'S', 'Wasps. On my jam. Not allowed.', STORY),
    // the other jobs' done lines
    line('j15_pick', 'S', 'An I! Into my bag. The sign wants it back.', JOB),
    line('j12_done', 'S', 'The bar is open. Beer for nobody yet.', REACT),
    line('j13_done', 'ricky', 'Hm. Not bad. Not bad at all.', REACT),
    line('j14_done', 'S', 'Pizza. Round. Golden. Mine.', REACT),
    line('j15_done', 'M', 'A bridge! I did the chopping.', REACT),
    line('j16_done', 'S', 'Jam saved. Wasps zero.', REACT),
    line('b3_dusk', 'S', 'Lights on. Day three, done.', STORY),
    line('p3_sign', 'S', 'And the I goes up. Nearly a whole sign.', { kind: 'story', ...N }),
    line('p3_bar', 'S', 'My bar. Stools and all.', { kind: 'story', ...N }),
    line('p3_menu', 'S', 'The menu. No cream. Ever.', { kind: 'story', ...N }),
    line('p3_oven', 'S', 'My pizza oven. Warm.', { kind: 'story', ...N }),
    line('p3_bridge', 'S', 'The bridge. Over the stream.', { kind: 'story', ...N }),
    line('gb3_caption', 'S', 'Day 3. Basil.', { kind: 'postcard', ...N }),
    line('gb3_flowers', 'S', 'Basil for Stefy', { kind: 'postcard', day: 3 }),
    line('st3_guests', 'S', 'Ricky ate everything. That\'s a star.', REACT),
    line('st3_flower', 'S', 'Basil. Hidden for me. A star.', REACT),
    line('st3_together', 'S', 'Both of us at once. A star. Don\'t brag.', REACT),
    line('b3_porch', 'M', 'Bar open, bridge built. Porch, boss?', STORY),
    line('po3_m', 'M', 'Godnat, fidus.', { kind: 'porch', ...N, tags: ['us', 'joke:fidus'] }),
    line('po3_s', 'S', 'Fidus? Like the cat food? Rude.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:fidus'] }),
    // Hints: Mikkel names the place (optional help)
    line('h3_j12', 'M', '...the stools, in front of the bar, boss?', WORK),
    line('h3_j12_held', 'M', '...these stools, to the bar?', WORK),
    line('h3_j13', 'M', '...the guanciale, by the stove?', WORK),
    line('h3_j13_held', 'M', '...that guanciale, to the stove?', WORK),
    line('h3_j12m', 'M', '...the menu board, standing by the bar?', WORK),
    line('h3_j13c', 'M', '...the stove, boss? Space opens the recipe card.', WORK),
    line('h3_j13p', 'M', '...the plate in front of the stove, to the bar?', WORK),
    line('h3_j14', 'M', 'The pizza oven, boss: by the bar. I will light it.', WORK),
    line('h3_j15', 'M', '...the fallen pine, by the upper pitches?', WORK),
    line('h3_j15r', 'M', '...a rope? In the cove below the bar, by the rowing boat.', WORK),
    line('h3_j15b', 'M', '...the bridge, boss? Six planks, then Space.', WORK),
    line('h3_j15_held', 'M', '...that rope, to the bridge?', WORK),
    line('h3_j15a', 'M', 'Something shiny by the fallen pine, boss.', WORK),
    line('h3_j16', 'M', '...the jam table, at the bar?', WORK),
    // R: what was the job again
    line('r3_j12', 'S', 'The bar opens. Stools to the bar counter, then my menu board.', WORK),
    line('r3_j12m', 'S', 'My menu board, right of the bar. It needs its words.', WORK),
    line('r3_j15r', 'S', 'A rope, in the cove south of the bar, by the rowing boat.', WORK),
    line('r3_j12_held', 'S', 'The stools go to the bar. His job.', WORK),
    line('r3_j13', 'S', 'Carbonara for Ricky. Guanciale, pan, plates.', WORK),
    line('r3_j13_last', 'S', 'The plates, then Ricky eats.', WORK),
    line('r3_j13_held', 'S', 'It goes to the stove. Then the pan.', WORK),
    line('r3_j14', 'S', 'Pizza. The oven. His job, not mine.', WORK),
    line('r3_j15', 'S', 'The bridge: planks, rope, then me.', WORK),
    line('r3_j15_held', 'S', 'The rope goes to the bridge.', WORK),
    line('r3_j15a', 'S', 'Something shiny by the fallen pine.', WORK),
    line('r3_j16', 'S', 'Wasps at the jam table, by the stove. Stamp them.', WORK),
    // Space on Mikkel
    line('t3_j12', 'M', 'Stools are heavy. Stools are mine. Menu board: yours.', WORK),
    line('t3_j13', 'M', 'Guanciale, plates, I carry. The pan is yours, boss.', WORK),
    line('t3_j14', 'M', 'An oven. And fire. I was made for this.', WORK),
    line('t3_j15_1', 'M', 'The fallen pine by the upper pitches. I chop. You rope.', WORK),
    line('t3_j15_2', 'M', 'Six planks. Rope from the cove. Then you build.', WORK),
    line('t3_j16', 'M', 'Wasps hate me. Stamp them, boss. I block.', WORK),
    // refusals and small answers
    line('w3_sign_i', 'S', 'Back up, I. Nearly a whole sign.', WORK),
    line('w3_planks', 'S', 'Six planks first. One more.', WORK),
    line('w3_plank', 'S', 'One more for the bridge.', WORK),
    line('w_carry_stools', 'M', 'Stools. Four legs each. I counted.', WORK),
    line('w_carry_guanciale', 'M', 'Guanciale! I did not taste it. Much.', WORK),
    line('w_carry_plates', 'M', 'Plates. Slow. Careful. Very careful.', WORK),
    line('w_carry_rope', 'S', 'Rope. Heavy. Strong. Like me.', WORK),
    line('w3_rope_pick', 'S', 'A rope! It goes to the bridge, at the stream west of the upper pitches.', WORK),
    line('w3_wasp_start', 'S', 'Wasps! Off my jam. Now.', WORK),
    line('w3_wasp_won', 'S', 'Out. All of you. !ban.', { kind: 'work', day: 3, tags: ['joke:ban'] }),
    line('w3_wasp_block', 'M', 'Blocked! The tray works.', WORK),
    line('w3_wasp_stamp', 'S', 'Squish. Sorry. Not sorry.', WORK),
    line('w3_wasp_hit', 'S', 'Ow. Rude wasp.', WORK),
    line('w3_wasp_letme', 'M', 'Let me, boss?', WORK),
    line('w3_wasp_mine', 'S', 'No. My jam. My stamp.', WORK),
    line('w3_card_wait', 'S', 'No guanciale yet. Mikkel?', WORK),
    line('w3_plated', 'S', 'Plated. No cream. Perfect.', { kind: 'work', day: 3, tags: ['joke:carbonara'] }),
    // Ricky's social step
    line('so3_ask', 'ricky', 'Your crochet? Too dark. Use wool.', { ...GUEST, area: 'bar' }),
    line('so3_sweet', 'S', 'Thank you! I will think about wool.', { ...GUEST, tags: ['sweet'] }),
    line('so3_ban', 'S', 'Opinion noted. !ban.', { ...GUEST, tags: ['mean', 'joke:ban'] }),
    line('so3_plain', 'S', 'It is dark on purpose. Goth penguins.', GUEST),
    line('so3_thanks', 'ricky', 'Fine. But you are wrong.', GUEST),
    line('so3_thanks_ban', 'ricky', 'Banned? I am behind the rope. Fair.', GUEST),
    // the guests: Space on them
    line('ricky_chat_wait', 'ricky', 'A bar without a menu. Tragic.', { ...GUEST, obj: 'ricky', until: 'j13' }),
    line('ricky_chat', 'ricky', 'Carbonara at night. I approve. Barely.', { ...GUEST, obj: 'ricky', since: 'j13' }),
    line('tom_chat', 'tom', 'The pine wood is nice. Mind the wasps.', { ...GUEST, obj: 'tom' }),
    line('emma_chat_d3', 'emma', 'Day three. Louder. Smells like pizza.', { ...GUEST, obj: 'emma' }),
    line('cyclist_chat_d3', 'cyclist', 'Mamma mia, la carbonara! Profumo!', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    // the day's new things (Space and E)
    line('o_stools_s', 'S', 'Four stools. Tall ones. Not for me.', OBJ('stools')),
    line('o_stools_m', 'M', 'Perfect height. For me, I mean.', OBJ('stools')),
    line('o_plates_s', 'S', 'Clean plates. Do not drop them.', OBJ('plates')),
    line('o_plates_m', 'M', 'Plates. Round. I can do round.', OBJ('plates')),
    line('o_rope_s', 'S', 'A rope. By the boat. Strong.', OBJ('rope')),
    line('o_rope_m', 'M', 'Rope. I know a knot. One.', OBJ('rope')),
    line('o_fallenPine_s', 'S', 'A fallen pine. Planks, if you chop.', { ...OBJ('fallenPine'), until: 'j15.0' }),
    line('o_fallenPine_s2', 'S', 'Chopped. Planks came out of it.', { ...OBJ('fallenPine'), since: 'j15.0' }),
    line('o_fallenPine_m', 'M', 'A tree on the ground. My favourite.', OBJ('fallenPine')),
    line('o_plank_s', 'S', 'A plank. Five more.', OBJ('plank')),
    line('o_plank_m', 'M', 'Plank. Yours to carry, boss.', OBJ('plank')),
    line('o_letterI_s', 'S', 'Something shiny. By the fallen pine.', OBJ('letterI')),
    line('o_letterI_m', 'M', 'A letter! Yours, boss.', OBJ('letterI')),
    line('o_jam_s', 'S', 'Jam. With wasps. Of course.', OBJ('jam')),
    line('o_jam_m', 'M', 'Wasps. I am going to stand back.', OBJ('jam')),
    line('o_basil_s', 'S', 'Basil. Hiding by the stove.', OBJ('basil')),
    line('o_basil_m', 'M', 'Smells like pizza. Hungry now.', OBJ('basil')),
    // the hidden flower
    line('flower3_pick', 'S', 'Basil. Hiding in my kitchen. Mine.', { kind: 'sitspot', day: 3 }),
    // the camp's small moments
    line('amb3_radio', 'M', 'The radio only plays one song. Seven times.', { kind: 'ambient', day: 3 }),
    line('amb3_cyc', 'cyclist', 'Carbonara! Senza panna? Bravo!', { kind: 'ambient', day: 3, tags: ['lang:it'] }),
    line('amb3_emma', 'emma', 'Mmh. A bar. More people. More noise.', { kind: 'ambient', day: 3 }),
    line('amb3_tom', 'tom', 'Nice bridge. I only asked for a plank.', { kind: 'ambient', day: 3 }),
    line('amb3_tom_s', 'S', 'You asked for a miracle. Be nice.', { kind: 'ambient', day: 3 }),
  ],
};
