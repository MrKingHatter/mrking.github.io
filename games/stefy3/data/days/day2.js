/** day2.js - day 2 (The beach, outline-d2.md): the godmorgen race, the boulder and the cairn, Joel and Ollie's pitch, Pingu from the gull's nest; the rent (a red hibiscus); the fisherman and Andri optional */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 2 };
const STORY = { kind: 'story', needed: true, day: 2 };
const JOB = { kind: 'job', needed: true, day: 2 };
// a job's done reaction is flavour (not needed to progress), as on day 1
const REACT = { kind: 'job', day: 2 };
const WORK = { kind: 'work', day: 2 };
const GUEST = { kind: 'guest', day: 2 };

/** A check-in: hers (Space opens the picture map); him on it is a refusal. */
const checkin = (id, guest, note, more) => ({ id, area: 'reception', guest, need: 'Talk', clue: 'talk', owner: 'S',
  steps: [{ who: 'S', kind: 'checkin', place: guest, dur: 2, note }], wrong: { M: true }, builds: [], ...more });

// the day's job ids (its overheard pairs are filtered by them)
const JOBS2 = new Set(['j8', 'j7a', 'j7b', 'j7c', 'j10']);

export const DAY2 = {
  day: 2,
  title: 'Day 2. The beach',
  // the rent (core/rent.js): after Pingu is home Mikkel waits by the hibiscus beside the gull's nest; it goes in the jar
  rent: { flower: 'hibiscus', name: 'red hibiscus', spot: 'hibiscus', spotName: 'the red hibiscus on the beach, by the rocks', ask: 'rent2_ask',
    give: ['rent2_give1', 'rent2_give2'], jar: 'rent2_jar', builds: ['hibiscusPicked'] },
  minutes: 7,
  mostOpen: 3,
  flower: 'hibiscus',
  nickname: 'bølle',
  guests: ['joel', 'andri', 'fisherman'],
  // day 1's people where day 1 left them
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  music: { morning: 'rush', noon: 'rush' },
  // teach only what is new today: the keys day 1 taught stay taught
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk'],

  // The check-in picture map (core/checkin.js): any pitch is fine; the one each guest's ask names lights their heart (data/guests.js)
  pitches: [
    { id: 'pitch7', n: 7, pic: 'wave', word: 'beach path', say: 'ci_p7' },
    { id: 'pitch2', n: 2, pic: 'sign', word: 'wifi', say: 'ci_p2' },
    { id: 'fisherRocks', pic: 'drop', word: 'rocks', say: 'ci_rocks' },
    { id: 'pitch4', n: 4, pic: 'pine', word: 'shade', say: 'ci_p4' },
    { id: 'pitch5', n: 5, pic: 'sun', word: 'sun', say: 'ci_p5' },
  ],
  // each guest's wish in their words and its picture; `tent`: the colour of their tent (art TENT_SET), -1 none
  checkins: {
    joel: { job: 'j7a', wish: 'wave', ask: 'ci_joel', best: 'ci_joel_best', ok: 'ci_joel_ok', tent: 2, with: 'ollie', lang: 'English' },
    andri: { job: 'j7b', wish: 'sign', ask: 'ci_andri', best: 'ci_andri_best', ok: 'ci_andri_ok', tent: 3, lang: 'Spanish' },
    fisherman: { job: 'j7c', wish: 'drop', ask: 'ci_fisher', best: 'ci_fisher_best', ok: 'ci_fisher_ok', tent: 0, lang: 'Italian' },
  },

  jobs: [
    // the boulder: his hammer from the shed (her Space on it: his job), three swings; the bits stack into a cairn (core/day2.js)
    { id: 'j8', area: 'lower', need: 'Rock', clue: 'weight', owner: 'M', ask: 'b2_beach',
      steps: [{ who: 'M', kind: 'pair', thing: 'sledgehammer', place: 'boulder', dur: 2.4,
        note: 'The sledgehammer: by the showers. E on it, then E on the boulder by the beach path.' }],
      wrong: { S: true }, builds: ['beach'], done: 'j8_done', hint: 'h2_j8', hintHeld: 'h2_j8_held', recallHeld: 'r2_j8_held',
      recall: 'r2_j8', talk: ['t2_j8_1', 't2_j8_2'] },
    checkin('j7a', 'joel', 'Joel and Ollie: at reception with their bags. Space on Joel, then pick their pitch.',
      { ask: 'b2_checkin', hint: 'h2_j7a', recall: 'r2_j7a', talk: ['t2_j7a'] }),
    // Pingu: the gull's nest and Pingu in it are one thing (core/day2.js); hers to fetch, back to Joel
    { id: 'j10', area: 'beach', guest: 'joel', need: 'Penguin', clue: 'hand', owner: 'S', ask: 'b2_penguin',
      steps: [{ who: 'S', kind: 'pair', thing: 'penguin', place: 'joel', note: 'Pingu: in the gull\'s nest on the beach sand. Space on it, then Space on Joel.' }],
      wrong: {}, builds: ['penguins'], hint: 'h2_j10', hintHeld: 'h2_j10_held', recallHeld: 'r2_j10_held', done: 'j10_done',
      recall: 'r2_j10', talk: ['t2_j10'], elsewhere: { S: 'w2_penguin_s' } },
    // optional: Andri and the fisherman (any spot; their own lights their heart)
    checkin('j7b', 'andri', 'Andri: at reception. Space on him, then pick his pitch.', { optional: true, ask: 'b2_andri', hint: 'h2_j7b', recall: 'r2_j7b', talk: ['t2_j7b'] }),
    checkin('j7c', 'fisherman', 'The fisherman: at reception. Space on him, then pick his spot.', { optional: true, ask: 'b2_fisher', hint: 'h2_j7c', recall: 'r2_j7c', talk: ['t2_j7c'] }),
  ],

  beats: [
    // the good-morning race; Joel and Ollie walk in with their bags and wait at reception
    { id: 'morning', on: { start: true }, say: ['b2_firstt', 'b2_second'], exchange: true, spawn: ['joel', 'ollie'], open: ['j7a'] },
    // Ollie wants the beach; the boulder from day 1 blocks it: Mikkel's
    { id: 'boulder', on: { after: 'morning', read: true }, say: ['b2_beach', 'b2_hammer'], exchange: true, open: ['j8'] },
    // the way down is open: Joel and Ollie cheer (their check-in is open from the morning: playtest 4, 2.3); Andri walks in
    // once they are off the desk
    { id: 'beach', on: { job: 'j8' }, say: ['b2_cheer'] },
    { id: 'andriIn', on: { job: 'j7a' }, spawn: ['andri'], say: ['b2_andri'], open: ['j7b'] },
    // the fisherman, once the beach is open and Andri has stepped off the desk spot
    { id: 'fisher', on: { after: 'andriIn', wait: 14 }, spawn: ['fisherman'], say: ['b2_fisher'], open: ['j7c'] },
    // (Pingu: core/day2.js opens j10 when the gull has swooped, on screen, near her)
    { id: 'dusk', on: { jobs: ['j8', 'j7a', 'j10'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b2_beach: { held: 'sledgehammer', underWay: 'j8' },
    b2_hammer: { held: 'sledgehammer', underWay: 'j8' },
    b2_checkin: { underWay: 'j7a' },
    b2_andri: { underWay: 'j7b' },
    b2_fisher: { underWay: 'j7c' },
    b2_penguin: { held: 'penguin', done: 'j10' },
    b2_penguin_s: { held: 'penguin', done: 'j10' },
    h2_j8: { held: 'sledgehammer' },
    h2_j10: { held: 'penguin' },
  },

  // The dusk pan: one stop per map addition (the cairn and the open beach, Pingu on their tent)
  pan: [
    { add: 'beach', obj: 'cairn', say: 'p2_beach' },
    { add: 'penguins', obj: 'penguins', say: 'p2_penguins' },
  ],
  duskStart: 'b2_dusk',
  guestbook: 'gb2_caption',
  guestbookFlowers: 'gb2_flowers',
  duskLine: 'b2_porch',
  porch: ['po2_m', 'po2_s'],

  ambient: [
    { id: 'amb2_hum', after: 'boulder' },
    { id: 'amb2_fav', area: 'oleander', since: 'j8', reply: 'amb2_fav_m' },
    { id: 'amb2_cyc', since: 'j7c' },
    { id: 'amb2_emma', area: 'cove' },
    { id: 'amb2_gull', area: 'beach', since: 'j10' },
    { id: 'amb2_ollie', since: 'j10', reply: 'amb2_ollie_s' },
    // the overheard pairs of this day's jobs only (a pair tied to a cut job, or naming a cut thing, is left out)
    ...OVERHEARD_AMBIENT[2].filter(a => [a.since, a.until].every(j => !j || JOBS2.has(j)) && !['ov2_oleander'].includes(a.id)),
  ],

  lines: [
    // the rent: a red hibiscus from beside the nest (outline-d2: lines call it red, the art is red)
    line('rent2_ask', 'M', 'Rent, boss.', STORY),
    line('rent2_give1', 'M', 'For losing the godmorgen race. Again.', STORY),
    // 'firstt': her own spelling, on purpose
    line('rent2_give2', 'S', 'I was the firstt. I am always the firstt.', { ...STORY, tags: ['joke:first'] }),
    line('rent2_jar', 'S', 'Two. A red one. Like my face when I lose.', STORY),
    line('b2_firstt', 'S', 'Godmorgen, staff! I\'m the firstt today.', { ...STORY, tags: ['joke:first'] }),
    line('b2_second', 'M', 'Second. Again. I let you win.', STORY),
    line('b2_beach', 'joel', 'Ollie wants the beach. A rock blocks it.', STORY),
    line('b2_hammer', 'S', 'Mikkel. Hammer. Boulder.', STORY),
    line('b2_cheer', 'joel', 'The beach! Ollie, look! A beach!', STORY),
    line('b2_checkin', 'S', 'Now a pitch for you two. Welcome!', STORY),
    line('b2_andri', 'andri', '¡Hola! ¿Hay wifi?', { ...STORY, needed: false, tags: ['lang:es'] }),
    line('b2_fisher', 'fisherman', 'Buongiorno! Un posto per pescare?', { ...STORY, needed: false, tags: ['lang:it'] }),
    line('b2_penguin', 'joel', 'Stefy! The seagull took Pingu!', STORY),
    line('b2_penguin_s', 'S', 'Down on the beach. Its nest. I go.', STORY),
    // the check-in picture map: what each guest asks, her pitch, their answer
    line('ci_joel', 'joel', 'By the beach path, please. Ollie wants sand.', { ...GUEST, needed: true }),
    line('ci_andri', 'andri', 'Donde llega el wifi, por favor.', { ...GUEST, needed: true, tags: ['lang:es'] }),
    line('ci_fisher', 'fisherman', 'Sugli scogli, vicino al mare.', { ...GUEST, needed: true, tags: ['lang:it'] }),
    line('ci_p7', 'S', 'Pitch 7. By the beach path.', REACT),
    line('ci_p2', 'S', 'Pitch 2. The wifi reaches. Mostly.', REACT),
    line('ci_rocks', 'S', 'The rocks. At the sea.', REACT),
    line('ci_p4', 'S', 'Pitch 4. Under the pines.', REACT),
    line('ci_p5', 'S', 'Pitch 5. All the sun.', REACT),
    line('ci_joel_best', 'joel', 'The beach path! Perfect.', JOB),
    line('ci_joel_ok', 'joel', 'Not by the beach... Okay. Thanks, Stefy.', JOB),
    line('ci_andri_best', 'andri', '¡Wifi! ¡Perfecto!', { ...JOB, tags: ['lang:es'] }),
    line('ci_andri_ok', 'andri', 'Sin wifi... Vale. Gracias.', { ...JOB, tags: ['lang:es'] }),
    line('ci_fisher_best', 'fisherman', 'Gli scogli! Perfetto.', { ...JOB, tags: ['lang:it'] }),
    line('ci_fisher_ok', 'fisherman', 'Niente mare... Va bene.', { ...JOB, tags: ['lang:it'] }),
    // the jobs' done lines
    line('j8_done', 'M', 'Rock: zero. Hammer: one. Cairn: free.', REACT),
    line('j10_done', 'joel', 'PINGU! Stefy, you hero. Ollie, look!', REACT),
    line('b2_dusk', 'S', 'Lights on. Day two, done.', STORY),
    line('p2_beach', 'S', 'A beach, and my cairn.', { kind: 'story', ...N }),
    line('p2_penguins', 'S', 'Pingu, home safe. On the roof.', { kind: 'story', ...N }),
    line('gb2_caption', 'S', 'Day 2. A red hibiscus.', { kind: 'postcard', ...N }),
    line('gb2_flowers', 'S', 'A hibiscus for Stefy', { kind: 'postcard', day: 2 }),
    line('b2_porch', 'M', 'Beach open, Pingu home. Porch, boss?', STORY),
    line('po2_m', 'M', 'Godnat, bølle.', { kind: 'porch', ...N, tags: ['us', 'joke:bolle'] }),
    // her caps, on purpose
    line('po2_s', 'S', 'IM A BØLLE. Correct. ...Godnat.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:bolle'] }),
    // Hints: Mikkel names the problem first (optional help)
    line('h2_j7a', 'M', '...Joel and Ollie, still at reception?', WORK),
    line('h2_j7b', 'M', '...Andri, still at reception?', WORK),
    line('h2_j7c', 'M', '...the fisherman, still at reception?', WORK),
    // H while the gull has not come yet (core/day2.js `waitHint`): the problem first, then where
    line('g2_wait', 'M', 'Joel and Ollie are new here. Let\'s see how they settle in.', WORK),
    line('h2_wait', 'M', '...Joel and Ollie, at their pitch?', WORK),
    line('h2_j8', 'M', '...the sledgehammer, by the showers?', WORK),
    line('h2_j8_held', 'M', '...this hammer, to the boulder by the beach path?', WORK),
    line('h2_j10', 'M', '...Pingu, in the gull\'s nest on the beach sand?', WORK),
    line('h2_j10_held', 'M', '...that penguin, back to Joel?', WORK),
    // R: what was the job again (her own words)
    line('r2_j7a', 'S', 'Joel and Ollie need a pitch.', WORK),
    line('r2_j7b', 'S', 'Andri needs a pitch. With wifi.', WORK),
    line('r2_j7c', 'S', 'The fisherman wants a spot to fish.', WORK),
    line('r2_j8', 'S', 'The boulder blocks the beach. Mikkel\'s job.', WORK),
    line('r2_j8_held', 'S', 'The hammer goes to the boulder. His job.', WORK),
    line('r2_j10', 'S', 'Pingu is in the gull\'s nest. On the beach sand.', WORK),
    line('r2_j10_held', 'S', 'Pingu goes back to Joel.', WORK),
    // Space on Mikkel: a word on the job nearest to her
    line('t2_j7a', 'M', 'Guests are yours, boss. My English: fine. My Danish: dangerous.', WORK),
    line('t2_j7b', 'M', 'Spanish? I know one word. It\'s "taco".', WORK),
    line('t2_j7c', 'M', 'An Italian guest. Your turf, boss.', WORK),
    line('t2_j8_1', 'M', 'Hammer by the shed. Boulder by the beach path. Point me.', WORK),
    line('t2_j8_2', 'M', 'A big rock and a big hammer. My kind of job.', WORK),
    line('t2_j10', 'M', 'That seagull hates me. Pingu is yours, boss.', WORK),
    line('w2_penguin_s', 'S', 'No, Pingu goes back to Joel.', WORK),
    line('w2_scare', 'M', 'That gull bites. Pingu is yours, boss.', { kind: 'refusal', day: 2 }),
    // the guests: Space on them (what they say fits how far their own jobs are)
    line('joel_chat_wait', 'joel', 'A pitch, a pitch! Ollie is tired.', { ...GUEST, obj: 'joel', until: 'j7a' }),
    line('joel_chat', 'joel', 'Sand, waves, Ollie. Life is good.', { ...GUEST, obj: 'joel', since: 'j7a', until: 'j10' }),
    line('joel_chat2', 'joel', 'Pingu says thank you. In penguin.', { ...GUEST, obj: 'joel', since: 'j10' }),
    line('andri_chat_wait', 'andri', '¿Wifi? ¿Un poquito?', { ...GUEST, obj: 'andri', until: 'j7b', tags: ['lang:es'] }),
    line('andri_chat', 'andri', 'Sicily is hot. This is nicer.', { ...GUEST, obj: 'andri', since: 'j7b' }),
    line('fisherman_chat_wait', 'fisherman', 'Un posto vicino al mare?', { ...GUEST, obj: 'fisherman', until: 'j7c', tags: ['lang:it'] }),
    line('fisherman_chat', 'fisherman', 'Pesce? Domani. Oggi, sole.', { ...GUEST, obj: 'fisherman', since: 'j7c', tags: ['lang:it'] }),
    line('o_hibiscus_s', 'S', 'A red hibiscus. On the gull\'s rocks. Brave.', { kind: 'object', obj: 'hibiscus', day: 2 }),
    line('o_hibiscus_m', 'M', 'Red. Very red. Not for picking. Yet.', { kind: 'object', obj: 'hibiscus', day: 2 }),
    line('o_cairn_s', 'S', 'My cairn. Rock art.', { kind: 'object', obj: 'cairn', day: 2 }),
    line('o_cairn_m', 'M', 'I made that. With violence.', { kind: 'object', obj: 'cairn', day: 2 }),
    line('o_pitch2_s', 'S', 'Pitch 2. Close to reception. The wifi reaches.', { kind: 'object', obj: 'pitch2', day: 2 }),
    line('o_pitch2_m', 'M', 'Wifi on a camping. Very modern.', { kind: 'object', obj: 'pitch2', day: 2 }),
    line('o_fisherRocks_s', 'S', 'Flat rocks at the sea. Good for fishing.', { kind: 'object', obj: 'fisherRocks', day: 2 }),
    line('o_fisherRocks_m', 'M', 'I would fall in. Twice.', { kind: 'object', obj: 'fisherRocks', day: 2 }),
    line('w_carry_sledgehammer', 'M', 'Heavy. Good. Very good. Stand back.', WORK),
    line('ollie_chat', 'ollie', 'Hi! Joel talks. I nod.', { ...GUEST, obj: 'ollie' }),
    line('ollie_chat2', 'ollie', 'Pingu is our baby. Don\'t tell Joel I said that.', { ...GUEST, obj: 'ollie', since: 'j10' }),
    line('emma_chat_d2', 'emma', 'Day two. Still waves. Still no alarm.', { ...GUEST, obj: 'emma' }),
    line('cyclist_chat_d2', 'cyclist', 'Buongiorno, capo! Tutto bene.', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    line('o_pitch4_s', 'S', 'Pitch 4. Shade all day. Penguin weather.', { kind: 'object', obj: 'pitch4', day: 2 }),
    line('o_pitch4_m', 'M', 'Pine shade. Pine needles. Pine everything.', { kind: 'object', obj: 'pitch4', day: 2 }),
    line('o_pitch5_s', 'S', 'Pitch 5. You can hear the sea.', { kind: 'object', obj: 'pitch5', day: 2 }),
    line('o_pitch5_m', 'M', 'Sea view. I would charge extra.', { kind: 'object', obj: 'pitch5', day: 2, tags: ['joke:rich'] }),
    line('o_pitch7_s', 'S', 'Pitch 7. Flowers around. The best one.', { kind: 'object', obj: 'pitch7', day: 2 }),
    line('o_pitch7_m', 'M', 'Flowers. Don\'t let me near them.', { kind: 'object', obj: 'pitch7', day: 2 }),
    line('o_penguin_s', 'S', 'Pingu. A little crochet penguin. Cute.', { kind: 'object', obj: 'penguin', day: 2, tags: ['sweet'] }),
    line('o_penguin_m', 'M', 'The bird stole a penguin. Bird crime.', { kind: 'object', obj: 'penguin', day: 2 }),
    line('o_gullNest_s', 'S', 'The seagull\'s nest. Full of stolen stuff.', { kind: 'object', obj: 'gullNest', day: 2 }),
    line('o_gullNest_m', 'M', 'Is that my sock?', { kind: 'object', obj: 'gullNest', day: 2 }),
    line('o_penguins_s', 'S', 'Pingu, home. Good.', { kind: 'object', obj: 'penguins', day: 2 }),
    line('o_penguins_m', 'M', 'Rescued by the boss. Bird zero.', { kind: 'object', obj: 'penguins', day: 2 }),
    line('o_lowerPine_s', 'S', 'Pines. Shade for pitch 4.', { kind: 'object', obj: 'lowerPine', day: 2 }),
    line('o_lowerPine_m', 'M', 'Short pines. I like them.', { kind: 'object', obj: 'lowerPine', day: 2, tags: ['joke:height'] }),
    line('amb2_fav', 'S', 'Mikkel, your favourite flower?', { kind: 'ambient', day: 2 }),
    line('amb2_fav_m', 'M', 'Whatever pays the rent.', { kind: 'ambient', day: 2 }),
    line('amb2_hum', 'M', 'Bolle, bølle, boble... same word, no?', { kind: 'ambient', day: 2, tags: ['joke:bolle'] }),
    line('amb2_cyc', 'cyclist', 'Un altro italiano! Finalmente.', { kind: 'ambient', day: 2, tags: ['lang:it'] }),
    line('amb2_emma', 'emma', 'Mmh. More guests. More noise.', { kind: 'ambient', day: 2 }),
    line('amb2_gull', 'S', 'That seagull. I know where you live now.', { kind: 'ambient', day: 2, area: 'beach' }),
    line('amb2_ollie', 'ollie', 'Joel cried a little. Happy tears.', { kind: 'ambient', day: 2 }),
    line('amb2_ollie_s', 'S', 'Cute. Don\'t lose Pingu again.', { kind: 'ambient', day: 2 }),
  ],
};