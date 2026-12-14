/** refusals.js - Mikkel at work: "This?", "There!", busy and refusal lines (a pair with no outcome changes nothing) */
import { line } from './line.js';

const W = { kind: 'refusal' };

export const WORK_LINES = [
  line('w_this', 'M', 'This?', { kind: 'refusal', needed: true }),
  line('w_there', 'M', 'There!', { kind: 'refusal', needed: true }),
  line('w_busy', 'M', 'One thing at a time, boss.', W),
  // a long errand: his word as he sets off (core/orders.js), every day (blind D9-full-02: on day 1 he walked off for the
  // tent with no word, and her E read as swallowed)
  line('w_errand', 'M', 'On my way. Long walk, boss.', W),
  line('w_cancel', 'M', 'Okay. Not that.', W),
  line('w_drop', 'M', 'Fine. Dropping it.', W),
  line('w_wait', 'M', '...wait.', W),
  line('w_follow', 'M', 'Right behind you, boss.', W),
  line('w_impissed', 'S', '!impissed', { kind: 'refusal', tags: ['joke:impissed', 'mean'] }),
  line('w_right_S', 'M', 'That one is yours, boss.', W),
  line('w_right_M', 'M', 'Let me do that one.', W),
  line('w_heavy', 'S', 'Too heavy. Mikkel?', W),
  // she holds his heavy tool (a mess): she cannot walk with it, and the line says the key (playtest 3: no pointer)
  line('w_heavy_hold', 'S', 'Too heavy to walk with it! Q: put it down.', { kind: 'refusal', needed: true }),
  line('w_his', 'S', 'That\'s Mikkel\'s job.', W),
  line('w_his_none', 'S', 'I can\'t lift that. I need tall staff.', W),
  line('w_his_here', 'M', 'Here. I hold it, you point, boss.', W),
  line('w_his_walk', 'M', 'That one is mine to carry. E on where it goes, boss.', W),
  line('w_heavy_his', 'M', 'Too heavy for you. I move it, not you.', W),
  line('w_notthere', 'S', 'Not there.', W),
  line('w_down', 'S', 'Down it goes.', W),
  // a spare pitch on the check-in map, any day (core/plots.js: the day's own cards were taken)
  line('ci_spare', 'S', 'This one is free. Yours.', { kind: 'job' }),
  // the day's fallbacks (hints.js, daytime.js): nothing open yet, and the porch once the day's jobs are done
  // the rent (core/rent.js): him waiting at the flower, her hands full, the flower on its way to the jar
  line('rent_wait', 'M', 'I wait here, boss. Rent first.', W),
  // her own word for it when he waits out of view (class 1: off-screen speakers do not talk; P3-full-18)
  line('rent_wait_s', 'S', 'He waits at his spot for the rent. Rent first.', W),
  line('rent_hands', 'S', 'Hands full. Rent after.', W),
  line('rent_hold', 'S', 'This one goes in my jar.', W),
  line('h_porch', 'M', '...the porch, boss?', { kind: 'work' }),
  line('h_none', 'M', 'Nothing yet, boss. Something will break soon.', { kind: 'work' }),
  line('h_none_s', 'S', 'Nothing to do yet. Reception, maybe?', { kind: 'work' }),
  line('r_porch', 'S', 'All done! Now the porch.', { kind: 'work' }),
];

export const REFUSALS = [
  'Listennnnn, even I don\'t know what that means.',
  'Boss. No.',
  'I can, but why?',
  'That goes where now?',
  'Even I have limits. Small ones.',
  'Is this a test?',
  'I\'m tall, not magic.',
  'Hmm. I don\'t think that does anything.',
  'My manual says no.',
  'Bold plan. No.',
].map((t, i) => line('rf_' + (i + 1), 'M', t, W));
