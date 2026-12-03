/** day1.js - day 1 (Opening, about 8 min): the script beat by beat (gate 2 §3), its 6 jobs (gate 4b), the dusk and the porch */
import { line } from '../line.js';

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
  flower: 'oleander',
  nickname: 'smukke',
  signLetter: 'C',
  hiddenFlower: 'flower',
  guests: ['emma', 'cyclist'],

  jobs: [
    { id: 'j1', area: 'gate', need: 'C', clue: 'hand', owner: 'S', steps: [{ who: 'S', kind: 'pair', thing: 'letterC', place: 'sign' }],
      wrong: {}, builds: ['signC'], hint: 'h_j1', done: 'j1_done' },
    { id: 'j2', area: 'reception', need: 'Lights', clue: 'up', owner: 'M', steps: [{ who: 'M', kind: 'use', place: 'lights', dur: 1.6 }],
      wrong: { S: 'wrapped' }, builds: ['lightsUp'], hint: 'h_j2', done: 'j2_done' },
    { id: 'j3', area: 'upper', guest: 'emma', need: 'Pine', clue: 'up', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'ladder', place: 'pine', dur: 1.6 }], wrong: { S: 'stuckPine' }, builds: [],
      hint: 'h_j3', done: 'j3_done' },
    { id: 'j4', area: 'cove', guest: 'emma', need: 'Tent', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'tent', place: 'covePitch', dur: 1.6 }],
      wrong: { pairs: [{ thing: 'tent', place: 'sea', disaster: 'tentSea' }] }, builds: ['emmaTent'], hint: 'h_j4', done: 'j4_done' },
    { id: 'j5', area: 'reception', guest: 'cyclist', need: 'Talk', clue: 'talk', owner: 'S',
      steps: [{ who: 'S', kind: 'talk', place: 'cyclist', dur: 3, say: ['j5_s', 'j5_c'] }], wrong: { M: 'ciaoBolle' },
      builds: ['cyclistPitch'], hint: 'h_j5', done: 'j5_done' },
    { id: 'j6', area: 'showers', need: 'Shower', clue: 'weight', owner: 'M',
      steps: [{ who: 'M', kind: 'pair', thing: 'wrench', place: 'shower', dur: 1.6 }], wrong: { S: 'soaked' },
      builds: ['showerFixed'], hint: 'h_j6', done: 'j6_done' },
  ],

  // Emma's optional social step (her tree, step 1): at most 3 choices, skippable; any answer counts for the star.
  social: { id: 'emmaSocial', guest: 'emma', after: 'j4', ask: 'so_ask',
    choices: [{ icon: '♥', word: 'sweet', reply: 'so_sweet' }, { icon: '!', word: 'mean', reply: 'so_mean' }] },

  // Beats: `on` is when it fires; `say` lines in order (a job's done line is said by the job); `open` jobs; `spawn` people;
  // `keyHint` in-world key hints (with `hintIfHeld`: only while he holds that thing); `show` things.
  // `on.held` / `on.free`: the beat waits until he holds / no longer holds that thing; `on.unless`: never after that beat.
  // `nap`: the noon nap and its dream scene; `on.napped`: the beat waits until they woke from it.
  beats: [
    { id: 'arrive', on: { start: true }, say: ['b_arrive', 'b_whereC'], open: ['j1'], keyHint: 'move' },
    { id: 'reception', on: { job: 'j1' } },
    { id: 'phone', on: { after: 'reception', area: 'reception', wait: 4, orAfter: 20 }, sfx: 'phone', say: ['b_phone'] },
    { id: 'mikkel', on: { after: 'phone', wait: 2 }, spawn: ['mikkel'], say: ['b_mikkel', 'b_lights'], open: ['j2'] },
    { id: 'emma', on: { job: 'j2' }, spawn: ['emma'], say: ['b_emma', 'b_ladder'], open: ['j3'] },
    // Q = forget (G0c finding 8, step 4): she asks for her chair, then changes her mind while he holds it
    { id: 'chair', on: { job: 'j3', unless: 'emmaSea' }, show: ['chair'], say: ['b_chair'] },
    { id: 'mind', on: { after: 'chair', held: 'chair', wait: 0.8, orAfter: 15 }, say: ['b_mind'], keyHint: 'qForget', hintIfHeld: 'chair' },
    { id: 'emmaSea', on: { after: 'mind', free: 'chair' }, say: ['b_sea'], open: ['j4'] },
    // the noon nap (plan 2.2, step 4): after the morning jobs, before the afternoon's two new problems
    { id: 'nap', on: { job: 'j4', unless: 'free' }, nap: 'dream1' },
    { id: 'free', on: { after: 'nap', napped: true }, spawn: ['cyclist'], say: ['b_cyclist', 'b_leak'], open: ['j5', 'j6'],
      glow: 'bench' },
    { id: 'dusk', on: { jobs: ['j5', 'j6'] }, dusk: true },
  ],

  // The dusk pan: one stop per map addition, each with her caption (M1).
  pan: [
    { add: 'signC', obj: 'sign', say: 'p_sign' },
    { add: 'lightsUp', obj: 'lights', say: 'p_lights' },
    { add: 'emmaTent', zone: 'covePitch', say: 'p_tent' },
    { add: 'cyclistPitch', zone: 'pitch2', say: 'p_cyclist' },
    { add: 'showerFixed', obj: 'shower', say: 'p_shower' },
  ],
  guestbook: 'gb_caption',
  duskLine: 'b_porch',
  porch: ['po_m', 'po_s'],

  lines: [
    line('b_arrive', 'S', 'Camping Stefy. My camp. My rules.', STORY),
    line('b_whereC', 'S', '...Where is my C?', STORY),
    line('j1_pick', 'S', 'Got you, C.', JOB),
    line('j1_done', 'S', 'Better. Reception next.', JOB),
    line('b_phone', 'S', 'The phone. ...Staff? I have staff?', STORY),
    line('b_mikkel', 'M', 'Reporting for duty. I work for carbonara.', STORY),
    line('b_lights', 'S', 'The lights go up there. Somehow.', STORY),
    line('j2_undo', 'M', '...Taller than 170?', { ...JOB, tags: ['joke:height'] }),
    line('j2_done', 'M', 'Up. Easy.', REACT),
    line('b_emma', 'emma', 'My tent pole is stuck in the pine!', STORY),
    line('b_ladder', 'S', 'The ladder is by the shed.', STORY),
    line('j3_done', 'emma', 'My pole! Thank you!', REACT),
    line('b_chair', 'emma', 'Oh! And my chair, please?', STORY),
    line('b_mind', 'emma', 'No, wait. The tent first!', STORY),
    line('b_sea', 'emma', 'Can my tent go by the sea?', STORY),
    line('j4_done', 'emma', 'By the sea! Perfect.', REACT),
    line('b_cyclist', 'cyclist', 'Buongiorno! Una piazzola?', { ...STORY, tags: ['lang:it'] }),
    line('b_leak', 'S', 'And the shower leaks. Of course.', STORY),
    line('j5_s', 'S', 'Buongiorno! Pitch 2, by the pine.', { ...JOB, tags: ['lang:it'] }),
    line('j5_c', 'cyclist', 'Grazie mille!', { ...JOB, tags: ['lang:it'] }),
    line('j5_done', 'S', 'Checked in. Easy.', REACT),
    line('j6_done', 'M', 'Fixed. No more rain inside.', REACT),
    line('b_dusk', 'S', 'Lights on. Look at my camp.', STORY),
    line('p_sign', 'S', 'The C is back.', { kind: 'story', ...N }),
    line('p_lights', 'S', 'Lights. He did that. Fine.', { kind: 'story', ...N }),
    line('p_tent', 'S', 'Emma\'s tent, by the sea.', { kind: 'story', ...N }),
    line('p_cyclist', 'S', 'Pitch 2: one cyclist.', { kind: 'story', ...N }),
    line('p_shower', 'S', 'A shower that stays inside.', { kind: 'story', ...N }),
    line('gb_caption', 'S', 'Day 1. Oleander.', { kind: 'postcard', ...N }),
    line('b_porch', 'M', 'Porch, boss. The bench is warm.', STORY),
    line('po_m', 'M', 'Godnat, smukke.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po_s', 'S', 'Don\'t \'smukke\' me, I\'m your boss.', { kind: 'porch', ...N, tags: ['mean', 'us'] }),
    // Hints: Mikkel names the area (not needed: optional help).
    line('h_j1', 'M', '...the C, by the gate?', { kind: 'work', day: 1 }),
    line('h_j2', 'M', '...the lights, by reception?', { kind: 'work', day: 1 }),
    line('h_j3', 'M', '...the ladder, by the showers?', { kind: 'work', day: 1 }),
    line('h_j4', 'M', '...Emma\'s tent, to the cove?', { kind: 'work', day: 1 }),
    line('h_j5', 'M', '...the cyclist, at reception?', { kind: 'work', day: 1 }),
    line('h_j6', 'M', '...the wrench, by reception?', { kind: 'work', day: 1 }),
    line('h_porch', 'M', '...the porch, boss?', { kind: 'work', day: 1 }),
    line('h_none', 'M', 'All done, boss. Look around?', { kind: 'work', day: 1 }),
    // Emma's social step (optional).
    line('so_ask', 'emma', 'Is this the quietest pitch?', { kind: 'guest', day: 1, area: 'cove' }),
    line('so_sweet', 'S', 'The quietest. Only waves.', { kind: 'guest', day: 1, tags: ['sweet'] }),
    line('so_mean', 'S', 'Quiet until you snore.', { kind: 'guest', day: 1, tags: ['mean'] }),
    line('so_thanks', 'emma', 'Perfect for sleepy time.', { kind: 'guest', day: 1 }),
    line('emma_chat', 'emma', 'Waves. Sun. Nobody yelling.', { kind: 'guest', day: 1 }),
    line('cyc_chat', 'cyclist', 'Bella giornata!', { kind: 'guest', day: 1, tags: ['lang:it'] }),
    // The hidden flower and the sit spot.
    line('flower_pick', 'S', 'A little flower. Mine now.', { kind: 'sitspot', day: 1 }),
    line('sit_1', 'S', 'Bench. Shade. Nobody needs me.', { kind: 'sitspot', day: 1, area: 'oleander' }),
    line('sit_2', 'M', 'Five minutes, boss.', { kind: 'sitspot', day: 1, area: 'oleander' }),
  ],
};
