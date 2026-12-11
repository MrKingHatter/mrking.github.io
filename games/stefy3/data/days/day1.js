/** day1.js - day 1 (Opening, about 8 min): the script beat by beat (gate 2 §3), its 6 jobs (gate 4b), the dusk and the porch */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 1 };
const STORY = { kind: 'story', needed: true, day: 1 };
const JOB = { kind: 'job', needed: true, day: 1 };
// a job's done reaction is flavour (not needed to progress): it shows, unless a backlog passes it (pacing.js)
const REACT = { kind: 'job', day: 1 };

export const DAY1 = {
  day: 1,
  minutes: 8,
  combo: 1,
  mostOpen: 2,
  flower: 'tulip',
  nickname: 'smukke',
  signLetter: 'C',
  hiddenFlower: 'flower',
  guests: ['emma', 'cyclist'],

  jobs: [
    { id: 'j1', area: 'gate', need: 'C', clue: 'hand', owner: 'S', steps: [{ who: 'S', kind: 'pair', thing: 'letterC', place: 'sign' }],
      wrong: {}, builds: ['signC'], hint: 'h_j1', hintHeld: 'h_j1_held', recallHeld: 'r_j1_held', done: 'j1_done', recall: 'r_j1' },
    { id: 'j2', area: 'reception', need: 'Lights', clue: 'up', owner: 'M', steps: [{ who: 'M', kind: 'use', place: 'lights', dur: 1.6 }],
      wrong: { S: 'wrapped' }, builds: ['lightsUp'], hint: 'h_j2', done: 'j2_done', recall: 'r_j2', talk: ['t_j2_1', 't_j2_2', 't_j2_3'] },
    { id: 'j3', area: 'upper', guest: 'emma', need: 'Pine', clue: 'up', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'ladder', place: 'pine', dur: 1.6 }], wrong: { S: 'stuckPine' }, builds: [],
      hint: 'h_j3', hintHeld: 'h_j3_held', recallHeld: 'r_j3_held', done: 'j3_done', recall: 'r_j3', talk: ['t_j3_1', 't_j3_2', 't_j3_3'] },
    // Emma's chair: required (Mikkel, 3 Dec), no change of mind; his to bring, though she may carry it over herself. It goes
    // to Emma wherever she is (by the pine, or at the cove once her tent is up), before or after the tent (4 Dec);
    // `elsewhere`: what each says when the chair is put somewhere else
    { id: 'jChair', area: 'upper', guest: 'emma', need: 'Chair', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'chair', place: 'emma', dur: 1.2 }], wrong: {}, builds: [],
      hint: 'h_chair', hintHeld: 'h_chair_held', recallHeld: 'r_chair_held', recall: 'r_chair', elsewhere: { M: 'w_chair_m', S: 'w_chair_s' } },
    { id: 'j4', area: 'cove', guest: 'emma', need: 'Tent', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'tent', place: 'covePitch', dur: 1.6 }],
      wrong: { pairs: [{ thing: 'tent', place: 'sea', disaster: 'tentSea' }] }, builds: ['emmaTent'], hint: 'h_j4', hintHeld: 'h_j4_held', recallHeld: 'r_j4_held', done: 'j4_done', recall: 'r_j4', talk: ['t_j4_1', 't_j4_2', 't_j4_3'] },
    { id: 'j5', area: 'reception', guest: 'cyclist', need: 'Talk', clue: 'talk', owner: 'S',
      steps: [{ who: 'S', kind: 'talk', place: 'cyclist', dur: 3, say: ['j5_s', 'j5_c'] }], wrong: { M: 'ciaoBolle' },
      builds: ['cyclistPitch'], hint: 'h_j5', done: 'j5_done', recall: 'r_j5', recallLast: 'r_j5_last',
      talk: ['t_j5_1', 't_j5_2', 't_j5_3'] },
    { id: 'j6', area: 'showers', need: 'Shower', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'wrench', place: 'shower', dur: 1.6 }], wrong: { S: 'soaked' },
      builds: ['showerFixed'], hint: 'h_j6', hintHeld: 'h_j6_held', recallHeld: 'r_j6_held', done: 'j6_done', recall: 'r_j6', recallLast: 'r_j6_last',
      talk: ['t_j6_1', 't_j6_2', 't_j6_3'] },
  ],

  // Emma's optional social step (her tree, step 1): at most 3 choices, skippable; any answer counts for the star.
  social: { id: 'emmaSocial', guest: 'emma', after: 'j4', ask: 'so_ask',
    choices: [{ icon: '♥', word: 'sweet', reply: 'so_sweet' }, { icon: '!', word: 'mean', reply: 'so_mean' }] },

  // Beats: `on` is when it fires; `say` lines in order (a job's done line is said by the job); `open` jobs; `spawn` people;
  // `keyHint` in-world key hints (with `hintIfHeld`: only while he holds that thing); `show` things.
  // `on.held` / `on.free`: the beat waits until he holds / no longer holds that thing; `on.unless`: never after that beat.
  // `nap`: the noon nap and its dream scene; `on.napped`: the beat waits until they woke from it. `exchange`: its lines
  // are one conversation (an opener and its reply about one thing), dropped together when its moment passes.
  // `exchange` as a list: only those lines are one conversation. In `free` the cyclist's arrival and Mikkel's word on it
  // are one; the leak is another job, its line ends with its own.
  beats: [
    { id: 'arrive', on: { start: true }, say: ['b_arrive', 'b_whereC'], exchange: true, open: ['j1'], keyHint: 'move' },
    { id: 'reception', on: { job: 'j1' } },
    // on events, not timers (Mikkel, 3 Dec): the phone rings as she walks into reception; he turns up once she said it
    { id: 'phone', on: { after: 'reception', area: 'reception' }, sfx: 'phone', say: ['b_phone'] },
    { id: 'mikkel', on: { after: 'phone', read: true }, spawn: ['mikkel'], say: ['b_mikkel', 'b_hired', 'b_rules', 'b_boss', 'b_lights'], exchange: true, open: ['j2'] },
    // the week's hidden flowers, set up before the first can be found (the bushes keep the showers shut until j2): one a
    // day, seven for her, the credits' garland (Mikkel, 9 Dec). Its own beat, so the rush that drops the briefing never
    // drops it; `sure`, so no later beat makes it stale
    { id: 'flowers', on: { after: 'mikkel', read: true }, say: ['b_flowers'] },
    { id: 'emma', on: { job: 'j2' }, spawn: ['emma'], say: ['b_emma'], exchange: true, open: ['j3'] },
    // her ladder line follows Emma's ask once it is said, never before it (blind D9-full-01: it came with Emma off screen)
    { id: 'ladder', on: { after: 'emma', read: true }, say: ['b_ladder'] },
    // she asks for her chair and her tent by the sea at once: two jobs, done in either order (4 Dec). `emmaSea` (the tent
    // beat before 4 Dec) no longer exists; a save that fired it never fires this one
    { id: 'chair', exchange: true, on: { job: 'j3', unless: 'emmaSea' }, show: ['chair'], say: ['b_chair', 'b_seaYes'], open: ['jChair', 'j4'], keyHint: 'r' },
    // the noon nap (plan 2.2, step 4): after the morning jobs, before the afternoon's two new problems
    { id: 'nap', on: { jobs: ['jChair', 'j4'], unless: 'free' }, say: ['b_nap_m'], nap: 'dream1' },
    // his word on the guest (Round 16): the guest rule is said before it can be broken
    { id: 'free', on: { after: 'nap', napped: true }, spawn: ['cyclist'], say: ['b_cyclist', 'b_cyclist_m', 'b_leak'], exchange: ['b_cyclist', 'b_cyclist_m'], open: ['j5', 'j6'],
      glow: 'bench' },
    { id: 'dusk', on: { jobs: ['j5', 'j6'] }, dusk: true },
    // one of the two afternoon jobs done: she says the other is the last (listed after the dusk, so never once it ran),
    // not while the other is under way, so it never comes just before that one's own done line
    { id: 'lastShower', on: { job: 'j5', unless: 'dusk', notUnderWay: 'j6' }, say: ['b_lastShower'] },
    { id: 'lastCyclist', on: { job: 'j6', unless: 'dusk', notUnderWay: 'j5' }, say: ['b_lastCyclist'] },
  ],

  // A guest's request dropped unshown because the player already started its job: the short line said in its place (its
  // reply, Stefy's answer, goes with the request; none at all once the job is done or the short line's moment is over).
  instead: { b_emma: 'b_emma_r', b_chair: 'b_chair_r' },

  // When a line's moment is over (game.js momentOver): `held` its thing is in someone's hands, `underWay` its job is under
  // way, `done` its jobs are done. A line up then closes; one still waiting is dropped, never shown late (4 Dec).
  // `hintHeld`: the job's hint once its thing is in hand (it names the place, not where the thing lies).
  moments: {
    b_whereC: { held: 'letterC', done: 'j1' },
    b_lights: { underWay: 'j2' },
    b_emma: { done: 'j3' },
    b_ladder: { held: 'ladder', underWay: 'j3' },
    b_chair: { held: 'chair', done: ['jChair', 'j4'] },
    b_seaYes: { done: ['jChair', 'j4'] },
    b_emma_r: { done: 'j3' },
    b_chair_r: { underWay: 'j4' },
    b_cyclist: { underWay: 'j5' },
    b_cyclist_m: { underWay: 'j5' },
    b_leak: { underWay: 'j6' },
    b_lastShower: { underWay: 'j6' },
    b_lastCyclist: { underWay: 'j5' },
    j1_pick: { done: 'j1' },
    h_j1: { held: 'letterC' },
    h_j3: { held: 'ladder' },
    h_chair: { held: 'chair' },
    h_j4: { held: 'tent' },
    h_j6: { held: 'wrench' },
  },

  // The dusk pan: one stop per map addition, each with her caption (M1).
  pan: [
    { add: 'signC', obj: 'sign', say: 'p_sign' },
    { add: 'lightsUp', obj: 'lights', say: 'p_lights' },
    { add: 'emmaTent', zone: 'covePitch', say: 'p_tent' },
    { add: 'cyclistPitch', zone: 'pitch2', say: 'p_cyclist' },
    { add: 'showerFixed', obj: 'shower', say: 'p_shower' },
  ],
  guestbook: 'gb_caption',
  guestbookFlowers: 'gb_flowers',
  duskLine: 'b_porch',
  porch: ['po_m', 'po_s'],
  // the first star earned says what it was for (Round 16): one line, by the star that filled first
  starLines: { guests: 'st_guests', flower: 'st_flower', together: 'st_together' },

  // Small moments of a quiet camp (game.js `_ambient`): each once, on the moment it fits (the beat `after` fires, the job
  // `since` gets done, she walks into `area`), said at the first quiet bubble soon after, else let go until it fits again;
  // the speaker on screen, never on a timer; `reply` answers it.
  ambient: [
    { id: 'amb_hum', after: 'mikkel' },
    { id: 'amb_duckie', area: 'reception', after: 'mikkel' },
    { id: 'amb_gull', after: 'emma' },
    { id: 'amb_sea', area: 'cove' },
    { id: 'amb_first', after: 'free', reply: 'amb_first_s' },
    { id: 'amb_emma', area: 'cove', since: 'j4' },
    { id: 'amb_cyc', since: 'j5' },
    ...OVERHEARD_AMBIENT[1],
  ],

  lines: [
    // the nap's lead-in: the dream never cuts in unannounced (blind D9-full-02 took it for the day's end)
    line('b_nap_m', 'M', 'Camp is quiet, boss. Siesta. Stand still, five minutes.', { ...STORY, needed: false, tags: ['sure'] }),
    line('b_arrive', 'S', 'Campeggio Gara. My camp. My rules.', STORY),
    line('b_whereC', 'S', 'Wait. Where is my C?', STORY),
    line('j1_pick', 'S', 'Got you, C.', JOB),
    line('j1_done', 'S', 'Better. Reception next.', JOB),
    line('b_phone', 'S', 'Pronto? ...Staff? Since when?', STORY),
    line('b_mikkel', 'M', 'Your new staff! I work for carbonara.', STORY),
    // the running joke starts here: he is fired at each day's first mix-up (core/jobs.js), and on the bench on day 7
    line('b_hired', 'S', 'Hired. You\'re fired the first time you mess up.', { ...STORY, needed: false, tags: ['sure', 'joke:fired'] }),
    line('b_rules', 'S', 'Rules, staff. You do tall and heavy. I do the guests and the small stuff.', STORY),
    line('b_boss', 'M', 'And you\'re the boss?', STORY),
    line('b_lights', 'S', 'And I\'m the boss. Those lights: up the pole.', STORY),
    // always said (`sure`), outside the day's needed-text budget like b_hired
    line('b_flowers', 'S', 'And a flower hides in my camp each day. Seven for Stefy.', { ...STORY, needed: false, tags: ['sure', 'joke:flowers'] }),
    line('j2_undo', 'M', 'Let me. I\'m taller than 170.', { ...JOB, tags: ['joke:height'] }),
    line('j2_done', 'M', 'There. Being tall is finally useful.', REACT),
    line('b_emma', 'emma', 'Hi Stefy! My pole is stuck in the pine.', STORY),
    line('b_emma_r', 'emma', 'Oh, the ladder! My pole is stuck up in the pine.', STORY),
    line('b_ladder', 'S', 'Ladder\'s by the shed, past reception, Mikkel.', STORY),
    line('j3_done', 'emma', 'My pole! Thank you!', REACT),
    line('b_chair', 'emma', 'Could you bring my chair? And my tent down to the cove?', STORY),
    line('b_chair_r', 'emma', 'My chair, thanks! And my tent down to the cove, please?', STORY),
    line('b_seaYes', 'S', 'Sure! Mikkel carries. I supervise.', STORY),
    line('j4_done', 'emma', 'By the sea! Perfect.', REACT),
    line('b_cyclist', 'cyclist', 'Salve! Avete una piazzola libera?', { ...STORY, tags: ['lang:it'] }),
    line('b_cyclist_m', 'M', 'A guest. That\'s yours, boss. My Italian is a danger.', STORY),
    line('b_leak', 'S', 'Now the shower leaks. Of course.', STORY),
    line('j5_s', 'S', 'Certo! Piazzola 2, sotto il pino.', { ...JOB, tags: ['lang:it'] }),
    line('j5_c', 'cyclist', 'Grazie mille!', { ...JOB, tags: ['lang:it'] }),
    line('j5_done', 'S', 'Checked in. Very professional of me.', REACT),
    line('j6_done', 'M', 'Fixed. Now it only rains when you turn it on.', REACT),
    line('b_lastShower', 'S', 'Just the shower left. Then the porch.', { ...STORY, until: 'j6' }),
    line('b_lastCyclist', 'S', 'Just the cyclist left. Then the porch.', { ...STORY, until: 'j5' }),
    line('b_bushes', 'S', 'Bushes. Not through there yet.', { kind: 'hint', day: 1, until: 'j2' }),
    line('b_dusk', 'S', 'Lights on. Look at my camp.', STORY),
    line('p_sign', 'S', 'The C is back.', { kind: 'story', ...N }),
    line('p_lights', 'S', 'Lights. He did that. Fine.', { kind: 'story', ...N }),
    line('p_tent', 'S', 'Emma\'s tent, by the sea.', { kind: 'story', ...N }),
    line('p_cyclist', 'S', 'Pitch 2. One happy cyclist.', { kind: 'story', ...N }),
    line('p_shower', 'S', 'The shower. No more leak.', { kind: 'story', ...N }),
    line('gb_caption', 'S', 'Day 1. A blue tulip.', { kind: 'postcard', ...N }),
    line('gb_flowers', 'S', 'A blue tulip for Stefy', { kind: 'postcard', day: 1 }),
    line('st_guests', 'S', 'Happy guests. That\'s a star.', REACT),
    line('st_flower', 'S', 'My hidden flower. That\'s a star.', REACT),
    line('st_together', 'S', 'We did that together. A star. Don\'t get used to it.', REACT),
    line('b_porch', 'M', 'We survived day one, boss. Come sit?', STORY),
    line('po_m', 'M', 'Godnat, smukke.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po_s', 'S', 'Don\'t \'smukke\' me. I\'m your boss. ...Godnat.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // Hints: Mikkel names the area (not needed: optional help).
    line('h_j1', 'M', '...the C. Somewhere by the gate?', { kind: 'work', day: 1 }),
    line('h_j2', 'M', '...the lights pole, by reception?', { kind: 'work', day: 1 }),
    line('h_j3', 'M', '...the ladder, by the shed?', { kind: 'work', day: 1 }),
    line('h_chair', 'M', '...Emma\'s chair, to Emma?', { kind: 'work', day: 1 }),
    line('h_j4', 'M', '...Emma\'s tent, to the cove?', { kind: 'work', day: 1 }),
    line('h_j5', 'M', '...the cyclist, at reception?', { kind: 'work', day: 1 }),
    line('h_j6', 'M', '...the wrench, by reception?', { kind: 'work', day: 1 }),
    line('h_j1_held', 'M', '...that C, onto the sign?', { kind: 'work', day: 1 }),
    line('h_j3_held', 'M', '...that ladder, to the pine?', { kind: 'work', day: 1 }),
    line('h_chair_held', 'M', '...that chair, right next to Emma?', { kind: 'work', day: 1 }),
    line('h_j4_held', 'M', '...that tent, to the cove pitch?', { kind: 'work', day: 1 }),
    line('h_j6_held', 'M', '...that wrench, to the shower?', { kind: 'work', day: 1 }),
    // R: what was the job again (her own words; the last one says it is the last)
    line('r_j1', 'S', 'My sign lost its C. Where did it go?', { kind: 'work', day: 1 }),
    line('r_j2', 'S', 'The lights, up the pole left of reception. Mikkel\'s job.', { kind: 'work', day: 1 }),
    line('r_j3', 'S', 'Emma\'s tent pole is stuck in the pine.', { kind: 'work', day: 1 }),
    line('r_chair', 'S', 'Emma wants her chair, right next to her.', { kind: 'work', day: 1 }),
    // R with the job's thing already in hand: where it goes, in her words
    line('r_j1_held', 'S', 'That C goes back on my sign.', { kind: 'work', day: 1 }),
    line('r_j3_held', 'S', 'The ladder, to the pine. Emma\'s pole.', { kind: 'work', day: 1 }),
    line('r_chair_held', 'S', 'The chair goes right next to Emma.', { kind: 'work', day: 1 }),
    line('r_j4_held', 'S', 'Emma\'s tent goes to the cove pitch.', { kind: 'work', day: 1 }),
    line('r_j6_held', 'S', 'The wrench is for the shower.', { kind: 'work', day: 1 }),
    line('r_j4', 'S', 'Emma\'s tent goes down to the cove pitch.', { kind: 'work', day: 1 }),
    line('r_j5', 'S', 'The cyclist needs a pitch. Pitch 2 is free.', { kind: 'work', day: 1 }),
    line('r_j6', 'S', 'The shower leaks. Still.', { kind: 'work', day: 1 }),
    line('r_j5_last', 'S', 'Last thing today: a pitch for the cyclist.', { kind: 'work', day: 1 }),
    line('r_j6_last', 'S', 'Last thing today: that leaky shower.', { kind: 'work', day: 1 }),
    // Space on Mikkel: a hint for the job nearest to her, and a little Mikkel
    line('t_j2_1', 'M', 'The lights? Just send me. Tall man, ready.', { kind: 'work', day: 1 }),
    line('t_j2_2', 'M', 'Send me to the lights, boss. Finally my height is useful.', { kind: 'work', day: 1 }),
    line('t_j2_3', 'M', 'Point me at the lights. I do the tall stuff, you do the bossing.', { kind: 'work', day: 1 }),
    line('t_j3_1', 'M', 'Ladder by the shed, then the pine. I carry, you point.', { kind: 'work', day: 1 }),
    line('t_j3_2', 'M', 'Ladder first, then the pine. Even I can follow that.', { kind: 'work', day: 1 }),
    line('t_j3_3', 'M', 'That pine is too tall even for me. Ladder, boss?', { kind: 'work', day: 1 }),
    line('t_j4_1', 'M', 'Emma\'s tent, to the pitch by the sea. Not IN the sea.', { kind: 'work', day: 1 }),
    line('t_j4_2', 'M', 'Tent to the cove pitch. Heavy, but I\'m strong.', { kind: 'work', day: 1 }),
    line('t_j4_3', 'M', 'Tent to the cove. If it floats away, that\'s on you, boss.', { kind: 'work', day: 1 }),
    line('t_j5_1', 'M', 'The cyclist is yours, boss. Your Italian beats mine.', { kind: 'work', day: 1 }),
    line('t_j5_2', 'M', 'Talk to the cyclist yourself. My Italian is a danger.', { kind: 'work', day: 1 }),
    line('t_j5_3', 'M', 'You talk to the cyclist. I\'ll smile from here.', { kind: 'work', day: 1 }),
    line('t_j6_1', 'M', 'Wrench by reception, then the shower. Plumber Mikkel.', { kind: 'work', day: 1 }),
    line('t_j6_2', 'M', 'Wrench, then the shower. Easy. Probably.', { kind: 'work', day: 1 }),
    line('t_j6_3', 'M', 'The shower needs a wrench and a tall man. Lucky you.', { kind: 'work', day: 1 }),
    // Emma's social step (optional).
    line('so_ask', 'emma', 'Is this the quietest pitch?', { kind: 'guest', day: 1, area: 'cove' }),
    line('so_sweet', 'S', 'The quietest one. Just you and the waves.', { kind: 'guest', day: 1, tags: ['sweet'] }),
    line('so_mean', 'S', 'Quiet until you snore.', { kind: 'guest', day: 1, tags: ['mean'] }),
    line('so_thanks', 'emma', 'Perfect. Nap time, then.', { kind: 'guest', day: 1 }),
    // Space on a guest: what she says fits how far her own jobs are
    line('emma_chat_pole', 'emma', 'My pole is still up the pine!', { kind: 'guest', day: 1, obj: 'emma', until: 'j3' }),
    line('emma_chat_sea', 'emma', 'By the sea, please. I want waves.', { kind: 'guest', day: 1, obj: 'emma', since: 'j3', until: 'j4' }),
    line('emma_chat', 'emma', 'Waves. Sun. Nobody yelling.', { kind: 'guest', day: 1, obj: 'emma', since: 'j4' }),
    line('cyc_chat', 'cyclist', 'Bella giornata!', { kind: 'guest', day: 1, obj: 'cyclist', tags: ['lang:it'] }),
    line('cyc_chat2', 'cyclist', 'Piazzola 2. Perfetta!', { kind: 'guest', day: 1, obj: 'cyclist', since: 'j5', tags: ['lang:it'] }),
    // The hidden flower and the sit spot.
    line('flower_pick', 'S', 'A little flower. Mine now.', { kind: 'sitspot', day: 1 }),
    line('sit_1', 'S', 'Shade. Nobody needs me for five minutes.', { kind: 'sitspot', day: 1, area: 'oleander' }),
    line('sit_2', 'M', 'I\'ll hold the fort, boss.', { kind: 'sitspot', day: 1, area: 'oleander' }),
    // His word on the way with a job's thing (once each), and the camp's small moments (ambient, above).
    line('w_carry_ladder', 'M', 'Ladder coming through! Mind your heads.', { kind: 'work', day: 1 }),
    line('w_carry_tent', 'M', 'Heavy. Fine. I\'m fine. Totally fine.', { kind: 'work', day: 1 }),
    line('w_carry_wrench', 'M', 'Plumber Mikkel, on his way.', { kind: 'work', day: 1 }),
    // the chair put anywhere but by Emma
    line('w_chair_m', 'M', 'The chair goes to Emma, boss. Wherever she is.', { kind: 'work', day: 1 }),
    line('w_chair_s', 'S', 'No, the chair goes right next to Emma.', { kind: 'work', day: 1 }),
    line('amb_hum', 'M', 'Hm hm hmm... carbonara... no cream... hm hm.', { kind: 'ambient', day: 1, tags: ['joke:carbonara'] }),
    line('amb_duckie', 'M', 'Duckie is watching me work. I feel judged.', { kind: 'ambient', day: 1, area: 'reception' }),
    line('amb_gull', 'S', 'A seagull is staring at me. Not today, bird.', { kind: 'ambient', day: 1 }),
    line('amb_sea', 'S', 'Listen. Waves. My camp has a sea. Fancy.', { kind: 'ambient', day: 1, area: 'cove' }),
    line('amb_first', 'M', 'Godmorgen, boss! I woke up first.', { kind: 'ambient', day: 1, tags: ['joke:first'] }),
    line('amb_first_s', 'S', 'You were NOT first. !impissed', { kind: 'ambient', day: 1, tags: ['joke:impissed', 'mean'] }),
    line('amb_emma', 'emma', 'Mmh. Waves. No alarm clock.', { kind: 'ambient', day: 1 }),
    line('amb_cyc', 'cyclist', 'Che pace... bellissimo.', { kind: 'ambient', day: 1, tags: ['lang:it'] }),
  ],
};
