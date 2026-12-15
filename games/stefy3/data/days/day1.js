/** day1.js - day 1 (Opening day, outline-d1.md): the C, Emma's pole, her tent by the sea and her chair, the rent (an oleander); the cyclist optional */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 1 };
const STORY = { kind: 'story', needed: true, day: 1 };
const JOB = { kind: 'job', needed: true, day: 1 };
// a job's done reaction is flavour (not needed to progress): it shows, unless a backlog passes it (pacing.js)
const REACT = { kind: 'job', day: 1 };

export const DAY1 = {
  day: 1,
  title: 'Day 1. Opening day',
  minutes: 8,
  mostOpen: 2,
  flower: 'oleander',
  nickname: 'smukke',
  signLetter: 'C',
  guests: ['emma', 'cyclist'],
  // the string lights and the shower work from the morning (their jobs are cut)
  startBuilt: ['lightsUp', 'showerFixed'],
  // N works once Mikkel has said to write it down (core/game.js notebookTaught)
  notebookAfter: 'chair',
  // the rent (core/rent.js): after Emma sits by the sea he waits at the oleander and gives the first flower
  rent: { flower: 'oleander', name: 'oleander', spot: 'hedge', spotName: 'the oleander hedge', ask: 'rent1_ask',
    give: ['rent1_give1', 'rent1_give2'], jar: 'rent1_jar' },

  // the optional check-in (core/checkin.js): the cyclist's pitch by picture; pitch 11 by the gate is his (his heart)
  pitches: [
    { id: 'pitch11', n: 11, pic: 'sign', word: 'strada', say: 'ci1_p11' },
    { id: 'pitch1', n: 1, pic: 'pine', word: 'ombra', say: 'ci1_p1' },
    { id: 'pitch2', n: 2, pic: 'flower', word: 'fiori', say: 'ci1_p2' },
  ],
  checkins: {
    cyclist: { job: 'j5', wish: 'sign', ask: 'b_cyclist', best: 'ci1_cyc_best', ok: 'ci1_cyc_ok', tent: 1, lang: 'Italian' },
  },

  jobs: [
    { id: 'j1', area: 'gate', need: 'C', clue: 'hand', owner: 'S', ask: 'b_whereC',
      steps: [{ who: 'S', kind: 'pair', thing: 'letterC', place: 'sign', note: 'The C: on the path by the gate. Space on it, then Space on the sign.' }],
      wrong: {}, builds: ['signC'], hint: 'h_j1', hintHeld: 'h_j1_held', recallHeld: 'r_j1_held', done: 'j1_done', recall: 'r_j1' },
    { id: 'j3', area: 'upper', guest: 'emma', need: 'Pine', clue: 'up', owner: 'M', ask: 'b_emma',
      steps: [{ who: 'M', kind: 'pair', thing: 'ladder', place: 'pine', dur: 1.6,
        note: 'The ladder: by the shed, past reception. E on it, then E on the pine.' }], wrong: { S: true }, builds: [],
      hint: 'h_j3', hintHeld: 'h_j3_held', recallHeld: 'r_j3_held', done: 'j3_done', recall: 'r_j3', talk: ['t_j3_1', 't_j3_2', 't_j3_3'] },
    // Emma's chair: hers to carry over (held up), to Emma wherever she is (by the pine, or at the cove once the tent is up);
    // `elsewhere`: what each says when the chair is put somewhere else
    { id: 'jChair', area: 'upper', guest: 'emma', need: 'Chair', clue: 'hand', owner: 'S',
      steps: [{ who: 'S', kind: 'pair', thing: 'chair', place: 'emma', dur: 1.2, note: 'Emma\'s chair: by the tap. Space on it, then Space on Emma.' }],
      wrong: {}, builds: [], hint: 'h_chair', hintHeld: 'h_chair_held', recallHeld: 'r_chair_held', recall: 'r_chair', elsewhere: { M: 'w_chair_m', S: 'w_chair_s' } },
    // her tent by the sea: placing it on the cove pitch places Emma there (her heart); the sea itself is a refusal
    { id: 'j4', area: 'cove', guest: 'emma', need: 'Tent', clue: 'weight', owner: 'M', ask: 'b_chair', places: 'emma',
      steps: [{ who: 'M', kind: 'pair', thing: 'tent', place: 'covePitch', dur: 1.6,
        note: 'Emma\'s tent bag: by the pine. E on it, then E on the cove pitch by the sea.' }],
      wrong: { pairs: [{ thing: 'tent', place: 'sea', refuse: 'w_tent_sea' }] }, builds: ['emmaTent'], hint: 'h_j4', hintHeld: 'h_j4_held',
      recallHeld: 'r_j4_held', done: 'j4_done', recall: 'r_j4', talk: ['t_j4_1', 't_j4_2', 't_j4_3'] },
    // optional: the cyclist's check-in (any pitch; pitch 11 by the gate is the one he asks for)
    { id: 'j5', area: 'reception', guest: 'cyclist', need: 'Talk', clue: 'talk', owner: 'S', optional: true, ask: 'b_cyclist',
      steps: [{ who: 'S', kind: 'checkin', place: 'cyclist', dur: 2, note: 'The cyclist: at reception. Space on him, then pick his pitch.' }],
      wrong: { M: true }, builds: [], hint: 'h_j5', done: 'j5_done', recall: 'r_j5', talk: ['t_j5_1', 't_j5_2', 't_j5_3'] },
  ],

  // Beats: `on` is when it fires; `say` lines in order (a job's done line is said by the job); `open` jobs; `spawn` people;
  // `keyHint` in-world key hints; `show` things. `on.unless`: never after that beat. `exchange`: its lines are one
  // conversation (an opener and its reply about one thing), dropped together when its moment passes; as a list, only those.
  beats: [
    { id: 'arrive', on: { start: true }, say: ['b_arrive', 'b_whereC'], exchange: true, open: ['j1'], keyHint: 'move' },
    { id: 'reception', on: { job: 'j1' } },
    // on events, not timers (Mikkel, 3 Dec): the phone rings as she walks into reception; he turns up once she said it
    { id: 'phone', on: { after: 'reception', area: 'reception' }, sfx: 'phone', say: ['b_phone'] },
    // her rules, the rent, and his pot set down on the porch ("Don't touch. Day seven.")
    { id: 'mikkel', on: { after: 'phone', read: true }, spawn: ['mikkel'], show: ['fmnPot'],
      say: ['b_mikkel', 'b_hired', 'b_rules', 'b_boss', 'b_rent', 'b_rent_m', 'b_pot'], exchange: true },
    // Emma walks in through the gate with her tent bag and her chair (core/day1.js sets them down by the pine)
    { id: 'emma', on: { after: 'mikkel', read: true }, spawn: ['emma'], say: ['b_emma'], exchange: true, open: ['j3'] },
    // her ladder line follows Emma's ask once it is said, never before it (blind D9-full-01: it came with Emma off screen)
    { id: 'ladder', on: { after: 'emma', read: true }, say: ['b_ladder'] },
    // her double ask: two jobs, either order; Mikkel teaches the notebook ("Write it down, boss." N opens it)
    { id: 'chair', exchange: true, on: { job: 'j3' }, say: ['b_chair', 'b_note'], open: ['jChair', 'j4'], keyHint: 'r' },
    // the cyclist rides in after the tent (optional); his word on the guest rule
    { id: 'cyclist', on: { job: 'j4' }, spawn: ['cyclist'], say: ['b_cyclist', 'b_cyclist_m'], exchange: true, open: ['j5'] },
    // the day's last job done: the rent comes before the dusk (core/rent.js holds this beat until the flower is in the jar)
    { id: 'dusk', on: { jobs: ['jChair', 'j4'] }, dusk: true },
  ],

  // A guest's request dropped unshown because the player already started its job: the short line said in its place (its
  // reply, Stefy's answer, goes with the request; none at all once the job is done or the short line's moment is over).
  instead: { b_emma: 'b_emma_r', b_chair: 'b_chair_r' },

  // When a line's moment is over (game.js momentOver): `held` its thing is in someone's hands, `underWay` its job is under
  // way, `done` its jobs are done. A line up then closes; one still waiting is dropped, never shown late (4 Dec).
  moments: {
    b_whereC: { held: 'letterC', done: 'j1' },
    b_emma: { done: 'j3' },
    b_ladder: { held: 'ladder', underWay: 'j3' },
    b_chair: { done: ['jChair', 'j4'] },
    b_note: { done: ['jChair', 'j4'] },
    b_emma_r: { done: 'j3' },
    b_chair_r: { underWay: 'j4' },
    b_cyclist: { underWay: 'j5' },
    b_cyclist_m: { underWay: 'j5' },
    j1_pick: { done: 'j1' },
    h_j1: { held: 'letterC' },
    h_j3: { held: 'ladder' },
    h_chair: { held: 'chair' },
    h_j4: { held: 'tent' },
  },

  // The dusk pan: one stop per map addition, each with her caption (M1).
  pan: [
    { add: 'signC', obj: 'sign', say: 'p_sign' },
    { add: 'emmaTent', zone: 'covePitch', say: 'p_tent' },
    { add: 'jar', obj: 'jar', say: 'p_jar' },
  ],
  guestbook: 'gb_caption',
  guestbookFlowers: 'gb_flowers',
  duskLine: 'b_porch',
  porch: ['po_m', 'po_s'],

  // Small moments of a quiet camp (game.js `_ambient`): each once, on the moment it fits (the beat `after` fires, the job
  // `since` gets done, she walks into `area`), said at the first quiet bubble soon after, else let go until it fits again;
  // the speaker on screen, never on a timer; `reply` answers it.
  ambient: [
    // playtest 4 (voice pass): a quiet camp, at most three moments a day, each earned by a deed of hers
    { id: 'amb_hum', since: 'j1' },
    { id: 'amb_emma', area: 'cove', since: 'j4' },
    ...OVERHEARD_AMBIENT[1],
  ],

  lines: [
    // her rules and the rent (outline-d1: staff pays rent, one flower a day), and his pot for day seven
    line('b_rent', 'S', 'And staff pays rent. One flower a day.', STORY),
    line('b_rent_m', 'M', 'Flowers as rent. I\'m rich. Lucky you.', STORY),
    line('b_pot', 'M', 'And this pot is mine. Empty till day seven. Don\'t touch.', STORY),
    line('b_note', 'M', 'Two things. Write it down, boss.', STORY),
    line('w_tent_sea', 'M', 'Emma swims, boss. She doesn\'t sleep in it.', { kind: 'refusal', day: 1 }),
    // the rent: he waits at the oleander, she takes it, the jar on the counter
    line('rent1_ask', 'M', 'Boss. Rent\'s due. Come, come.', STORY),
    line('rent1_give1', 'M', 'We met on Emma\'s stream. Now Emma\'s on your camp.', STORY),
    line('rent1_give2', 'S', 'Everything is Emma\'s fault.', STORY),
    line('rent1_jar', 'S', 'One. The jar wants more.', STORY),
    line('p_jar', 'S', 'One flower in my jar.', { kind: 'story', ...N }),
    // the cyclist's check-in (optional): her word for each pitch, his answer (one pitch's line is said in a play)
    line('ci1_p11', 'S', 'Piazzola 11, vicino alla strada.', { ...JOB, tags: ['lang:it'] }),
    line('ci1_p1', 'S', 'Piazzola 1, all\'ombra.', { ...REACT, tags: ['lang:it'] }),
    line('ci1_p2', 'S', 'Piazzola 2, tra i fiori.', { ...REACT, tags: ['lang:it'] }),
    line('ci1_cyc_best', 'cyclist', 'Perfetto! Alle sei sono via.', { ...JOB, tags: ['lang:it'] }),
    line('ci1_cyc_ok', 'cyclist', 'Va bene. Grazie!', { ...REACT, tags: ['lang:it'] }),
    line('b_arrive', 'S', 'Campeggio Gara. My own camp. Finally.', STORY),
    line('b_whereC', 'S', 'Wait. Where is my C?', STORY),
    line('j1_pick', 'S', 'Got you, C. Dirt bølle.', JOB),
    line('j1_done', 'S', 'My camp. My rules.', JOB),
    line('b_phone', 'S', 'Pronto? ...Staff? Since when?', STORY),
    line('b_mikkel', 'M', 'Your new staff! I work for carbonara.', STORY),
    line('b_hired', 'S', 'Hired. You\'re fired the first time you mess up.', { ...STORY, needed: false, tags: ['sure', 'joke:fired'] }),
    line('b_rules', 'S', 'Rules, staff. You do tall and heavy. I do guests and small stuff.', STORY),
    line('b_boss', 'M', 'And you\'re the boss?', STORY),
    // always said (`sure`), outside the day's needed-text budget like b_hired
    line('b_emma', 'emma', 'Hi Stefy! My tent pole is stuck in the pine.', STORY),
    line('b_emma_r', 'emma', 'Oh, the ladder! My pole is stuck up in the pine.', STORY),
    line('b_ladder', 'S', 'A ladder, Mikkel. You\'re tall, not pine tall.', STORY),
    line('j3_done', 'emma', 'My pole! Thank you!', REACT),
    line('b_chair', 'emma', 'Can my tent go by the sea? And my chair?', STORY),
    line('b_chair_r', 'emma', 'My tent by the sea, please? And my chair?', STORY),
    line('j4_done', 'emma', 'By the sea! Perfect.', REACT),
    line('b_cyclist', 'cyclist', 'Salve! Vicino alla strada? Parto alle sei.', { ...STORY, tags: ['lang:it'] }),
    line('b_cyclist_m', 'M', 'Yours, Stefy. My Italian scares Italians.', STORY),
    line('j5_done', 'S', 'Checked in. Very professional of me.', REACT),
    line('b_bushes', 'S', 'Bushes. Not through there yet.', { kind: 'hint', day: 1, until: 'j1' }),
    line('b_dusk', 'S', 'Lights on. Look at my camp.', STORY),
    line('p_sign', 'S', 'The C is back.', { kind: 'story', ...N }),
    line('p_tent', 'S', 'Emma\'s tent, by the sea.', { kind: 'story', ...N }),
    line('gb_caption', 'S', 'Day 1. Emma by the sea.', { kind: 'postcard', ...N }),
    line('gb_flowers', 'S', 'An oleander. Rent, day one.', { kind: 'postcard', day: 1 }),
    line('b_porch', 'M', 'We survived day one, boss. Come sit?', STORY),
    line('po_m', 'M', 'Godnat, smukke.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po_s', 'S', 'Don\'t \'smukke\' me. I\'m your boss. ...Godnat.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // Hints: Mikkel names the area (not needed: optional help).
    line('h_j1', 'M', '...the C. Somewhere by the gate?', { kind: 'work', day: 1 }),
    line('h_j3', 'M', '...the ladder, by the shed?', { kind: 'work', day: 1 }),
    line('h_chair', 'M', '...Emma\'s chair, to Emma?', { kind: 'work', day: 1 }),
    line('h_j4', 'M', '...Emma\'s tent, to the cove?', { kind: 'work', day: 1 }),
    line('h_j5', 'M', '...the cyclist, at reception?', { kind: 'work', day: 1 }),
    line('h_j1_held', 'M', '...that C, onto the sign?', { kind: 'work', day: 1 }),
    line('h_j3_held', 'M', '...that ladder, to the pine?', { kind: 'work', day: 1 }),
    line('h_chair_held', 'M', '...that chair, right next to Emma?', { kind: 'work', day: 1 }),
    line('h_j4_held', 'M', '...that tent, to the cove pitch?', { kind: 'work', day: 1 }),
    // R: what was the job again (her own words; the last one says it is the last)
    line('r_j1', 'S', 'My sign lost its C. Where did it go?', { kind: 'work', day: 1 }),
    line('r_j3', 'S', 'Emma\'s tent pole is stuck in the pine.', { kind: 'work', day: 1 }),
    line('r_chair', 'S', 'Emma wants her chair, right next to her.', { kind: 'work', day: 1 }),
    // R with the job's thing already in hand: where it goes, in her words
    line('r_j1_held', 'S', 'That C goes back on my sign.', { kind: 'work', day: 1 }),
    line('r_j3_held', 'S', 'The ladder, to the pine. Emma\'s pole.', { kind: 'work', day: 1 }),
    line('r_chair_held', 'S', 'The chair goes right next to Emma.', { kind: 'work', day: 1 }),
    line('r_j4_held', 'S', 'Emma\'s tent goes to the cove pitch.', { kind: 'work', day: 1 }),
    line('r_j4', 'S', 'Emma\'s tent goes down to the cove pitch.', { kind: 'work', day: 1 }),
    line('r_j5', 'S', 'The cyclist wants a pitch by the road.', { kind: 'work', day: 1 }),
    // Space on Mikkel: a hint for the job nearest to her, and a little Mikkel
    line('t_j3_1', 'M', 'That pine is taller than me. I didn\'t know that was allowed.', { kind: 'work', day: 1 }),
    line('t_j3_2', 'M', 'I could climb it. I could also not. I choose not.', { kind: 'work', day: 1 }),
    line('t_j3_3', 'M', 'That pine is too tall even for me. Ladder, boss?', { kind: 'work', day: 1 }),
    line('t_j4_1', 'M', 'Emma\'s tent, to the pitch by the sea. Not IN the sea.', { kind: 'work', day: 1 }),
    line('t_j4_2', 'M', 'Emma wants waves. I want a crane.', { kind: 'work', day: 1 }),
    line('t_j4_3', 'M', 'Tent to the cove. If it floats away, that\'s on you, boss.', { kind: 'work', day: 1 }),
    line('t_j5_1', 'M', 'Your Italian beats mine. Mine beats nobody.', { kind: 'work', day: 1 }),
    line('t_j5_2', 'M', 'I\'ll smile at him. Smiling is international.', { kind: 'work', day: 1 }),
    line('t_j5_3', 'M', 'You talk to the cyclist. I\'ll smile from here.', { kind: 'work', day: 1 }),
    // Space on a guest: what she says fits how far her own jobs are
    line('emma_chat_pole', 'emma', 'My pole is still up the pine!', { kind: 'guest', day: 1, obj: 'emma', until: 'j3' }),
    line('emma_chat_sea', 'emma', 'By the sea, please. I want to fall asleep to waves.', { kind: 'guest', day: 1, obj: 'emma', since: 'j3', until: 'j4' }),
    line('emma_chat', 'emma', 'Waves, sun, and no chat asking me to play.', { kind: 'guest', day: 1, obj: 'emma', since: 'j4' }),
    line('cyc_chat', 'cyclist', 'Bella giornata!', { kind: 'guest', day: 1, obj: 'cyclist', tags: ['lang:it'] }),
    line('cyc_chat2', 'cyclist', 'Vicino alla strada. Perfetto!', { kind: 'guest', day: 1, obj: 'cyclist', since: 'at:cyclist:pitch11', tags: ['lang:it'] }),
  line('cyc_chat2_ok', 'cyclist', 'Va bene qui. Grazie, capo.', { kind: 'guest', day: 1, obj: 'cyclist', since: 'j5', until: 'at:cyclist:pitch11', tags: ['lang:it'] }),
    line('sit_1', 'S', 'Shade. Nobody needs me for five minutes.', { kind: 'sitspot', day: 1, area: 'oleander' }),
    line('sit_2', 'M', 'I\'ll hold the fort, boss.', { kind: 'sitspot', day: 1, area: 'oleander' }),
    // His word on the way with a job's thing (once each), and the camp's small moments (ambient, above).
    line('w_carry_ladder', 'M', 'Ladder coming through! Mind your heads.', { kind: 'work', day: 1 }),
    line('w_carry_tent', 'M', 'Heavy. Fine. I\'m fine. I\'m Danish, we carry things.', { kind: 'work', day: 1 }),
    // the chair put anywhere but by Emma
    line('w_chair_m', 'M', 'The chair goes to Emma, boss. Wherever she is.', { kind: 'work', day: 1 }),
    line('w_chair_s', 'S', 'No, the chair goes right next to Emma.', { kind: 'work', day: 1 }),
    line('amb_hum', 'M', 'Hm hm hmm... carbonara... no cream... hm hm.', { kind: 'ambient', day: 1, tags: ['joke:carbonara'] }),
    line('amb_duckie', 'M', 'Duckie is watching me work. I feel judged.', { kind: 'ambient', day: 1, area: 'reception' }),
    line('amb_gull', 'S', 'A seagull is staring at me. Not today, bird.', { kind: 'ambient', day: 1 }),
    line('amb_sea', 'S', 'Listen. Waves. My camp has a sea. Fancy.', { kind: 'ambient', day: 1, area: 'cove' }),
    line('amb_first', 'M', 'Godmorgen, boss! I woke up first.', { kind: 'ambient', day: 1, tags: ['joke:first'] }),
    line('amb_first_s', 'S', 'You were NOT first. !impissed', { kind: 'ambient', day: 1, tags: ['joke:impissed', 'mean'] }),
    line('amb_emma', 'emma', 'My tent by the sea. Stefy, I\'m never leaving.', { kind: 'ambient', day: 1 }),
    line('amb_cyc', 'cyclist', 'Che pace... bellissimo.', { kind: 'ambient', day: 1, tags: ['lang:it'] }),
  ],
};
