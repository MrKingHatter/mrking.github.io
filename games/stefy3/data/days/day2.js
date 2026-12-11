/** day2.js - day 2 (Check-in rush, about 7 min): five guests in five languages, the boulder and the beach, the dusk and the porch */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 2 };
const STORY = { kind: 'story', needed: true, day: 2 };
const JOB = { kind: 'job', needed: true, day: 2 };
// a job's done reaction is flavour (not needed to progress), as on day 1
const REACT = { kind: 'job', day: 2 };
const WORK = { kind: 'work', day: 2 };
const GUEST = { kind: 'guest', day: 2 };

/** A check-in: hers (Space opens the picture map); him on it is a Danish word mix-up and they walk off (Q fetches them). */
const checkin = (id, guest, wrongM, more) => ({ id, area: 'reception', guest, need: 'Talk', clue: 'talk', owner: 'S',
  steps: [{ who: 'S', kind: 'checkin', place: guest, dur: 2 }], wrong: { M: wrongM }, builds: ['pitches'], ...more });

export const DAY2 = {
  day: 2,
  minutes: 7,
  combo: 1,
  mostOpen: 3,
  flower: 'hibiscus',
  nickname: 'bølle',
  signLetter: 'A',
  hiddenFlower: 'hibiscus',
  flowerPick: 'flower2_pick',
  guests: ['joel', 'andri', 'fisherman', 'germanKid', 'dutchWoman'],
  // day 1's people where day 1 left them, and Mikkel already at work (the morning starts by the bell)
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  // the music variant by the time of day (data/music.js); missing times play the camp's own
  music: { morning: 'rush', noon: 'rush' },
  // teach only what is new today: the keys day 1 taught stay taught
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk'],

  // The check-in picture map (core/checkin.js): the day's new pitches with the picture each is known by
  pitches: [
    { id: 'pitch3', n: 3, pic: 'drop', word: 'water', say: 'ci_p3' },
    { id: 'pitch4', n: 4, pic: 'pine', word: 'shade', say: 'ci_p4' },
    { id: 'pitch5', n: 5, pic: 'wave', word: 'sea', say: 'ci_p5' },
    { id: 'pitch6', n: 6, pic: 'sun', word: 'sun', say: 'ci_p6' },
    { id: 'pitch7', n: 7, pic: 'flower', word: 'flowers', say: 'ci_p7' },
  ],
  // each guest's wish in their words and its picture; `tent`: the colour of their tent (art TENT_SET), -1 their camper
  checkins: {
    joel: { job: 'j7a', wish: 'pine', ask: 'ci_joel', best: 'ci_joel_best', ok: 'ci_joel_ok', tent: 2, with: 'ollie', lang: 'English' },
    andri: { job: 'j7b', wish: 'flower', ask: 'ci_andri', best: 'ci_andri_best', ok: 'ci_andri_ok', tent: 3, lang: 'Spanish' },
    fisherman: { job: 'j7c', wish: 'wave', ask: 'ci_fisher', best: 'ci_fisher_best', ok: 'ci_fisher_ok', tent: 1, lang: 'Italian' },
    germanKid: { job: 'j7d', wish: 'drop', ask: 'ci_german', best: 'ci_german_best', ok: 'ci_german_ok', tent: 0, lang: 'German' },
    dutchWoman: { job: 'j7e', wish: 'sun', ask: 'ci_dutch', best: 'ci_dutch_best', ok: 'ci_dutch_ok', tent: -1, with: 'dutchMan', lang: 'Dutch' },
  },

  jobs: [
    checkin('j7a', 'joel', 'bunJoel', { hint: 'h2_j7a', recall: 'r2_j7a', talk: ['t2_j7a'] }),
    checkin('j7b', 'andri', 'bullyAndri', { hint: 'h2_j7b', recall: 'r2_j7b', talk: ['t2_j7b'] }),
    checkin('j7c', 'fisherman', 'bubbleFisher', { hint: 'h2_j7c', recall: 'r2_j7c', talk: ['t2_j7c'] }),
    checkin('j7d', 'germanKid', 'bubbleGerman', { hint: 'h2_j7d', recall: 'r2_j7d', talk: ['t2_j7d'] }),
    checkin('j7e', 'dutchWoman', 'bunDutch', { hint: 'h2_j7e', recall: 'r2_j7e', talk: ['t2_j7e'] }),
    // the boulder, then the A that lay under it (her Space picks it up; it waits in the bag until dusk)
    { id: 'j8', area: 'lower', need: 'Rock', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'sledgehammer', place: 'boulder', dur: 2 },
        { who: 'S', kind: 'use', place: 'letterA', dur: 1, now: true, say: ['j8_pick'], hint: 'h2_j8a', recall: 'r2_j8a' }],
      wrong: { S: 'hammerSpin' }, builds: ['beach'], hint: 'h2_j8', hintHeld: 'h2_j8_held', recallHeld: 'r2_j8_held',
      recall: 'r2_j8', talk: ['t2_j8_1', 't2_j8_2'] },
    // shade for the Dutch couple: the parasol to them, wherever their pitch is; to the fisherman, he keeps it
    { id: 'j9', area: 'lower', guest: 'dutchWoman', need: 'Parasol', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'parasol', place: 'dutchWoman', dur: 1.4 }],
      wrong: { pairs: [{ thing: 'parasol', place: 'fisherman', disaster: 'parasolFisher' }] }, builds: [],
      hint: 'h2_j9', hintHeld: 'h2_j9_held', recallHeld: 'r2_j9_held', recall: 'r2_j9', talk: ['t2_j9'],
      elsewhere: { M: 'w2_parasol_m' } },
    // Joel's penguin is in the seagull's nest on the rocks: hers to fetch (him at the nest scares the gull: core/day2.js)
    { id: 'j10', area: 'beach', guest: 'joel', need: 'Penguin', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'pair', thing: 'penguin', place: 'joel' }], wrong: {}, builds: ['penguins'],
      hint: 'h2_j10', hintHeld: 'h2_j10_held', recallHeld: 'r2_j10_held', done: 'j10_done', recall: 'r2_j10', talk: ['t2_j10'],
      elsewhere: { S: 'w2_penguin_s' } },
    // the first flower box: five flowers from the oleander hedge (her Space, into the bag), then the box
    { id: 'j11', area: 'reception', need: 'Flowers', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'use', place: 'flowerBox', dur: 1.2, needs: { flower: 5 } }], wrong: { M: 'hedgePicked' },
      builds: ['flowerBox'], hint: 'h2_j11', done: 'j11_done', recall: 'r2_j11', recallLast: 'r2_j11_last', talk: ['t2_j11'] },
  ],

  // Andri's social step (her tree, step 1): she offers to translate; Stefy's thanks in Spanish is the best result
  social: { id: 'andriSocial', guest: 'andri', after: 'j7b', ask: 'so2_ask',
    choices: [{ icon: '♥', word: 'sweet', reply: 'so2_sweet', thanks: 'so2_thanks' },
      { icon: '!', word: 'mean', reply: 'so2_mean', thanks: 'so2_thanks' },
      { icon: 'ñ', word: 'español', reply: 'so2_es', thanks: 'so2_thanks_es', best: true }] },

  beats: [
    // the good-morning race, then the day's word: five bookings, five languages (the word board is new)
    { id: 'morning', on: { start: true }, say: ['b2_firstt', 'b2_early_m', 'b2_rush'],
      spawn: ['joel', 'ollie'], open: ['j7a'] },
    { id: 'joelHi', on: { after: 'morning', read: true }, keyHint: 'checkin' },
    // Joel wants the beach: the boulder is his; Andri walks in at the same time: two jobs at once, said in story
    { id: 'boulder', on: { job: 'j7a' }, say: ['b2_beach', 'b2_hammer'], exchange: true, open: ['j8'] },
    // Andri walks in once Joel and Ollie are on their way (they would cross at the desk); two jobs at once, said in story
    { id: 'andriIn', on: { after: 'boulder', wait: 6 }, spawn: ['andri'], say: ['b2_andri', 'b2_both'], open: ['j7b'], keyHint: 'both' },
    { id: 'fisher', on: { job: 'j7b' }, spawn: ['fisherman'], say: ['b2_fisher'], open: ['j7c'] },
    { id: 'cairn', on: { job: 'j8' }, say: ['b2_cairn'] },
    { id: 'nap', on: { jobs: ['j7c', 'j8'], unless: 'twist' }, say: ['b2_nap_m'], nap: 'dream2' },
    // the twist: two more guests at once, and the seagull took Joel's penguin
    { id: 'twist', on: { after: 'nap', napped: true }, time: 'noon', spawn: ['germanKid', 'dutchWoman', 'dutchMan'],
      say: ['b2_two', 'b2_penguin', 'b2_penguin_s'], exchange: ['b2_penguin', 'b2_penguin_s'], open: ['j7d', 'j7e', 'j10'] },
    // put under the pines (the shade pitch), "too much sun" contradicts the screen (blind D9-full-04): the needles then
    { id: 'shade', on: { job: 'j7e' }, say: ['b2_shade', 'b2_shade_s'], exchange: true, open: ['j9'],
      sayFor: (g) => (g.checkins?.dutchWoman === 'pitch4' ? ['b2_pines', 'b2_pines_s'] : null) },
    { id: 'box', on: { jobs: ['j7d', 'j7e'] }, say: ['b2_box'], open: ['j11'] },
    { id: 'dusk', on: { jobs: ['j7a', 'j7b', 'j7c', 'j7d', 'j7e', 'j8', 'j9', 'j10', 'j11'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b2_beach: { held: 'sledgehammer', underWay: 'j8' },
    b2_hammer: { held: 'sledgehammer', underWay: 'j8' },
    b2_andri: { underWay: 'j7b' },
    b2_both: { done: ['j8', 'j7b'] },
    b2_fisher: { underWay: 'j7c' },
    b2_penguin: { held: 'penguin', done: 'j10' },
    b2_penguin_s: { held: 'penguin', done: 'j10' },
    b2_shade: { held: 'parasol', underWay: 'j9' },
    b2_shade_s: { held: 'parasol', underWay: 'j9' },
    b2_pines: { held: 'parasol', underWay: 'j9' },
    b2_pines_s: { held: 'parasol', underWay: 'j9' },
    b2_box: { done: 'j11' },
    h2_j8: { held: 'sledgehammer' },
    h2_j9: { held: 'parasol' },
    h2_j10: { held: 'penguin' },
  },

  // The dusk pan: one stop per map addition (M1); the sign's stop puts the A up (`build`)
  pan: [
    // now: her line when she puts the A back up herself before dusk (core/actions.js); the tour then skips the stop
    { add: 'signA', obj: 'sign', say: 'p2_sign', build: 'signA', spend: 'letter A', now: 'w2_sign_a' },
    { add: 'wordboard', obj: 'wordboard', say: 'p2_board' },
    { add: 'pitches', obj: 'camper', say: 'p2_pitches' },
    { add: 'beach', obj: 'cairn', say: 'p2_beach' },
    { add: 'penguins', obj: 'penguins', say: 'p2_penguins' },
    { add: 'flowerBox', obj: 'flowerBox', say: 'p2_box' },
  ],
  duskStart: 'b2_dusk',
  guestbook: 'gb2_caption',
  guestbookFlowers: 'gb2_flowers',
  duskLine: 'b2_porch',
  porch: ['po2_m', 'po2_s'],
  starLines: { guests: 'st2_guests', flower: 'st2_flower', together: 'st2_together' },

  ambient: [
    { id: 'amb2_hum', after: 'boulder' },
    { id: 'amb2_yoshi', area: 'reception', after: 'fisher' },
    { id: 'amb2_cyc', since: 'j7c' },
    { id: 'amb2_emma', area: 'cove' },
    { id: 'amb2_gull', area: 'beach', since: 'j8' },
    { id: 'amb2_ollie', since: 'j10', reply: 'amb2_ollie_s' },
    ...OVERHEARD_AMBIENT[2],
  ],

  lines: [
    // the nap's lead-in: the dream never cuts in unannounced (blind D9-full-02 took it for the day's end)
    line('b2_nap_m', 'M', 'Quiet again. Italian rule, boss: siesta. Stand still.', { ...STORY, needed: false, tags: ['sure'] }),
    // the morning race and the day's word
    // 'firstt': her own spelling, on purpose
    line('b2_firstt', 'S', 'Godmorgen, staff! I\'m the firstt today.', { kind: 'story', day: 2, tags: ['joke:first'] }),
    // the night's work that is new on the map: the hedge cut back by reception, the word board and the flower box (playtest 2:
    // all three came with no word)
    line('b2_early_m', 'M', 'Second. I was up at six: hedge cut, word board up, a flower box.', { kind: 'story', day: 2 }),
    line('b2_rush', 'S', 'Five guests today. Five languages.', STORY),
    line('b2_beach', 'joel', 'Ollie wants the beach. A rock blocks it.', STORY),
    line('b2_hammer', 'S', 'Mikkel. Hammer by the showers. Boulder.', STORY),
    line('b2_andri', 'andri', '¡Hola, Stefy! ¿Hay sitio?', { ...STORY, tags: ['lang:es'] }),
    line('b2_both', 'M', 'Two at once? You talk, I smash.', STORY),
    line('b2_fisher', 'fisherman', 'Buongiorno! Un posto per pescare?', { ...STORY, tags: ['lang:it'] }),
    line('b2_cairn', 'S', 'Beach open. The bits make a cairn. Fancy.', { kind: 'story', day: 2 }),
    line('b2_two', 'S', 'Two more guests. At once.', STORY),
    line('b2_penguin', 'joel', 'Stefy! The seagull took Pingu!', STORY),
    line('b2_penguin_s', 'S', 'To its nest on the rocks, then.', STORY),
    line('b2_shade', 'dutchWoman', 'Te veel zon! Schaduw?', { ...STORY, tags: ['lang:nl'] }),
    line('b2_shade_s', 'S', 'You wanted sun. Mikkel, the parasol.', STORY),
    line('b2_pines', 'dutchWoman', 'Dennennaalden overal! Een parasol?', { ...STORY, tags: ['lang:nl'] }),
    line('b2_pines_s', 'S', 'Pine needles. Fair. Mikkel, the parasol.', STORY),
    line('b2_box', 'S', 'Now my flower box. Five from the hedge.', STORY),
    // the check-in picture map: what each guest asks (shown on the map, logged), her pitch, their answer
    line('ci_joel', 'joel', 'Shade, please. Penguin people.', { ...GUEST, needed: true }),
    line('ci_andri', 'andri', 'Flores, por favor.', { ...GUEST, needed: true, tags: ['lang:es'] }),
    line('ci_fisher', 'fisherman', 'Vicino al mare.', { ...GUEST, needed: true, tags: ['lang:it'] }),
    line('ci_german', 'germanKid', 'Wasser, bitte!', { ...GUEST, needed: true, tags: ['lang:de'] }),
    line('ci_dutch', 'dutchWoman', 'Zon, alstublieft!', { ...GUEST, needed: true, tags: ['lang:nl'] }),
    line('ci_p3', 'S', 'Pitch 3. By the tap.', REACT),
    line('ci_p4', 'S', 'Pitch 4. Under the pines.', REACT),
    line('ci_p5', 'S', 'Pitch 5. A quiet one.', REACT),
    line('ci_p6', 'S', 'Pitch 6. All the sun.', REACT),
    line('ci_p7', 'S', 'Pitch 7. With flowers.', REACT),
    line('ci_joel_best', 'joel', 'Shade! Perfect.', JOB),
    line('ci_joel_ok', 'joel', 'Not shade... Okay. Thanks, Stefy.', JOB),
    line('ci_andri_best', 'andri', '¡Flores! ¡Perfecto!', { ...JOB, tags: ['lang:es'] }),
    line('ci_andri_ok', 'andri', 'Sin flores... Vale. Gracias.', { ...JOB, tags: ['lang:es'] }),
    line('ci_fisher_best', 'fisherman', 'Il mare! Perfetto.', { ...JOB, tags: ['lang:it'] }),
    line('ci_fisher_ok', 'fisherman', 'Niente mare... Va bene.', { ...JOB, tags: ['lang:it'] }),
    line('ci_german_best', 'germanKid', 'Wasser! Danke!', { ...JOB, tags: ['lang:de'] }),
    line('ci_german_ok', 'germanKid', 'Kein Wasser? ...Okay. Danke.', { ...JOB, tags: ['lang:de'] }),
    line('ci_dutch_best', 'dutchWoman', 'Zon! Dank je wel!', { ...JOB, tags: ['lang:nl'] }),
    line('ci_dutch_ok', 'dutchWoman', 'Geen zon? ...Prima. Dank je.', { ...JOB, tags: ['lang:nl'] }),
    line('ci_need', 'S', 'Five flowers first. The hedge has them.', { kind: 'work', day: 2 }),
    // the A under the boulder, and the other jobs' done lines
    line('j8_pick', 'S', 'An A! Robbed from my sign. Into my bag, then back up.', JOB),
    line('j10_done', 'joel', 'PINGU! Stefy, you hero. Ollie, look!', REACT),
    line('j11_done', 'S', 'My first flower box. Pretty. Like me.', REACT),
    line('b2_dusk', 'S', 'Lights on. Day two, done.', STORY),
    line('p2_sign', 'S', 'And the A goes up. Getting there.', { kind: 'story', ...N }),
    line('p2_board', 'S', 'My word board. Five languages.', { kind: 'story', ...N }),
    line('p2_pitches', 'S', 'Five new pitches. Five happy guests.', { kind: 'story', ...N }),
    line('p2_beach', 'S', 'A beach, and my cairn.', { kind: 'story', ...N }),
    line('p2_penguins', 'S', 'Pingu, home safe.', { kind: 'story', ...N }),
    line('p2_box', 'S', 'My first flower box.', { kind: 'story', ...N }),
    line('gb2_caption', 'S', 'Day 2. Hibiscus.', { kind: 'postcard', ...N }),
    line('gb2_flowers', 'S', 'A hibiscus for Stefy', { kind: 'postcard', day: 2 }),
    line('st2_guests', 'S', 'Five happy guests. That\'s a star.', REACT),
    line('st2_flower', 'S', 'A hibiscus. Hidden for me. A star.', REACT),
    line('st2_together', 'S', 'Both of us at once. A star. Don\'t brag.', REACT),
    line('b2_porch', 'M', 'Five guests, zero buns. Porch, boss?', STORY),
    line('po2_m', 'M', 'Godnat, bølle.', { kind: 'porch', ...N, tags: ['us', 'joke:bolle'] }),
    // her caps, on purpose
    line('po2_s', 'S', 'IM A BØLLE. Correct. ...Godnat.', { kind: 'porch', ...N, tags: ['mean', 'us', 'joke:bolle'] }),
    // Hints: Mikkel names the area (optional help)
    line('h2_j7a', 'M', '...Joel and Ollie, at reception?', WORK),
    line('h2_j7b', 'M', '...Andri, at reception?', WORK),
    line('h2_j7c', 'M', '...the fisherman, at reception?', WORK),
    line('h2_j7d', 'M', '...the German kid, at reception?', WORK),
    line('h2_j7e', 'M', '...the Dutch couple, at reception?', WORK),
    line('h2_j8', 'M', '...the sledgehammer, by the showers?', WORK),
    line('h2_j8_held', 'M', '...that hammer, to the boulder by the new pitches?', WORK),
    line('h2_j8a', 'M', 'Something shiny where the rock was, boss.', WORK),
    line('h2_j9', 'M', '...the parasol, by the shed?', WORK),
    line('h2_j9_held', 'M', '...that parasol, to the Dutch couple?', WORK),
    line('h2_j10', 'M', '...Pingu, in the nest on the rocks?', WORK),
    line('h2_j10_held', 'M', '...that penguin, back to Joel?', WORK),
    line('h2_j11', 'M', '...flowers, by the oleander hedge?', WORK),
    // R: what was the job again (her own words)
    line('r2_j7a', 'S', 'Joel and Ollie need a pitch. Pictures, then pitch.', WORK),
    line('r2_j7b', 'S', 'Andri needs a pitch. Spanish. I can do this.', WORK),
    line('r2_j7c', 'S', 'The fisherman needs a pitch.', WORK),
    line('r2_j7d', 'S', 'The German kid needs a pitch.', WORK),
    line('r2_j7e', 'S', 'The Dutch couple needs a pitch.', WORK),
    line('r2_j8', 'S', 'A boulder blocks the beach, south of the new pitches. Mikkel and a hammer.', WORK),
    line('r2_j8_held', 'S', 'The hammer goes to the boulder. His job.', WORK),
    line('r2_j8a', 'S', 'Something shiny where the boulder was.', WORK),
    line('r2_j9', 'S', 'The Dutch couple wants the parasol.', WORK),
    line('r2_j9_held', 'S', 'The parasol goes to the Dutch couple.', WORK),
    line('r2_j10', 'S', 'Pingu is in the seagull\'s nest. On the rocks.', WORK),
    line('r2_j10_held', 'S', 'Pingu goes back to Joel.', WORK),
    line('r2_j11', 'S', 'Five flowers from the hedge, then the box.', WORK),
    line('r2_j11_last', 'S', 'Last thing today: my flower box.', WORK),
    // Space on Mikkel: a hint for the job nearest to her
    line('t2_j7a', 'M', 'Guests are yours, boss. My English is fine, my Danish is dangerous.', WORK),
    line('t2_j7b', 'M', 'Spanish? I know one word. It\'s "taco".', WORK),
    line('t2_j7c', 'M', 'An Italian guest. Your turf, boss.', WORK),
    line('t2_j7d', 'M', 'The German kid looks at me like I\'m a ladder.', WORK),
    line('t2_j7e', 'M', 'Dutch I almost speak. Almost. You do it.', WORK),
    line('t2_j8_1', 'M', 'Hammer by the showers. Boulder: by the new pitches. Point me.', WORK),
    line('t2_j8_2', 'M', 'A big rock and a big hammer. My kind of job.', WORK),
    line('t2_j9', 'M', 'Parasol by the shed, then to the Dutch. Not the fisherman.', WORK),
    line('t2_j10', 'M', 'That seagull hates me. Pingu is yours, boss.', WORK),
    line('t2_j11', 'M', 'Flowers are yours. Five. I would pick the whole hedge.', WORK),
    line('w2_parasol_m', 'M', 'The parasol goes to the Dutch couple, boss.', WORK),
    line('w2_penguin_s', 'S', 'No, Pingu goes back to Joel.', WORK),
    line('w2_flower', 'S', 'Into the bag.', WORK),
    line('w2_scare', 'M', 'Hey, bird! Give that back!', WORK),
    line('w_carry_sledgehammer', 'M', 'Heavy. Good. Very good. Stand back.', WORK),
    // the sign while the A is in her bag (core/day2.js)
    line('w2_sign_a', 'S', 'Back up, A. Stay there this time.', WORK),
    line('w_carry_parasol', 'M', 'Shade delivery! Mind your heads.', WORK),
    // Andri's social step (optional)
    line('so2_ask', 'andri', 'I can translate for you. Want help?', { ...GUEST, area: 'lower' }),
    line('so2_sweet', 'S', 'Yes please. You can be my word board.', { ...GUEST, tags: ['sweet'] }),
    line('so2_mean', 'S', 'I have pictures. But you are cuter.', { ...GUEST, tags: ['mean'] }),
    line('so2_es', 'S', '¡Muchas gracias, Andri!', { ...GUEST, tags: ['lang:es', 'sweet'] }),
    line('so2_thanks', 'andri', 'Deal. Call me when the French come.', GUEST),
    line('so2_thanks_es', 'andri', '¡Qué bien hablas! I help you anytime.', { ...GUEST, tags: ['lang:es'] }),
    // the guests: Space on them (what they say fits how far their own jobs are)
    line('joel_chat_wait', 'joel', 'A pitch, a pitch! Ollie is tired.', { ...GUEST, obj: 'joel', until: 'j7a' }),
    line('joel_chat', 'joel', 'Shade, waves, Ollie. Life is good.', { ...GUEST, obj: 'joel', since: 'j7a', until: 'j10' }),
    line('joel_chat2', 'joel', 'Pingu says thank you. In penguin.', { ...GUEST, obj: 'joel', since: 'j10' }),
    line('ollie_chat', 'ollie', 'Hi! Joel talks. I nod.', { ...GUEST, obj: 'ollie' }),
    line('ollie_chat2', 'ollie', 'Pingu is our baby. Don\'t tell Joel I said that.', { ...GUEST, obj: 'ollie', since: 'j10' }),
    line('andri_chat_wait', 'andri', '¿Un sitio con flores?', { ...GUEST, obj: 'andri', until: 'j7b', tags: ['lang:es'] }),
    line('andri_chat', 'andri', 'Sicily is hot. This is nicer.', { ...GUEST, obj: 'andri', since: 'j7b' }),
    line('fisherman_chat_wait', 'fisherman', 'Un posto vicino al mare?', { ...GUEST, obj: 'fisherman', until: 'j7c', tags: ['lang:it'] }),
    line('fisherman_chat', 'fisherman', 'Pesce? Domani. Oggi, sole.', { ...GUEST, obj: 'fisherman', since: 'j7c', tags: ['lang:it'] }),
    line('germanKid_chat_wait', 'germanKid', 'Wasser! Für die Sandburg!', { ...GUEST, obj: 'germanKid', until: 'j7d', tags: ['lang:de'] }),
    line('germanKid_chat', 'germanKid', 'Ich werde Pilot! Brrrrm!', { ...GUEST, obj: 'germanKid', since: 'j7d', tags: ['lang:de'] }),
    line('dutchWoman_chat_wait', 'dutchWoman', 'Zon, alstublieft!', { ...GUEST, obj: 'dutchWoman', until: 'j7e', tags: ['lang:nl'] }),
    line('dutchWoman_chat', 'dutchWoman', 'Mooi! Very nice camping.', { ...GUEST, obj: 'dutchWoman', since: 'j7e', tags: ['lang:nl'] }),
    line('dutchMan_chat', 'dutchMan', 'Koffie? No? More for me.', { ...GUEST, obj: 'dutchMan', tags: ['lang:nl'] }),
    line('emma_chat_d2', 'emma', 'Day two. Still waves. Still no alarm.', { ...GUEST, obj: 'emma' }),
    line('cyclist_chat_d2', 'cyclist', 'Buongiorno, capo! Tutto bene.', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    // the day's pitches (Space and E on each)
    line('o_pitch3_s', 'S', 'Pitch 3. Close to the tap. Practical.', { kind: 'object', obj: 'pitch3', day: 2 }),
    line('o_pitch3_m', 'M', 'Water right there. Good for coffee.', { kind: 'object', obj: 'pitch3', day: 2 }),
    line('o_pitch4_s', 'S', 'Pitch 4. Shade all day. Penguin weather.', { kind: 'object', obj: 'pitch4', day: 2 }),
    line('o_pitch4_m', 'M', 'Pine shade. Pine needles. Pine everything.', { kind: 'object', obj: 'pitch4', day: 2 }),
    line('o_pitch5_s', 'S', 'Pitch 5. You can hear the sea.', { kind: 'object', obj: 'pitch5', day: 2 }),
    line('o_pitch5_m', 'M', 'Sea view. I would charge extra.', { kind: 'object', obj: 'pitch5', day: 2, tags: ['joke:rich'] }),
    line('o_pitch6_s', 'S', 'Pitch 6. Sun from morning to night.', { kind: 'object', obj: 'pitch6', day: 2 }),
    line('o_pitch6_m', 'M', 'Very sunny. Bring a hat. I mean me.', { kind: 'object', obj: 'pitch6', day: 2 }),
    line('o_pitch7_s', 'S', 'Pitch 7. Flowers around. The best one.', { kind: 'object', obj: 'pitch7', day: 2 }),
    line('o_pitch7_m', 'M', 'Flowers. Don\'t let me near them.', { kind: 'object', obj: 'pitch7', day: 2 }),
    // the day's new things (Space and E)
    line('o_parasol_s', 'S', 'A parasol. Too big for me. Rude.', { kind: 'object', obj: 'parasol', day: 2 }),
    line('o_parasol_m', 'M', 'This? Shade on a stick.', { kind: 'object', obj: 'parasol', day: 2 }),
    line('o_penguin_s', 'S', 'Pingu. A little crochet penguin. Cute.', { kind: 'object', obj: 'penguin', day: 2, tags: ['sweet'] }),
    line('o_penguin_m', 'M', 'The bird stole a penguin. Bird crime.', { kind: 'object', obj: 'penguin', day: 2 }),
    line('o_gullNest_s', 'S', 'The seagull\'s nest. Full of stolen stuff.', { kind: 'object', obj: 'gullNest', day: 2 }),
    line('o_gullNest_m', 'M', 'Is that my sock?', { kind: 'object', obj: 'gullNest', day: 2 }),
    line('o_letterA_s', 'S', 'Something shiny. Under the rock.', { kind: 'object', obj: 'letterA', day: 2 }),
    line('o_letterA_m', 'M', 'A letter! Yours, boss.', { kind: 'object', obj: 'letterA', day: 2 }),
    line('o_flowerBox_s', 'S', 'An empty flower box. Not for long.', { kind: 'object', obj: 'flowerBox', day: 2, until: 'j11' }),
    line('o_flowerBox_m', 'M', 'Empty. Like my head, you would say.', { kind: 'object', obj: 'flowerBox', day: 2, until: 'j11' }),
    line('o_bloom_s', 'S', 'One for the box.', { kind: 'object', obj: 'bloom', day: 2 }),
    line('o_bloom_m', 'M', 'Pretty. Yours to pick, boss.', { kind: 'object', obj: 'bloom', day: 2 }),
    line('o_camper_s', 'S', 'A camper. Very Dutch. Very orange.', { kind: 'object', obj: 'camper', day: 2 }),
    line('o_camper_m', 'M', 'It has a coffee machine. I checked.', { kind: 'object', obj: 'camper', day: 2 }),
    line('o_penguins_s', 'S', 'Pingu, home. Good.', { kind: 'object', obj: 'penguins', day: 2 }),
    line('o_penguins_m', 'M', 'Rescued by the boss. Bird zero.', { kind: 'object', obj: 'penguins', day: 2 }),
    line('o_lowerPine_s', 'S', 'Pines. Shade for pitch 4.', { kind: 'object', obj: 'lowerPine', day: 2 }),
    line('o_lowerPine_m', 'M', 'Short pines. I like them.', { kind: 'object', obj: 'lowerPine', day: 2, tags: ['joke:height'] }),
    // the hidden flower
    line('flower2_pick', 'S', 'A hibiscus. Hiding on my beach. Mine.', { kind: 'sitspot', day: 2 }),
    // the camp's small moments
    line('amb2_hum', 'M', 'Bolle, bølle, boble... same word, no?', { kind: 'ambient', day: 2, tags: ['joke:bolle'] }),
    // 'be': her own grammar, on purpose
    line('amb2_yoshi', 'S', 'A guest left a little plant. The next one will be Yoshi.', { kind: 'ambient', day: 2, area: 'reception', tags: ['joke:peach'] }),
    line('amb2_cyc', 'cyclist', 'Un altro italiano! Finalmente.', { kind: 'ambient', day: 2, tags: ['lang:it'] }),
    line('amb2_emma', 'emma', 'Mmh. More guests. More noise.', { kind: 'ambient', day: 2 }),
    line('amb2_gull', 'S', 'That seagull. I know where you live now.', { kind: 'ambient', day: 2, area: 'beach' }),
    line('amb2_ollie', 'ollie', 'Joel cried a little. Happy tears.', { kind: 'ambient', day: 2 }),
    line('amb2_ollie_s', 'S', 'Cute. Don\'t lose Pingu again.', { kind: 'ambient', day: 2 }),
  ],
};
