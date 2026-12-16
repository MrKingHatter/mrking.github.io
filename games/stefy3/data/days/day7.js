/** day7.js - day 7 (Festa, about 10 min with the ending): the stage and its lights, her risotto, the invites; the festa once all three are done; the last rent, the recital of the seven and her tulip */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 7 };
const STORY = { kind: 'story', needed: true, day: 7 };
const REACT = { kind: 'job', day: 7 };
const WORK = { kind: 'work', day: 7 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 7 });
// a festa recall: one thing from each guest's week, said once at the festa (core/day7.js)
const RECALL = { kind: 'recall', day: 7 };
const INVITE = { kind: 'reply', day: 7 };

// Each guest's recall at the festa (outline-d7-ending.md): only what the week's main story did, or what their own flag says.
// [guest, recall, variant id -> text]: core/day7.js `recallOf` picks the variant by where she placed them.
export const GUEST_RECALLS = [
  ['emma', 'My tent by the sea. Best pitch.'],
  ['cyclist', 'One night, I said. A whole week. Your fault.'],
  ['joel', 'Pingu is home. The seagull can look, not touch.'],
  ['ollie', 'Pingu still smells of seagull. Worth it.'],
  ['fisherman', 'The rock is gone, the fish are here.', { rocks: 'Best spot, by the sea.' }],
  ['andri', 'Good camp. Muy bien, jefa.', { fits: 'Good camp. Good wifi.', bench: 'The bench is comfy.' }],
  ['ricky', 'No cream. I read the board. Every day.'],
  ['dutchWoman', 'Zon! Every day zon.'],
  ['dutchMan', 'The camper never moved. Perfect.'],
  ['liiv', 'The storm night. Our tent held.'],
  ['brambuska', 'The pier night was free. Best price.'],
  ['charmie', '*A happy little spin. Then another. Then risotto.*'],
  ['frenchGuest', 'The pier at night. Magnifique.'],
  ['ju', 'The glowing sea again next summer? Same pier.'],
  ['tom', '*purrs in his basket, Duckie-free*'],
];

// Her invite and each party's yes (core/day7.js: Space on a guest, or on one who came with them, asks the whole party)
export const INVITE_YES = [
  ['emma', 'A festa? I\'m there. Front row.'],
  ['cyclist', 'Then I stay one more night. Again.'],
  ['joel', 'Festa! Pingu comes too. Ollie, shoes.'],
  ['fisherman', 'I bring fish. Fresh this morning.'],
  ['andri', 'Festa? Claro. I bring the Spanish. You bring the food.'],
  ['ricky', 'I come. I\'ll tell you how to stir. Kidding.'],
  ['dutchWoman', 'Festa! Dank je wel. We come, both.'],
  ['liiv', 'We come! Charmie too. She loves people. And risotto.'],
  ['frenchGuest', 'Une fête? Oui, bien sûr!'],
  ['ju', 'Festa? I bring the playlist.'],
  ['tom', '*one eye opens. A yes, probably.*'],
];

// The week's marks: her look and his at the things the week left (only things the new week has)
const MARKS = [
  ['sign', 'CAMPEGGIO GARA. Every letter. My sign.', 'Day one it said C_MPEGGIO. Look now.'],
  ['jar', 'My rent jar. The week, in flowers.', 'A flower a day. I\'m a good tenant.'],
  ['fmnPot', 'His little pot. It\'s blue now!', 'Seven days. It listened. Don\'t touch.'],
  ['pier', 'The pier. His hammer, my lanterns.', 'It only wobbles a little. Character.'],
  ['lanterns', 'The lanterns from the pier night. Lit tonight.', 'Three lanterns. I lit every one.'],
  ['tomBasket', 'Tom\'s basket. Tom, and no Duckie in it.', 'I built his bed. He still hisses. Progress.'],
  ['stage', 'Our stage. From the storm\'s wood.', 'Every plank, mine. Every bulb, mine.'],
];

export const DAY7 = {
  day: 7,
  title: 'Day 7: Festa',
  // the last rent (core/rent.js): his pot on the porch has bloomed; he waits by it after the festa
  rent: { flower: 'forgetmenot', name: 'forget-me-not', spot: 'fmnPot', spotName: 'his little pot by the porch', ask: 'rent7_ask',
    give: ['rent7_give1'], jar: 'rent7_jar', builds: ['fmnPicked'] },
  minutes: 10,
  mostOpen: 3,
  // the guest book's last page: the week's seven pressed flowers together (gfx/art/ui/guestbook.js `seven`)
  flower: 'seven',
  // the seventh godnat: his last nickname for her, kept on its card like nights 1-6 (Mikkel, 9 Dec)
  nickname: 'Mus',
  signLetter: '-',
  noneHint: 'h7_none',
  noneRecall: 'r7_none',
  guests: [],
  startTime: 'noon',
  // the festa's own tune all day and into the evening
  music: { noon: 'festa', dusk: 'festa' },
  // the week's last day: its end card leads to the credits (scenes/credits.js), then the title
  ending: true,
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'n', 'h', 'talk', 'checkin', 'both'],

  // The three asks, any order (`festaAsk`): the festa starts only once all three are done (core/day7.js, beat `festa`)
  jobs: [
    // the stage from day 5's woodpile, then his festa lights strung on it (unlit until the festa)
    // any order: the festa lights wait in reception from the morning and may go up first (playtest 5, 7.7; class 10)
    { id: 'j36', area: 'oleander', need: 'lights', clue: 'up', owner: 'M', festaAsk: true, ask: 'r7_j36', anyOrder: true,
      steps: [
        { who: 'M', kind: 'pair', thing: 'plankA', place: 'stage', dur: 1.5,
          note: 'The planks: on the woodpile, below the shed. E on them, then E on the festa stage.' },
        { who: 'M', kind: 'pair', thing: 'plankB', place: 'stage', dur: 1.5,
          note: 'The last planks: on the woodpile, below the shed. E on them, then E on the festa stage.' },
        { who: 'M', kind: 'pair', thing: 'festaLights', place: 'stage', dur: 2,
          note: 'The festa lights: in reception, by the string-lights pole. E on them, then E on the festa stage.' }],
      wrong: { S: true }, builds: ['stageFull'], done: 'j36_done', hint: 'h7_j36', recall: 'r7_j36', talk: ['t7_j36'] },
    // the risotto: the new crate from the van to the pantry, her recipe at the stove (core/recipe.js), his pot to the table
    { id: 'j37', area: 'bar', need: 'pot', clue: 'hand', owner: 'S', festaAsk: true, ask: 'r7_j37',
      steps: [
        { who: 'M', kind: 'pair', thing: 'newCrate', place: 'pantry', dur: 1,
          note: 'The new crate: at the van by the gate. E on it, then E on the pantry by the bar.' },
        { who: 'S', kind: 'use', place: 'stove', note: 'The stove by the bar: Space on it, one step at a time. The note by it says which.' },
        { who: 'M', kind: 'pair', thing: 'festaPot', place: 'festaTable', dur: 1, hint: 'h7_j37p',
          note: 'The risotto pot: on the stove. E on it, then E on the festa table.' }],
      wrong: { pairs: [] }, builds: ['festaDinner'], done: 'j37_done', hint: 'h7_j37', recall: 'r7_j37', talk: ['t7_j37'] },
    // the invites: every guest present this week, placed or on the reception bench (core/day7.js keeps the step's note)
    { id: 'j38', area: 'reception', need: 'Talk', clue: 'talk', owner: 'S', festaAsk: true, invite: true, ask: 'r7_j38',
      steps: [{ who: 'S', kind: 'invite', note: 'The guests: Space on each one. Festa tonight!' }],
      wrong: {}, builds: [], done: 'j38_done', hint: 'h7_j38', recall: 'r7_j38', talk: ['t7_j38'] },
  ],

  beats: [
    // the van at the gate is there from the morning (core/day7.js); her three asks, his share
    { id: 'morning', on: { start: true }, say: ['b7_open', 'b7_open_m', 'b7_van'], exchange: ['b7_open', 'b7_open_m'], open: ['j36', 'j37', 'j38'] },
    // all three done, in any order: the festa. He switches the lights on, the guests walk to the table (core/day7.js)
    { id: 'festa', on: { jobs: ['j36', 'j37', 'j38'] }, time: 'dusk', say: ['b7_festa', 'b7_festa_m'], exchange: true },
    // after the festa: his last rent, the forget-me-not by the porch (core/rent.js holds the dusk until it is in the jar)
    { id: 'dusk', on: { after: 'festa', read: true, wait: 6 }, dusk: true },
  ],

  instead: {},

  moments: {
    b7_van: { held: 'newCrate', done: 'j37' },
  },

  // The dusk pan: the lit sign and stage, the table, the full jar
  pan: [
    { add: 'festaOn', obj: 'stage', say: 'p7_stage' },
    { add: 'festaDinner', obj: 'festaTable', say: 'p7_table' },
    { add: 'jar', obj: 'jar', say: 'p7_jar' },
  ],
  duskStart: 'b7_dusk',
  guestbook: 'gb7_caption',
  guestbookFlowers: 'gb7_flowers',
  duskLine: 'b7_porch',
  // the week ends on the bench by the festa, not the porch (playtest 5, 7.9; core/daytime.js sits them on porchObj)
  porchObj: 'bench',
  porchHint: 'h7_bench',
  // her festa visitors: a tent on every pitch the week left empty (core/pitches.js; playtest 5, 7.3)
  visitorTents: true,
  // the ending on the bench: she names the seven in the jar (core/day7.js lifts each as it is named), her tulip, godnat
  porch: ['po7_jar', 'po7_1', 'po7_2', 'po7_3', 'po7_4', 'po7_5', 'po7_6', 'po7_7', 'po7_tulip', 'po7_m', 'po7_end'],

  ambient: [
    // playtest 4 (voice pass): a quiet camp; Ju's playlist once she said she brings it (her invite)
    { id: 'amb7_music', when: (g) => !!g.features.find(f => f.id === 'invites')?.asked.has('ju') },
    ...OVERHEARD_AMBIENT[7],
  ],

  recalls: GUEST_RECALLS.map(([who]) => who),

  lines: [
    line('b7_open', 'S', 'Festa tonight. Everyone. My camp.', STORY),
    line('b7_open_m', 'M', 'Stage and lights: mine. Risotto: yours. Don\'t let me near it.', STORY),
    line('b7_van', 'S', 'And the van is here. New crate, Mikkel.', STORY),
    line('b7_festa', 'S', 'Festa! Lights, Mikkel.', STORY),
    line('b7_festa_m', 'M', 'Lights on. Everyone to the table.', STORY),
    // the last rent
    line('rent7_ask', 'M', 'Rent. The last one. Forget-me-not.', STORY),
    line('rent7_give1', 'S', 'Forget-me-not? As if I could.', STORY),
    line('rent7_jar', 'S', 'Seven. The jar is full.', STORY),
    // the jobs' lines
    line('j36_p', 'M', 'Half a stage. Half a back.', REACT),
    line('j36_p2', 'M', 'Deck done. Now the lights. The fun part.', REACT),
    line('j36_done', 'S', 'A stage. With lights. Off until tonight.', REACT),
    line('j37_crate', 'M', 'Crate in the pantry. Rice, stock, all of it.', REACT),
    line('j37_pot', 'M', 'The pot is mine to carry. You\'d taste it on the way.', REACT),
    line('j37_done', 'S', 'Risotto on the table. Nobody touches it yet.', REACT),
    line('j38_done', 'S', 'Everyone is coming. Everyone!', REACT),
    line('inv7_ask', 'S', 'Festa tonight! At the stage.', INVITE),
    line('inv7_bench', 'S', 'And you too, from the bench. Festa tonight!', INVITE),
    ...INVITE_YES.map(([who, text]) => line('inv7_' + who, who, text, INVITE)),
    // not now, not his, not hers
    line('w7_crate_first', 'S', 'No rice, no risotto. The crate, Mikkel!', WORK),
    line('w7_stove_m', 'M', 'Me at the stove? Don\'t let me near it. Your words.', WORK),
    // the dusk, the pan, the book, the porch
    line('b7_dusk', 'S', 'Look at my camp. Lights, music, everyone.', STORY),
    line('p7_stage', 'S', 'The stage, lit. From the storm\'s wood.', { kind: 'story', ...N }),
    line('p7_table', 'S', 'The table. My risotto, everyone round it.', { kind: 'story', ...N }),
    line('p7_jar', 'S', 'And my jar. Seven flowers.', { kind: 'story', ...N }),
    line('gb7_caption', 'S', 'Day 7. The festa. Everyone came.', { kind: 'postcard', ...N }),
    line('gb7_flowers', 'S', 'Seven flowers for Stefy', { kind: 'postcard', day: 7 }),
    line('b7_porch', 'M', 'The bench by the festa, boss. One last time.', STORY),
    line('h7_bench', 'M', '...the bench by the festa, boss?', WORK),
    // the recital: she takes the jar and names each (outline-d7-ending.md); "firstt" is deliberate, her running gag
    line('po7_jar', 'S', 'Seven. Let me count my rent.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_1', 'S', 'Oleander. Emma\'s fault.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_2', 'S', 'Hibiscus. I was the firstt.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_3', 'S', 'Basil. MY basil.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_4', 'S', 'The rose. The storm lost.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_5', 'S', 'Cyclamen. I scream strategically.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_6', 'S', 'Moonflower. Tom says sorry.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_7', 'S', 'Forget-me-not. Three bouquets now, Mikkel.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_tulip', 'S', 'Here. At least u get a flower finally... \'flower\'.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:tulip'] }),
    line('po7_m', 'M', 'Godnat, Mus.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po7_end', 'S', 'You\'re still fired. See u next summer.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // H and R with nothing open
    line('h7_none', 'M', 'Nothing open, boss. Just the festa.', WORK),
    line('r7_none', 'S', 'All done. Now: festa.', WORK),
    // H: the job's place (the problem first is data/gists.js)
    line('h7_j36', 'M', '...planks on the woodpile, below the shed? The stage, then my lights.', WORK),
    line('h7_j37', 'M', '...the van at the gate? The crate, then your stove.', WORK),
    line('h7_j37p', 'M', '...the risotto pot, on the stove? To the festa table.', WORK),
    line('h7_j38', 'M', '...everyone in the notebook? Space on each one.', WORK),
    // R: the ask in her words (the notebook adds the step)
    line('r7_j36', 'S', 'The stage and the lights. His.', WORK),
    line('r7_j37', 'S', 'My risotto. For everyone.', WORK),
    line('r7_j38', 'S', 'Invite everyone. Every guest.', WORK),
    // Space on Mikkel
    line('t7_j36', 'M', 'Stage and lights. Tall work. Finally, my size.', WORK),
    line('t7_j37', 'M', 'I carry the crate and the pot. You cook. I don\'t touch.', WORK),
    line('t7_j38', 'M', 'The invites are yours. I\'d forget someone.', WORK),
    // the day's things and places
    line('o7_festaLights_s', 'S', 'A coil of festa lights. His job.', OBJ('festaLights')),
    line('o7_festaLights_m', 'M', 'Lights for the stage. Up high: me.', OBJ('festaLights')),
    line('o7_festaTable_s', 'S', 'The festa table. A tablecloth with flowers.', OBJ('festaTable')),
    line('o7_festaTable_m', 'M', 'A table for everyone. Even Ricky.', OBJ('festaTable')),
    line('o7_festaPot_s', 'S', 'My risotto. For the whole camp.', OBJ('festaPot')),
    line('o7_festaPot_m', 'M', 'I carry it. I don\'t taste it. Yet.', OBJ('festaPot')),
    line('o7_van_s', 'S', 'The delivery van. Rice, stock, parmesan.', OBJ('van')),
    line('o7_van_m', 'M', 'A van at our gate. We\'re a real camp.', OBJ('van')),
    line('o7_newCrate_s', 'S', 'The new crate. Mikkel carries.', OBJ('newCrate')),
    line('o7_newCrate_m', 'M', 'Heavy. Rice is heavy. Who knew.', OBJ('newCrate')),
    line('o7_pantry_s', 'S', 'The pantry. The crate goes here.', OBJ('pantry')),
    line('o7_pantry_m', 'M', 'Day three emptied it. Today we fill it.', OBJ('pantry')),
    line('o7_plankA_s', 'S', 'Storm wood. Now stage wood.', OBJ('plankA')),
    line('o7_plankA_m', 'M', 'Planks from the woodpile. Mine.', OBJ('plankA')),
    line('o7_plankB_s', 'S', 'More storm wood. My stage eats planks.', OBJ('plankB')),
    line('o7_plankB_m', 'M', 'The last planks. Mine.', OBJ('plankB')),
    ...MARKS.flatMap(([obj, s, m]) => [line(`o7_${obj}_s`, 'S', s, OBJ(obj)), line(`o7_${obj}_m`, 'M', m, OBJ(obj))]),
    // the festa recalls: one per guest, and their variants
    ...GUEST_RECALLS.flatMap(([who, text, alt]) => [line('fr7_' + who, who, text, RECALL),
      ...Object.entries(alt || {}).map(([k, t]) => line(`fr7_${who}_${k}`, who, t, RECALL))]),
    // the camp's small moments
    line('amb7_music', 'M', 'Ju made a playlist. It\'s all your music, boss.', { kind: 'ambient', day: 7 }),
  ],
};
