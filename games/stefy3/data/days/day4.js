/** day4.js - day 4 (The storm, outline-d4.md): the radio's warning, Liiv's tent before the storm (he holds, she pegs), the storm on screen with its falling branch, her flytrap and rose inside, the power out; the rent (a bloom of her saved rose); Charmie's pillow optional */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 4 };
const STORY = { kind: 'story', needed: true, day: 4 };
const JOB = { kind: 'job', needed: true, day: 4 };
const REACT = { kind: 'job', day: 4 };
const WORK = { kind: 'work', day: 4 };
const GUEST = { kind: 'guest', day: 4 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 4 });

// the day's job ids (its overheard pairs are filtered by them)
const JOBS4 = new Set(['j18', 'j19', 'j20', 'j22']);

export const DAY4 = {
  day: 4,
  title: 'Day 4. The storm',
  // the rent (core/rent.js): on the candle-lit porch he cuts one bloom from the rose she saved
  rent: { flower: 'rose', name: 'rose', spot: 'porch', spotName: 'the porch bench, by the candle', ask: 'rent4_ask',
    give: ['rent4_give1', 'rent4_give2', 'rent4_give3'] },
  minutes: 7,
  mostOpen: 2,
  flower: 'rose',
  nickname: 'solstråle',
  guests: ['liiv'],
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  // the storm turns the music to the storm track (data/music.js)
  music: { morning: 'morning', noon: 'day', storm: 'storm' },
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk', 'checkin'],

  // Liiv's check-in: pitch 9, sheltered by the pine, lights their heart (any pitch works)
  pitches: [
    { id: 'pitch9', n: 9, pic: 'pine', word: 'sheltered', say: 'ci_p9' },
    { id: 'pitch8', n: 8, pic: 'flower', word: 'flowers', say: 'ci_p8' },
    { id: 'pitch5', n: 5, pic: 'wave', word: 'sea', say: 'ci_p5' },
  ],
  // her tent is the storm tent (core/day4.js draws it), so the pitch shows no tent of its own (-1)
  checkins: {
    liiv: { job: 'j18', wish: 'pine', ask: 'ci_liiv', best: 'ci_liiv_best', ok: 'ci_liiv_ok', tent: -1, with: 'brambuska', lang: 'English' },
  },

  jobs: [
    { id: 'j18', area: 'reception', guest: 'liiv', need: 'Talk', clue: 'talk', owner: 'S', ask: 'b4_guests',
      steps: [{ who: 'S', kind: 'checkin', place: 'liiv', dur: 2, note: 'Liiv, brambuska and Charmie: at reception. Space on Liiv, then pick their pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h4_j18', recall: 'r4_j18', talk: ['t4_j18'] },
    // her tent before the storm: he carries the bag to her pitch; then he holds (E), she pegs (Space, four pegs: core/day4.js)
    { id: 'j19', area: 'lower', guest: 'liiv', need: 'Tent', clue: 'hand', owner: 'T', ask: 'b4_tent',
      steps: [{ who: 'M', kind: 'pair', thing: 'tentBag', place: 'liiv', dur: 1, note: 'Liiv\'s tent bag: at reception. E on it, then E on Liiv at her pitch.' },
        { who: 'S', kind: 'use', place: 'stormTentA', hold: true, note: 'Liiv\'s tent: on her pitch. E on it: Mikkel holds. Then Space on it, four pegs.' }],
      wrong: {}, builds: ['pitches4'], done: 'j19_done', hint: 'h4_j19', recall: 'r4_j19', talk: ['t4_j19'] },
    // her plants inside: the flytrap and the rose from by the porch bench to the shelf, either first
    { id: 'j22', area: 'reception', need: 'flytrap', clue: 'hand', owner: 'S', anyOrder: true, ask: 'b4_plants',
      steps: [{ who: 'S', kind: 'pair', thing: 'flytrap', place: 'shelf', note: 'Her flytrap: by the porch bench. Space on it, then Space on the reception shelf.' },
        { who: 'S', kind: 'pair', thing: 'rose', place: 'shelf', hint: 'h4_j22r', note: 'Her rose: by the porch bench. Space on it, then Space on the reception shelf.' }],
      wrong: { M: true }, builds: ['plantsIn'], done: 'j22_done', hint: 'h4_j22', hintHeld: 'h4_j22_held', recall: 'r4_j22', recallHeld: 'r4_j22_held',
      talk: ['t4_j22'] },
    // optional: Charmie shakes at the thunder; her pillow from reception
    { id: 'j20', area: 'lower', guest: 'liiv', need: 'pillow', clue: 'hand', owner: 'S', optional: true, ask: 'b4_soft',
      steps: [{ who: 'S', kind: 'pair', thing: 'pillow', place: 'charmie', note: 'The pillow: in front of reception. Space on it, then Space on Charmie at Liiv\'s tent.' }],
      wrong: { M: true }, builds: [], done: 'j20_done', hint: 'h4_j20', hintHeld: 'h4_j20_held', recall: 'r4_j20', recallHeld: 'r4_j20_held' },
  ],

  beats: [
    // the radio on the desk says a storm tonight
    { id: 'morning', on: { start: true }, say: ['b4_radio', 'b4_radio_m', 'b4_radio_s'], exchange: true },
    // Liiv, brambuska and Charmie walk in: Charmie hates thunder
    { id: 'guests', on: { after: 'morning', read: true }, spawn: ['liiv', 'brambuska', 'charmie'], say: ['b4_guests', 'b4_guests_s'], exchange: true, open: ['j18', 'j20'] },
    { id: 'tent', on: { job: 'j18' }, say: ['b4_tent'], open: ['j19'] },
    // the tent is up: the first thunder far off
    { id: 'thunderFar', on: { job: 'j19' }, sfx: 'splash', say: ['b4_far'] },
    // the storm on screen: dark, rain, the storm track; the pine's branch falls while she can see it (core/day4.js)
    { id: 'storm', on: { after: 'thunderFar', wait: 3, quiet: true }, time: 'storm', say: ['b4_rain', 'b4_inside'], exchange: true, open: ['j20'] },
    { id: 'plants', on: { after: 'storm', read: true }, say: ['b4_plants'], open: ['j22'] },
    { id: 'soft', on: { after: 'plants', wait: 6 }, say: ['b4_soft'] },
    { id: 'dusk', on: { jobs: ['j18', 'j19', 'j22'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b4_guests: { underWay: 'j18' },
    b4_guests_s: { underWay: 'j18' },
    b4_tent: { underWay: 'j19' },
    b4_plants: { done: 'j22' },
    b4_soft: { underWay: 'j20' },
    h4_j20: { held: 'pillow' },
    h4_j22: { held: 'flytrap' },
  },

  // The dusk pan: Liiv's tent, her plants on the shelf
  pan: [
    { add: 'pitches4', obj: 'stormTentA', say: 'p4_tent' },
    { add: 'plantsIn', obj: 'shelf', say: 'p4_plants' },
  ],
  duskStart: 'b4_dusk',
  guestbook: 'gb4_caption',
  guestbookFlowers: 'gb4_flowers',
  duskLine: 'b4_porch',
  porch: ['po4_m', 'po4_s'],

  ambient: [
    // rain lines wait for the storm
    { id: 'amb4_bram', since: 'j18', after: 'storm', reply: 'amb4_bram_s' },
    { id: 'amb4_emma', area: 'cove', after: 'storm' },
    { id: 'amb4_cyc', after: 'storm' },
    // the overheard pairs of this day's jobs only (a pair tied to a cut job, or naming a cut thing, is left out)
    ...OVERHEARD_AMBIENT[4].filter(a => [a.since, a.until].every(j => !j || JOBS4.has(j)) && !['ov4_tea'].includes(a.id)),
  ],

  lines: [
    // the rent: one bloom from the rose she saved
    line('rent4_ask', 'M', 'Rent. From the rose you saved.', STORY),
    line('rent4_give1', 'S', 'You saved it to pay me with it?', STORY),
    line('rent4_give2', 'M', 'Recycling.', STORY),
    line('rent4_give3', 'S', 'One flytrap lost to a storm. Not this time.', STORY),
    line('b4_radio', 'M', 'Storm tonight, boss. Big one.', STORY),
    line('b4_radio_m', 'M', 'The radio says so. The radio is never wrong.', STORY),
    line('b4_radio_s', 'S', 'The radio plays one song. Seven times. Okay.', STORY),
    line('b4_guests', 'liiv', 'Charmie hates thunder. Somewhere sheltered?', STORY),
    line('b4_guests_s', 'S', 'Welcome! Both of you. And the dog.', STORY),
    line('b4_tent', 'S', 'Mikkel, their tent. Up before the sky turns.', STORY),
    line('b4_far', 'liiv', 'Thunder. Far away. Charmie is inside.', STORY),
    line('b4_rain', 'S', 'Here it comes.', STORY),
    line('b4_inside', 'M', 'Inside things, boss.', STORY),
    line('b4_plants', 'S', 'My flytrap! Not again.', STORY),
    line('b4_soft', 'liiv', 'Charmie shakes. Has she got something soft?', { ...STORY, needed: false }),
    line('b4_crash', 'S', 'The pine! A branch. On my path.', REACT),
    line('b4_crash_tent', 'S', 'The pine! A branch. Right by a tent!', REACT),
    // the jobs' done lines
    line('j19_done', 'M', 'Four pegs. It holds. Charmie, in you go.', REACT),
    line('j22_done', 'S', 'Not this time.', REACT),
    line('w4_power', 'M', 'And the power. I have a candle.', REACT),
    line('j20_done', 'liiv', 'She curled up on it. Thank you, Stefy.', REACT),
    line('w4_peg', 'S', 'Peg.', WORK),
    line('w4_needhold', 'S', 'Mikkel, hold it. Then I peg.', WORK),
    line('w4_hold', 'M', 'Got it. I hold, you peg, boss.', WORK),
    line('w4_noreach', 'M', 'I can\'t get round to that tent, boss.', WORK),
    line('w4_letgo', 'M', 'I let go. Peg it later, boss.', WORK),
    line('w4_handsfull', 'S', 'Hands full.', WORK),
    line('b4_dusk', 'S', 'No power, no lights. A look round, then the porch.', STORY),
    line('p4_tent', 'S', 'Liiv\'s tent. Four pegs. It held.', { kind: 'story', ...N }),
    line('p4_plants', 'S', 'My flytrap and my rose. Dry.', { kind: 'story', ...N }),
    line('gb4_caption', 'S', 'Day 4. The storm. A rose.', { kind: 'postcard', ...N }),
    line('gb4_flowers', 'S', 'A rose for Stefy', { kind: 'postcard', day: 4 }),
    line('b4_porch', 'M', 'No power. I lit a candle on the porch, boss.', STORY),
    line('po4_m', 'M', 'Godnat, solstråle.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po4_s', 'S', 'Is raining, silly.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // the check-in: Liiv's wish, the pitches, the answers
    line('ci_liiv', 'liiv', 'Sheltered, please. By a tree. For Charmie.', { ...GUEST, needed: true }),
    line('ci_liiv_best', 'liiv', 'Under the pine! Charmie approves.', JOB),
    line('ci_liiv_ok', 'liiv', 'Thanks! Charmie will cope.', JOB),
    line('ci_p8', 'S', 'Pitch 8, by the flowers.', REACT),
    line('ci_p9', 'S', 'Pitch 9, sheltered by the pine.', REACT),
    line('ci_p5', 'S', 'Pitch 5. You hear the sea.', REACT),
    // Hints: Mikkel names the problem first (optional help)
    line('h4_j18', 'M', '...Liiv and brambuska, at reception?', WORK),
    line('h4_j19', 'M', '...their tent, before the sky turns? I hold, you peg.', WORK),
    line('h4_j20', 'M', '...a pillow? In front of reception, boss.', WORK),
    line('h4_j20_held', 'M', '...that pillow, to Charmie at Liiv\'s tent?', WORK),
    line('h4_j22', 'M', '...your flytrap, by the porch bench?', WORK),
    line('h4_j22r', 'M', '...your rose, by the porch bench?', WORK),
    line('h4_j22_held', 'M', '...that one, to the shelf inside?', WORK),
    // R: what was the job again
    line('r4_j18', 'S', 'Liiv and brambuska need a pitch. And Charmie. Sheltered.', WORK),
    line('r4_j19', 'S', 'Their tent. He holds, I peg. Four pegs.', WORK),
    line('r4_j20', 'S', 'Charmie is scared. Something soft from reception.', WORK),
    line('r4_j20_held', 'S', 'The pillow goes to Charmie, at Liiv\'s tent.', WORK),
    line('r4_j22', 'S', 'My flytrap and my rose, inside on the shelf.', WORK),
    line('r4_j22_held', 'S', 'My plants go on the shelf inside.', WORK),
    // Space on Mikkel
    line('t4_j18', 'M', 'Guests are yours. Small dogs too. I stay back.', WORK),
    line('t4_j19', 'M', 'E on the tent: I hold it. Then Space: you peg it.', WORK),
    line('t4_j22', 'M', 'Your plants, your hands. The flytrap bites me.', WORK),
    // carrying words
    line('w_carry_tentBag', 'M', 'A tent. In a bag. For now.', WORK),
    line('w_carry_pillow', 'M', 'A pillow. Soft. I want one too.', WORK),
    line('w_carry_flytrap', 'M', 'It is looking at me. Hungry.', WORK),
    // the guests: Space on them
    line('liiv_chat_wait', 'liiv', 'Charmie wants a pitch. And a nap.', { ...GUEST, obj: 'liiv', until: 'j18' }),
    line('liiv_chat', 'liiv', 'Nice camp. Windy, though.', { ...GUEST, obj: 'liiv', since: 'j18' }),
    line('brambuska_chat', 'brambuska', 'Hi. The wifi is down. I am fine.', { ...GUEST, obj: 'brambuska' }),
    line('charmie_chat', 'charmie', 'Wuff.', { ...GUEST, obj: 'charmie', until: 'j20' }),
    line('charmie_thanks', 'charmie', 'Wuff. Soft pillow. Good.', { ...GUEST, obj: 'charmie', since: 'j20' }),
    line('emma_chat_d4_am', 'emma', 'Windy night. My tent held. Mostly.', { ...GUEST, obj: 'emma', until: 'j19' }),
    line('emma_chat_d4', 'emma', 'He pegged it on day one. It holds.', { ...GUEST, obj: 'emma', since: 'j19' }),
    line('cyclist_chat_d4', 'cyclist', 'Che vento! La mia bici vola.', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    line('fisherman_chat_d4', 'fisherman', 'Pioggia. Il pesce è contento.', { ...GUEST, obj: 'fisherman', tags: ['lang:it'] }),
    // the day's things (Space and E)
    line('o_radio_s', 'S', 'The radio. One song, and the weather.', OBJ('radio')),
    line('o_radio_m', 'M', 'It said storm. It is never wrong.', OBJ('radio')),
    line('o_tentBag_s', 'S', 'Liiv\'s tent. In a bag. His to carry.', OBJ('tentBag')),
    line('o_tentBag_m', 'M', 'Heavy. Good tent.', OBJ('tentBag')),
    line('o_stormBranch_s', 'S', 'The storm broke my pine. A bit.', OBJ('stormBranch')),
    line('o_stormBranch_m', 'M', 'Tomorrow I move it. Tonight it stays.', OBJ('stormBranch')),
    line('o_pillow_s', 'S', 'Soft. For someone small and scared.', OBJ('pillow')),
    line('o_pillow_m', 'M', 'A pillow. I could nap. Again.', OBJ('pillow')),
    line('o_flytrap_s', 'S', 'My flytrap. I lost one in a storm once.', OBJ('flytrap')),
    line('o_flytrap_m', 'M', 'It bit me. I think. Maybe.', OBJ('flytrap')),
    line('o_rose_s', 'S', 'My rose. The wind wants it. No.', OBJ('rose')),
    line('o_rose_m', 'M', 'Your rose. Inside with it, boss.', OBJ('rose')),
    line('o_shelf_s', 'S', 'The shelf inside. Dry and safe.', OBJ('shelf')),
    line('o_shelf_m', 'M', 'A little shelf. Even I can reach it.', OBJ('shelf')),
    line('o_stormTentA_s', 'S', 'Liiv\'s tent. Pegged. Mostly.', OBJ('stormTentA')),
    line('o_stormTentA_m', 'M', 'Good tent. I hold it like a pro.', OBJ('stormTentA')),
    line('amb4_bram', 'brambuska', 'No signal. No stream. Just rain.', { kind: 'ambient', day: 4 }),
    line('amb4_bram_s', 'S', 'Rain is a stream too. Listen.', { kind: 'ambient', day: 4 }),
    line('amb4_emma', 'emma', 'Rain on the sea. Shh. Sleepy time.', { kind: 'ambient', day: 4 }),
    line('amb4_cyc', 'cyclist', 'La bici è bagnata. Io anche.', { kind: 'ambient', day: 4, tags: ['lang:it'] }),
  ],
};
