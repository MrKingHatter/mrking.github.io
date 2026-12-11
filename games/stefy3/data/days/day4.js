/** day4.js - day 4 (The storm, about 8 min): a fallen nest, Liiv and brambuska with Charmie, then wind, rain and the power out */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 4 };
const STORY = { kind: 'story', needed: true, day: 4 };
const JOB = { kind: 'job', needed: true, day: 4 };
const REACT = { kind: 'job', day: 4 };
const WORK = { kind: 'work', day: 4 };
const GUEST = { kind: 'guest', day: 4 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 4 });

export const DAY4 = {
  day: 4,
  minutes: 8,
  combo: 1,
  // the storm day may have four problems open at once (plan 2.3, faces row)
  mostOpen: 4,
  flower: 'daisy',
  nickname: 'solstråle',
  // The sign loses letters today: no letter goes up in the guest book
  // The fallen letters are tomorrow's job (their lines say so, the dusk pan says so); the day closes without them.
  // Known open item: the sign loses M, P, G and E here (not N): day 5's job 27 gathers M, P, G; the E waits in day 6's shed.
  signLetter: '-',
  hiddenFlower: 'daisy',
  noneHint: 'h4_none',
  noneRecall: 'r4_none',
  flowerPick: 'flower4_pick',
  guests: ['liiv'],
  // Emma keeps behind her tent in the storm: the strip in front of it is Mikkel's way to the lighthouse rock
  cast: { emma: 'emmaBack', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  music: { morning: 'morning', noon: 'day' },
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'eCarry', 'r', 'talk', 'checkin', 'both'],

  // The check-in picture map: the day's two new pitches on the lower lawn
  pitches: [
    { id: 'pitch8', n: 8, pic: 'flower', word: 'flowers', say: 'ci_p8' },
    { id: 'pitch9', n: 9, pic: 'pine', word: 'shade', say: 'ci_p9' },
  ],
  // Liiv's wish; her tent is drawn as the storm's tent (core/day4.js), so the pitch shows only its post (-1)
  checkins: {
    liiv: { job: 'j18', wish: 'pine', ask: 'ci_liiv', best: 'ci_liiv_best', ok: 'ci_liiv_ok', tent: -1, with: 'brambuska', lang: 'English' },
  },

  jobs: [
    // the nest: she carries it, he lifts her to the pine (E with the nest at the pine); him alone wobbles the eggs
    { id: 'j17', area: 'upper', need: 'Nest', clue: 'weight', owner: 'T',
      steps: [{ who: 'S', kind: 'pair', thing: 'birdNest', place: 'pine', lift: true }],
      wrong: { M: 'eggsWobble' }, builds: [], done: 'j17_done', hint: 'h4_j17', recall: 'r4_j17', recallHeld: 'r4_j17_held', talk: ['t4_j17'] },
    // Liiv (with brambuska and Charmie) checks in: hers; him at the desk is barked into a bush
    { id: 'j18', area: 'reception', guest: 'liiv', need: 'Talk', clue: 'talk', owner: 'S',
      steps: [{ who: 'S', kind: 'checkin', place: 'liiv', dur: 2 }], wrong: { M: 'inBush' }, builds: ['pitches4'],
      hint: 'h4_j18', recall: 'r4_j18', talk: ['t4_j18'] },
    // the tents in the wind: per tent he holds (E), she pegs (Space); her holding one lifts her off (core/day4.js)
    { id: 'j19', area: 'lower', need: 'Tent', clue: 'hand', owner: 'T',
      steps: [{ who: 'M', kind: 'use', place: 'stormTentA', hold: true, hint: 'h4_j19a' },
        { who: 'M', kind: 'use', place: 'stormTentB', hold: true, hint: 'h4_j19b' }],
      wrong: { S: 'blownAway' }, builds: [], done: 'j19_done', hint: 'h4_j19', recall: 'r4_j19', talk: ['t4_j19'] },
    // Charmie and the thunder: her pillow; him with it hides under it himself
    { id: 'j20', area: 'lower', guest: 'liiv', need: 'pillow', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'pair', thing: 'pillow', place: 'charmie' }], wrong: { M: 'underPillow' }, builds: [], done: 'j20_done',
      hint: 'h4_j20', hintHeld: 'h4_j20_held', recall: 'r4_j20', recallHeld: 'r4_j20_held', talk: ['t4_j20'] },
    // the power is out: his lamp on the rock by the cove (he is the lighthouse); her there is too short to be seen
    { id: 'j21', area: 'cove', need: 'Lamp', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'stormLamp', place: 'lighthouseRock', dur: 1.5 }], wrong: { S: 'tooShort' }, builds: ['lighthouse'],
      hint: 'h4_j21', hintHeld: 'h4_j21_held', recall: 'r4_j21', recallHeld: 'r4_j21_held', talk: ['t4_j21'] },
    // her flytrap and the rose into reception (either first: core/day4.js); him at it brings the cactus
    { id: 'j22', area: 'reception', need: 'flytrap', clue: 'hand', owner: 'S', anyOrder: true,
      steps: [{ who: 'S', kind: 'pair', thing: 'flytrap', place: 'shelf', hint: 'h4_j22f' },
        { who: 'S', kind: 'pair', thing: 'rose', place: 'shelf', hint: 'h4_j22r', recall: 'r4_j22r' }],
      wrong: { M: 'cactus' }, builds: ['roseVase'], done: 'j22_done', hint: 'h4_j22', hintHeld: 'h4_j22_held', recall: 'r4_j22', recallHeld: 'r4_j22_held',
      talk: ['t4_j22'] },
  ],

  // Liiv's social step (brambuska and Liiv's tree): TwitchCon next year; "No money no party" is the best answer
  social: { id: 'liivSocial', guest: 'liiv', after: 'j18', ask: 'so4_ask',
    choices: [{ icon: '♥', word: 'sweet', reply: 'so4_sweet', thanks: 'so4_thanks' },
      { icon: '!', word: 'no money', reply: 'so4_money', thanks: 'so4_thanks_money', best: true },
      { icon: '?', word: 'plain', reply: 'so4_plain', thanks: 'so4_thanks' }] },

  beats: [
    { id: 'morning', on: { start: true }, say: ['b4_open', 'b4_open_m'], exchange: true, open: ['j17'] },
    { id: 'guests', on: { job: 'j17' }, spawn: ['liiv', 'brambuska', 'charmie'], say: ['b4_guests', 'b4_guests_s'], exchange: true, open: ['j18'] },
    { id: 'nap', on: { job: 'j18', settled: ['liiv', 'brambuska', 'charmie'] }, say: ['b4_nap_m'], nap: 'dream4' },
    // the twist: the storm (core/day4.js starts the wind and the rain on this beat)
    { id: 'storm', on: { after: 'nap', napped: true, quiet: true }, time: 'storm', say: ['b4_storm', 'b4_storm_m'], exchange: true, open: ['j19'] },
    { id: 'thunder', on: { job: 'j19' }, sfx: 'splash', say: ['b4_thunder', 'b4_dark'], open: ['j20', 'j21'] },
    { id: 'plants', on: { after: 'thunder', read: true }, say: ['b4_plants'], open: ['j22'] },
    // the lost R seeded (Mikkel 8 Dec): his lamp lit by the cove, the seagull flies off over it with something red (core/day4.js draws it)
    { id: 'gullR', on: { job: 'j21', unless: 'dusk' }, sfx: 'quack', say: ['b4_gullR', 'b4_gullR_m'], exchange: true },
    { id: 'dusk', on: { jobs: ['j17', 'j18', 'j19', 'j20', 'j21', 'j22'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b4_open: { underWay: 'j17' },
    b4_open_m: { underWay: 'j17' },
    b4_guests: { underWay: 'j18' },
    b4_guests_s: { underWay: 'j18' },
    b4_storm: { underWay: 'j19' },
    b4_storm_m: { underWay: 'j19' },
    b4_plants: { done: 'j22' },
    h4_j20: { held: 'pillow' },
    h4_j21: { held: 'stormLamp' },
    h4_j22: { held: 'flytrap' },
  },

  // The dusk pan: the sign (four letters gone), the new pitches, the lighthouse rock, the rose, the driftwood
  pan: [
    { add: 'signStorm', obj: 'sign', say: 'p4_sign' },
    { add: 'pitches4', obj: 'stormTentA', say: 'p4_pitches' },
    { add: 'lighthouse', obj: 'lighthouseRock', say: 'p4_rock' },
    { add: 'roseVase', obj: 'rose', say: 'p4_rose' },
    { add: 'driftwood', obj: 'driftwood', say: 'p4_drift' },
  ],
  duskStart: 'b4_dusk',
  guestbook: 'gb4_caption',
  guestbookFlowers: 'gb4_flowers',
  duskLine: 'b4_porch',
  porch: ['po4_m', 'po4_s'],
  starLines: { guests: 'st4_guests', flower: 'st4_flower', together: 'st4_together' },

  ambient: [
    // rain lines wait for the storm (audit d4: "Just rain" in the sunny morning)
    { id: 'amb4_bram', since: 'j18', after: 'storm', reply: 'amb4_bram_s' },
    { id: 'amb4_emma', area: 'cove', after: 'storm' },
    { id: 'amb4_cyc', since: 'j19' },
    ...OVERHEARD_AMBIENT[4],
  ],

  lines: [
    // the nap's lead-in: the dream never cuts in unannounced (blind D9-full-02 took it for the day's end)
    line('b4_nap_m', 'M', 'Liiv is settled. Stand still, boss: a short siesta.', { ...STORY, needed: false, tags: ['sure'] }),
    line('b4_open', 'S', 'Wind in the night. A nest fell out of the pine!', STORY),
    line('b4_open_m', 'M', 'Too high for you, boss. You carry it, I lift you.', STORY),
    line('b4_guests', 'liiv', 'Hi! Liiv, brambuska, and Charmie. A pitch, please?', STORY),
    line('b4_guests_s', 'S', 'Welcome! Both of you. And the dog.', STORY),
    line('b4_storm', 'S', 'The storm! The tents are flying!', STORY),
    line('b4_storm_m', 'M', 'One tent at a time: I hold it, you peg it.', STORY),
    line('b4_thunder', 'liiv', 'Thunder! Charmie is shaking.', STORY),
    line('b4_dark', 'M', 'And the power is out. I will be the lighthouse.', STORY),
    line('b4_plants', 'S', 'My flytrap! And the rose. Inside, now.', STORY),
    line('b4_gullR', 'S', 'The seagull! Flying off with something red. My R?!', { ...STORY, needed: false, tags: ['sure'] }),
    line('b4_gullR_m', 'M', 'So that\'s who took it. Rude bird.', { ...STORY, needed: false, tags: ['sure'] }),
    // the jobs' done lines
    line('j17_done', 'S', 'Back home, little eggs. Stay up there.', REACT),
    line('j19_done', 'M', 'Pegged. Both. The wind lost.', REACT),
    line('j20_done', 'liiv', 'She stopped shaking. Thank you, Stefy.', REACT),
    line('j22_done', 'S', 'Safe and dry. Both of you.', REACT),
    line('w4_lifted', 'M', 'Up you go, boss. Gently.', WORK),
    line('w4_toohigh', 'S', 'Too high. Mikkel, lift me up?', WORK),
    line('w4_peg', 'S', 'Pegged! Stay, tent.', WORK),
    line('w4_hold', 'M', 'Got it. I hold, you peg, boss.', WORK),
    line('w4_noreach', 'M', 'I can\'t get round to that tent, boss.', WORK),
    line('w4_letgo', 'M', 'I let go. It is flying again.', WORK),
    line('w4_calm', 'S', 'It is calm now. No pegs needed yet.', WORK),
    line('w4_holdwarn', 'S', 'Windy! Mikkel holds it. Space again: I hold it myself.', WORK),
    line('w4_handsfull', 'S', 'Hands full.', WORK),
    line('b4_dusk', 'S', 'No power, no lights. Storm\'s tired. A look round, then the bench.', STORY),
    line('p4_sign', 'S', 'My sign. The wind took four letters. Tomorrow.', { kind: 'story', ...N }),
    line('p4_pitches', 'S', 'Two new pitches. Both tents still up.', { kind: 'story', ...N }),
    line('p4_rock', 'S', 'The rock. My lighthouse stood there.', { kind: 'story', ...N }),
    line('p4_rose', 'S', 'The rose. Saved from the storm.', { kind: 'story', ...N }),
    line('p4_drift', 'S', 'Driftwood on the beach. Tomorrow, maybe.', { kind: 'story', ...N }),
    line('gb4_caption', 'S', 'Day 4. The storm. A rose.', { kind: 'postcard', ...N }),
    line('gb4_flowers', 'S', 'A daisy for Stefy', { kind: 'postcard', day: 4 }),
    line('st4_guests', 'S', 'Liiv, brambuska, Charmie: all dry. A star.', REACT),
    line('st4_flower', 'S', 'A daisy in the rain. A star.', REACT),
    line('st4_together', 'S', 'Both of us at once, in a storm. A star.', REACT),
    line('b4_porch', 'M', 'No power. I lit a candle on the porch, boss.', STORY),
    line('po4_m', 'M', 'Godnat, solstråle.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po4_s', 'S', 'Is raining, silly.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // the check-in: Liiv's wish, the pitches, the answers
    line('ci_liiv', 'liiv', 'Shade for Charmie, please. She hates sun.', { ...GUEST, needed: true }),
    line('ci_liiv_best', 'liiv', 'Shade! Charmie approves.', JOB),
    line('ci_liiv_ok', 'liiv', 'Thanks! Charmie will cope.', JOB),
    line('ci_p8', 'S', 'Pitch 8, by the flowers.', JOB),
    line('ci_p9', 'S', 'Pitch 9, under the pines.', JOB),
    // H and R with nothing open yet (after Liiv's check-in, before the storm)
    line('h4_none', 'M', 'Nothing yet, boss. The sky is dark. Storm soon.', WORK),
    line('r4_none', 'S', 'Nothing open. The sky is dark. The storm is near.', WORK),
    // Hints: Mikkel names the place (optional help)
    line('h4_j17', 'M', '...the nest, under the washing-line pine? Carry it.', WORK),
    line('h4_j18', 'M', '...Liiv and brambuska, at reception?', WORK),
    line('h4_j19', 'M', '...the tents, on the new pitches? I hold, you peg.', WORK),
    line('h4_j19a', 'M', '...Liiv\'s tent, on the lower lawn? I hold, you peg.', WORK),
    line('h4_j19b', 'M', '...the dog\'s tent, beside Liiv\'s, on the lower lawn?', WORK),
    line('h4_j20', 'M', '...Charmie\'s pillow? Liiv\'s dog. Somewhere by the porch bench.', WORK),
    line('h4_j20_held', 'M', '...that pillow, to Charmie the dog, at Liiv\'s tent?', WORK),
    line('h4_j21', 'M', '...the storm lamp? Take it to the cove rock.', WORK),
    line('h4_j21_held', 'M', '...this lamp, to the cove rock, boss.', WORK),
    line('h4_j22', 'M', '...your flytrap, by the porch? The small table by the door.', WORK),
    line('h4_j22_held', 'M', '...that flytrap, to the small table by the door.', WORK),
    line('h4_j22f', 'M', '...your flytrap, by the porch? The small table by the door.', WORK),
    line('h4_j22r', 'M', '...the rose, from the bar? To the small table.', WORK),
    // R: what was the job again
    line('r4_j17', 'S', 'The nest goes back up the pine. I carry, he lifts.', WORK),
    line('r4_j17_held', 'S', 'The nest goes up the pine. With me. Lifted.', WORK),
    line('r4_j18', 'S', 'Liiv and brambuska need a pitch. And Charmie.', WORK),
    line('r4_j19', 'S', 'The tents. He holds, I peg. Each one.', WORK),
    line('r4_j20', 'S', 'Charmie, the dog, is scared. She needs her pillow. Porch bench?', WORK),
    line('r4_j20_held', 'S', 'The pillow goes to Charmie the dog, at Liiv\'s tent.', WORK),
    line('r4_j21', 'S', 'No power. His lamp goes to the cove rock.', WORK),
    line('r4_j21_held', 'S', 'The lamp goes to the cove rock.', WORK),
    line('r4_j22', 'S', 'My flytrap and the rose, to the small table by the door.', WORK),
    line('r4_j22r', 'S', 'The rose, from the bar, to the small table at reception.', WORK),
    line('r4_j22_held', 'S', 'My plants go to the small table by the door.', WORK),
    // Space on Mikkel
    line('t4_j17', 'M', 'You carry the nest. At the pine, E: I lift you.', WORK),
    line('t4_j18', 'M', 'Guests are yours. Small dogs too. I stay back.', WORK),
    line('t4_j19', 'M', 'E on a tent: I hold it. Then Space: you peg it.', WORK),
    line('t4_j20', 'M', 'Pillow on the porch. Charmie trusts you, not me.', WORK),
    line('t4_j21', 'M', 'The lamp is mine. I am the tallest thing here.', WORK),
    line('t4_j22', 'M', 'Your plants, your hands. I touch the cactus.', WORK),
    // carrying words
    line('w_carry_stormLamp', 'M', 'Lamp. Bright. Heavy. Like me.', WORK),
    line('w_carry_pillow', 'M', 'A pillow. Soft. I want one too.', WORK),
    line('w_carry_birdNest', 'M', 'Eggs. Careful. Careful. Careful.', WORK),
    line('w_carry_flytrap', 'M', 'It is looking at me. Hungry.', WORK),
    // Liiv's social step
    line('so4_ask', 'liiv', 'TwitchCon next year? Come with us?', { ...GUEST, area: 'lower' }),
    line('so4_sweet', 'S', 'Yes! I crochet us all a badge.', { ...GUEST, tags: ['sweet'] }),
    line('so4_money', 'S', 'No money no party.', { ...GUEST, tags: ['mean'] }),
    line('so4_plain', 'S', 'Maybe. If Mikkel drives.', GUEST),
    line('so4_thanks', 'liiv', 'Deal! Charmie is coming too.', GUEST),
    line('so4_thanks_money', 'liiv', 'Ha! Fair. We save up together.', GUEST),
    // the guests: Space on them
    line('liiv_chat_wait', 'liiv', 'Charmie wants a pitch. And a nap.', { ...GUEST, obj: 'liiv', until: 'j18' }),
    line('liiv_chat', 'liiv', 'Nice camp. Windy, though.', { ...GUEST, obj: 'liiv', since: 'j18' }),
    line('brambuska_chat', 'brambuska', 'Hi. The wifi is down. I am fine.', { ...GUEST, obj: 'brambuska' }),
    line('charmie_chat', 'charmie', 'Wuff.', { ...GUEST, obj: 'charmie', until: 'j19' }),
    // from the thunder to the pillow she says what she wants
    line('charmie_need', 'charmie', 'Wuff. She wants a pillow.', { ...GUEST, obj: 'charmie', since: 'j19', until: 'j20' }),
    line('charmie_thanks', 'charmie', 'Wuff. Soft pillow. Good.', { ...GUEST, obj: 'charmie', since: 'j20' }),
    line('emma_chat_d4_am', 'emma', 'Windy night. My tent held. Mostly.', { ...GUEST, obj: 'emma', until: 'j19' }),
    line('emma_chat_d4', 'emma', 'Rain on the tent. Best sleep sound.', { ...GUEST, obj: 'emma', since: 'j19' }),
    line('cyclist_chat_d4', 'cyclist', 'Che vento! La mia bici vola.', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    // the day's new things (Space and E)
    line('o_birdNest_s', 'S', 'Three tiny eggs. Nobody panic.', OBJ('birdNest')),
    line('o_birdNest_m', 'M', 'Eggs! Breakfast? ...no. Sorry.', OBJ('birdNest')),
    line('o_pillow_s', 'S', 'Soft. For someone small and scared.', OBJ('pillow')),
    line('o_pillow_m', 'M', 'A pillow. I could nap. Again.', OBJ('pillow')),
    line('o_stormLamp_s', 'S', 'A storm lamp. Heavy. Bright.', OBJ('stormLamp')),
    line('o_stormLamp_m', 'M', 'My lamp. It goes somewhere high.', OBJ('stormLamp')),
    line('o_lighthouseRock_s', 'S', 'A rock. Boats see it. Maybe.', OBJ('lighthouseRock')),
    line('o_lighthouseRock_m', 'M', 'A rock by the sea. Lighthouse spot.', OBJ('lighthouseRock')),
    line('o_flytrap_s', 'S', 'My flytrap. I lost one in a storm once.', OBJ('flytrap')),
    line('o_flytrap_m', 'M', 'It bit me. I think. Maybe.', OBJ('flytrap')),
    line('o_rose_s', 'S', 'One rose. The wind wants it. No.', OBJ('rose')),
    line('o_rose_m', 'M', 'A rose for you. Well, it was here. To the small table, boss.', OBJ('rose')),
    line('o_shelf_s', 'S', 'A small table by the door. Dry and safe.', OBJ('shelf')),
    line('o_shelf_m', 'M', 'A little table. Even I can reach it.', OBJ('shelf')),
    line('o_roseVase_s', 'S', 'My storm rose. In the bar vase now. Still red.', OBJ('roseVase')),
    line('o_roseVase_m', 'M', 'A rose in the bar. Classy now.', OBJ('roseVase')),
    line('o_stormTentA_s', 'S', 'Liiv\'s tent. Pegged. Mostly.', OBJ('stormTentA')),
    line('o_stormTentA_m', 'M', 'Good tent. I hold it like a pro.', OBJ('stormTentA')),
    line('o_stormTentB_s', 'S', 'A tent for Charmie. Of course.', OBJ('stormTentB')),
    line('o_stormTentB_m', 'M', 'The dog has a tent. I had a car.', OBJ('stormTentB')),
    line('o_fallenM_s', 'S', 'The M from my sign. Rude, wind. Tomorrow.', OBJ('fallenM')),
    line('o_fallenM_m', 'M', 'An M. We fix the sign tomorrow.', OBJ('fallenM')),
    line('o_fallenP_s', 'S', 'The P. Flew all the way here. Tomorrow.', OBJ('fallenP')),
    line('o_fallenP_m', 'M', 'A P. Leave it. Tomorrow.', OBJ('fallenP')),
    line('o_fallenG_s', 'S', 'A G. Tomorrow I fix the sign.', OBJ('fallenG')),
    line('o_fallenG_m', 'M', 'A G! Tomorrow, boss. Promise.', OBJ('fallenG')),
    line('o_driftwood_s', 'S', 'Driftwood. The sea gives presents.', OBJ('driftwood')),
    line('o_driftwood_m', 'M', 'Wood! I could build a pier.', OBJ('driftwood')),
    line('o_daisy_s', 'S', 'A little daisy. It did not blow away.', OBJ('daisy')),
    line('o_daisy_m', 'M', 'Brave flower. Like you.', OBJ('daisy')),
    // the hidden flower
    line('flower4_pick', 'S', 'A daisy in the rain. Hiding. Mine.', { kind: 'sitspot', day: 4 }),
    // the camp's small moments
    line('amb4_bram', 'brambuska', 'No signal. No stream. Just rain.', { kind: 'ambient', day: 4 }),
    line('amb4_bram_s', 'S', 'Rain is a stream too. Listen.', { kind: 'ambient', day: 4 }),
    line('amb4_emma', 'emma', 'Rain on the sea. Shh. Sleepy time.', { kind: 'ambient', day: 4 }),
    line('amb4_cyc', 'cyclist', 'La bici è bagnata. Io anche.', { kind: 'ambient', day: 4, tags: ['lang:it'] }),
  ],
};
