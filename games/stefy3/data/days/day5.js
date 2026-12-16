/** day5.js - day 5 (The pier, outline-d5.md): the storm's branch to the woodpile, the pier from the driftwood, three lanterns, a quiet evening on the pier; the cyclamen rent */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 5 };
const STORY = { kind: 'story', needed: true, day: 5 };
const REACT = { kind: 'job', day: 5 };
const JOB = { kind: 'job', needed: true, day: 5 };
const WORK = { kind: 'work', day: 5 };
const GUEST = { kind: 'guest', day: 5 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 5 });

export const DAY5 = {
  day: 5,
  title: 'Day 5. The pier',
  minutes: 7,
  mostOpen: 5,
  flower: 'cyclamen',
  nickname: 'pusling',
  noneHint: 'h5_none',
  noneRecall: 'r5_none',
  guests: ['frenchGuest', 'ju'],
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  startTime: 'morning',
  // the pier evening: the porch's slow, soft tune (playtest 5, 5.7: peaceful)
  music: { morning: 'seaside', noon: 'seaside', day: 'seaside', dusk: 'night' },
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'r', 'n', 'h', 'talk', 'checkin', 'both'],
  // the rent (core/rent.js): the cyclamen he saved under the branch this morning; he goes back for it
  rent: { flower: 'cyclamen', name: 'cyclamen', spot: 'cyclamen', spotName: 'the cyclamen by the tall tree', ask: 'rent5_ask',
    give: ['rent5_give1', 'rent5_give2'], jar: 'rent5_jar', builds: ['cyclamenPicked'] },

  // the optional check-ins: the French guest's pitch by the sea (pitch 10), Ju's quiet one (pitch 1)
  pitches: [
    { id: 'pitch10', n: 10, pic: 'wave', word: 'mer', say: 'ci5_p10' },
    { id: 'pitch1', n: 1, pic: 'pine', word: 'quiet', say: 'ci5_p1' },
    { id: 'pitch2', n: 2, pic: 'flower', word: 'fiori', say: 'ci5_p2' },
  ],
  checkins: {
    frenchGuest: { job: 'jFr', wish: 'wave', ask: 'b5_french', best: 'ci5_fr_best', ok: 'ci5_fr_ok', tent: 1, lang: 'French' },
    ju: { job: 'jJu', wish: 'pine', ask: 'b5_ju_pitch', best: 'ci5_ju_best', ok: 'ci5_ju_ok', tent: 2 },
  },

  jobs: [
    // the storm's branch on the path by the tall pine: his (tall and heavy), dragged to the woodpile by the shed; under it, a cyclamen
    { id: 'jBranch', area: 'upper', need: 'branch', clue: 'weight', owner: 'M', ask: 'b5_open',
      steps: [{ who: 'M', kind: 'pair', thing: 'fallenBranch', place: 'woodpile', dur: 1.6,
        note: 'The storm\'s branch: under the tall tree. E on it, then E on the woodpile by the shed.' }],
      wrong: { S: true }, builds: ['woodpile'], done: 'j5b_done', hint: 'h5_branch', hintHeld: 'h5_branch_held', recall: 'r5_branch',
      recallHeld: 'r5_branch_held', talk: ['t5_branch'] },
    // the pier (Ju's ask; j24 opens the planks in map.js): the beam carried together, then his hammer from the cairn (day 2
    // left it there) nails it, and he leans the hammer by the shed (seen; it stays there)
    { id: 'j24', area: 'beach', need: 'driftwood', clue: 'weight', owner: 'T', ask: 'b5_ju',
      steps: [{ who: 'S', kind: 'carry', thing: 'beam', place: 'pier',
        note: 'The driftwood beam: on the beach. E on it (Mikkel takes his end), then Space on the pier.' },
      { who: 'M', kind: 'pair', thing: 'sledgehammer', place: 'pier', dur: 2, hint: 'h5_pier2',
        note: 'The sledgehammer: at the cairn on the beach. E on it, then E on the pier.' },
      { who: 'M', kind: 'pair', thing: 'sledgehammer', place: 'shed', dur: 1, hint: 'h5_pier3',
        note: 'The sledgehammer: at the pier. E on it, then E on the tool shed.' }],
      wrong: {}, builds: ['pier'], done: 'j5p_done', hint: 'h5_pier', recall: 'r5_pier', talk: ['t5_pier'] },
    // three lanterns from the reception counter, one at a time, onto the low posts by the pier; then he lights them (tall)
    { id: 'j28', area: 'beach', need: 'lantern', clue: 'hand', owner: 'T', ask: 'b5_ju', anyOrder: true,
      steps: [1, 2, 3].map(n => ({ who: 'S', kind: 'pair', thing: 'lantern' + n, place: 'lanterns',
        note: 'A lantern: on the reception counter. Space on it, then Space on the lantern posts by the pier.' })).concat([
        { who: 'M', kind: 'use', place: 'lanterns', dur: 1.5, last: true, note: 'The lantern posts: by the pier. E on them: Mikkel lights them.' }]),
      wrong: {}, builds: ['lanternsLit'], done: 'j5l_done', hint: 'h5_lanterns', recall: 'r5_lanterns', talk: ['t5_lanterns'] },
    // optional: the French guest's pitch (pitch 10, nearest the sea, is her heart)
    { id: 'jFr', area: 'reception', guest: 'frenchGuest', need: 'Talk', clue: 'talk', owner: 'S', optional: true,
      steps: [{ who: 'S', kind: 'checkin', place: 'frenchGuest', dur: 2, note: 'The French guest: at reception. Space on her, then pick her pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h5_fr', recall: 'r5_fr', talk: ['t5_fr'] },
    // optional: Ju's pitch (pitch 1, quiet for streaming, is her heart)
    { id: 'jJu', area: 'reception', guest: 'ju', need: 'Talk', clue: 'talk', owner: 'S', optional: true,
      steps: [{ who: 'S', kind: 'checkin', place: 'ju', dur: 2, note: 'Ju: at reception. Space on her, then pick her pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h5_ju', recall: 'r5_ju', talk: ['t5_ju'] },
  ],

  beats: [
    { id: 'morning', on: { start: true }, say: ['b5_beach', 'b5_open', 'b5_open_m'], exchange: true, open: ['jBranch'] },
    // Ju walks in: the sunset from the sea tonight; she waits at the desk for a pitch
    { id: 'ju', on: { after: 'morning', read: true }, spawn: ['ju'], say: ['b5_ju', 'b5_ju_s', 'b5_ju_m'], exchange: true,
      open: ['j24', 'j28', 'jJu'], keyHint: 'eCarry' },
    { id: 'french', on: { job: 'jBranch', after: 'ju' }, spawn: ['frenchGuest'], say: ['b5_french'], open: ['jFr'] },
    // the lanterns lit: the evening falls, everyone walks out to the pier, jellies glow in the sea below (core/day5.js;
    // playtest 5, 5.7: a peaceful moonlit evening, in place of game night and its card)
    { id: 'evening', on: { jobs: ['jBranch', 'j24', 'j28'] }, afterRent: true, time: 'dusk', say: ['b5_game'] },
    // the dusk falls once she is down on the beach with them (her line is about the sea below the pier)
    { id: 'dusk', on: { after: 'evening', read: true, wait: 8, area: 'beach' }, dusk: true },
  ],

  instead: { b5_ju: 'b5_ju_r' },

  moments: {
    b5_open: { done: 'jBranch' },
    b5_open_m: { held: 'fallenBranch', done: 'jBranch' },
    b5_ju: { done: ['j24', 'j28'] },
    b5_ju_r: { done: ['j24', 'j28'] },
    b5_ju_s: { done: ['j24', 'j28'] },
    b5_ju_m: { underWay: 'j24' },
    b5_french: { underWay: 'jFr' },
    h5_branch: { held: 'fallenBranch' },
    h5_pier: { held: 'beam' },
  },

  // her quiet line on the pier as the dusk starts (playtest 5, 5.7)
  duskStart: 'b5_jelly',

  pan: [
    { add: 'woodpile', obj: 'woodpile', say: 'p5_woodpile' },
    { add: 'pier', obj: 'pier', say: 'p5_pier' },
    { add: 'lanternsLit', obj: 'lanterns', say: 'p5_lanterns' },
    { add: 'jar', obj: 'jar', say: 'p5_jar' },
  ],
  guestbook: 'gb5_caption',
  guestbookFlowers: 'gb5_flowers',
  duskLine: 'b5_porch',
  porch: ['po5_m', 'po5_s'],

  ambient: [
    // playtest 4 (voice pass): a quiet camp, at most three moments a day, each earned by a deed of hers
    { id: 'amb5_ju', since: 'j24', reply: 'amb5_ju_s' },
    ...OVERHEARD_AMBIENT[5],
  ],

  lines: [
    // the morning after the storm
    line('b5_beach', 'S', 'The storm emptied the sea onto my beach.', STORY),
    line('b5_open', 'S', 'And a branch in my camp. My camp!', STORY),
    line('b5_open_m', 'M', 'Tall and heavy. Mine. As usual.', STORY),
    line('b5_ju', 'ju', 'Sunset from the sea? We need a pier. And light.', STORY),
    line('b5_ju_r', 'ju', 'Sunset from the pier! Still need light.', STORY),
    line('b5_ju_s', 'S', 'A pier from my driftwood. And lanterns.', STORY),
    line('b5_ju_m', 'M', 'For two. My end, your glory.', STORY),
    line('b5_french', 'frenchGuest', 'Bonjour! Une vue sur la mer?', { ...STORY, tags: ['lang:fr'] }),
    line('b5_ju_pitch', 'ju', 'Somewhere quiet? I stream later.', { ...GUEST, needed: true }),
    // the jobs' ends
    line('j5b_done', 'M', 'Branch moved. Cyclamen saved.', JOB),
    line('j5p_done', 'ju', 'Bad wifi. Great vibes.', REACT),
    line('j5l_done', 'S', 'Lit. My beach has a living room.', REACT),
    line('b5_game', 'S', 'The pier is lit. Come, everyone.', STORY),
    line('b5_jelly', 'S', 'Look. The sea has lanterns too.', { ...STORY, tags: ['sweet'] }),
    // the rent: the cyclamen he saved this morning
    line('rent5_ask', 'M', 'Pusling. Rent. I saved one this morning.', STORY),
    line('rent5_give1', 'M', 'For R.E.P.O. nights. You scream first.', STORY),
    line('rent5_give2', 'S', 'I scream STRATEGICALLY.', STORY),
    line('rent5_jar', 'S', 'Five. The jar\'s greedy.', STORY),
    // the check-ins (optional): her word for each pitch, their answers
    line('ci5_p10', 'S', 'Pitch 10. Nearest the sea.', JOB),
    line('ci5_p1', 'S', 'Pitch 1. Quiet, under the trees.', REACT),
    line('ci5_p2', 'S', 'Pitch 2. Between the flowers.', REACT),
    line('ci5_fr_best', 'frenchGuest', 'La mer! Parfait. Merci!', { ...JOB, tags: ['lang:fr'] }),
    line('ci5_fr_ok', 'frenchGuest', 'Merci! C\'est bien.', { ...REACT, tags: ['lang:fr'] }),
    line('ci5_ju_best', 'ju', 'Quiet. Chat will love it.', JOB),
    line('ci5_ju_ok', 'ju', 'Fine! I stream anyway.', REACT),
    // the carry, his far end, the beam put down
    line('w5_solo', 'S', 'Too heavy alone. E: Mikkel, your end.', WORK),
    line('w5_far', 'S', 'Mikkel! Other end, please.', WORK),
    line('w5_down', 'S', 'Down for a rest. It goes to the pier.', WORK),
    line('w5_beam_down', 'S', 'The beam is in. Hammer, staff.', WORK),
    line('w_carry_fallenBranch', 'M', 'Heavy. Smells like storm.', WORK),
    line('w5_nailed', 'M', 'Nailed. Every nail. Still two thumbs.', WORK),
    // the dusk, the book, the porch
    line('p5_woodpile', 'S', 'The branch. Firewood now.', { kind: 'story', ...N }),
    line('p5_pier', 'S', 'Our pier. From storm wood.', { kind: 'story', ...N }),
    line('p5_lanterns', 'S', 'Three lanterns. Jellies under them.', { kind: 'story', ...N }),
    line('p5_jar', 'S', 'Five flowers in my jar.', { kind: 'story', ...N }),
    line('gb5_caption', 'S', 'Day 5. Jellies under our pier.', { kind: 'postcard', ...N }),
    line('gb5_flowers', 'S', 'A cyclamen. Rent, day five.', { kind: 'postcard', day: 5 }),
    line('b5_porch', 'M', 'Porch, boss? Or five more minutes out here.', STORY),
    line('po5_m', 'M', 'Godnat, pusling.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po5_s', 'S', 'We did good today. Don\'t tell anyone.', { kind: 'porch', ...N, tags: ['us'] }),
    // H and R with nothing open
    line('h5_none', 'M', 'Nothing open, boss. The pier tonight.', WORK),
    line('r5_none', 'S', 'No jobs right now. Then: the pier.', WORK),
    // Hints: Mikkel names the place
    line('h5_branch', 'M', '...the branch, under the tall tree?', WORK),
    line('h5_branch_held', 'M', '...that branch, to the woodpile by the shed?', WORK),
    line('h5_pier', 'M', '...the driftwood beam, on the beach?', WORK),
    line('h5_pier2', 'M', '...the sledgehammer, by the cairn? The beam wants nails.', WORK),
    line('h5_pier3', 'M', '...the sledgehammer, back to the tool shed?', WORK),
    line('h5_lanterns', 'M', '...the lanterns, on the reception counter?', WORK),
    line('h5_fr', 'M', '...the French guest, at reception?', WORK),
    line('h5_ju', 'M', '...Ju, at reception? A pitch.', WORK),
    // R: what was the job again (her words)
    line('r5_branch', 'S', 'The storm\'s branch lies in my camp.', WORK),
    line('r5_branch_held', 'S', 'The branch goes on the woodpile.', WORK),
    line('r5_pier', 'S', 'Ju wants the sunset from the sea. A pier.', WORK),
    line('r5_lanterns', 'S', 'Ju needs light. Three lanterns, by the pier.', WORK),
    line('r5_fr', 'S', 'The French guest wants the sea.', WORK),
    line('r5_ju', 'S', 'Ju wants a quiet pitch.', WORK),
    // Space on Mikkel
    line('t5_branch', 'M', 'That branch has my name on it. Not literally.', WORK),
    line('t5_pier', 'M', 'The beam: together. The hammer: mine.', WORK),
    line('t5_lanterns', 'M', 'You hang them. I light them. Tall job.', WORK),
    line('t5_fr', 'M', 'My French is "oui oui baguette". Yours, boss.', WORK),
    line('t5_ju', 'M', 'Ju is yours. I only know her chat.', WORK),
    // the guests: Space on them
    line('frenchGuest_chat_wait', 'frenchGuest', 'Une vue sur la mer, s\'il vous plait?', { ...GUEST, obj: 'frenchGuest', until: 'jFr' }),
    line('frenchGuest_chat', 'frenchGuest', 'Your camp is tres charmant. Wet, but charmant.', { ...GUEST, obj: 'frenchGuest', since: 'jFr' }),
    line('ju_chat_wait', 'ju', 'A quiet pitch, then the sunset!', { ...GUEST, obj: 'ju', until: 'jJu' }),
    line('ju_chat', 'ju', 'Wifi password? I stream the sunset. Important.', { ...GUEST, obj: 'ju', since: 'jJu' }),
    line('emma_chat_d5', 'emma', 'The sea is calm again. Sleepy waves.', { ...GUEST, obj: 'emma' }),
    line('cyclist_chat_d5', 'cyclist', 'Dopo la tempesta, il sole!', { ...GUEST, obj: 'cyclist', tags: ['lang:it'] }),
    // the day's things and places (Space and E)
    line('o5_fallenBranch_s', 'S', 'A whole branch in my camp. Rude, storm.', OBJ('fallenBranch')),
    line('o5_fallenBranch_m', 'M', 'Tall and heavy. My department.', OBJ('fallenBranch')),
    line('o5_woodpile_s', 'S', 'The woodpile. Bigger after a storm.', OBJ('woodpile')),
    line('o5_woodpile_m', 'M', 'Good wood. Firewood for a winter Italy doesn\'t have.', OBJ('woodpile')),
    line('o5_cyclamen_s', 'S', 'A cyclamen. Under a branch all night. Tough.', OBJ('cyclamen')),
    line('o5_cyclamen_m', 'M', 'Small and pink and stubborn. Like someone.', OBJ('cyclamen')),
    line('o5_beam_s', 'S', 'The storm\'s driftwood. A pier spine.', OBJ('beam')),
    line('o5_beam_m', 'M', 'Heavy. For two. Like a sofa.', OBJ('beam')),
    line('o5_pier_s', 'S', 'Our pier. From the storm\'s wood.', OBJ('pier')),
    line('o5_pier_m', 'M', 'I built that. Well, I hit it. Proud.', OBJ('pier')),
    line('o5_lanterns_s', 'S', 'Posts for lanterns. My beach needs mood lighting.', OBJ('lanterns')),
    line('o5_lanterns_m', 'M', 'Lanterns. Moths will love us.', OBJ('lanterns')),
    ...[1, 2, 3].flatMap(n => [line(`o5_lantern${n}_s`, 'S', 'A lantern. Careful. It\'s the pretty one.', OBJ('lantern' + n)),
      line(`o5_lantern${n}_m`, 'M', 'Glass. Your hands, boss.', OBJ('lantern' + n))]),
    line('o5_sledgehammer_s', 'S', 'His hammer. Where he left it. On day two.', OBJ('sledgehammer')),
    line('o5_sledgehammer_m', 'M', 'My hammer. I said I\'d come back for it.', OBJ('sledgehammer')),
    // the camp's small moments
    line('amb5_ju', 'ju', 'Chat says the sea glows here at night. Does it?', { kind: 'ambient', day: 5 }),
    line('amb5_ju_s', 'S', 'Wait and see. No spoilers.', { kind: 'ambient', day: 5 }),
    line('amb5_emma', 'emma', 'No storm tonight. I can hear the waves again.', { kind: 'ambient', day: 5 }),
    line('amb5_sand', 'M', 'I wrote ARE U FREE in the sand. The sea ate it.', { kind: 'ambient', day: 5 }),
  ],
};
