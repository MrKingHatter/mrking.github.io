/** disasters.js - wrong workers and wrong pairs: the caption (the album's polaroid), the reaction, the undo line */
import { line } from './line.js';

const D = { kind: 'disaster' };

// why: one line, said right after the reaction, on why the other worker is right (Round 16: day 1 teaches who does what by its mistakes).
// pose: what the disaster does to its actor; moves: things or guests it moves (undo puts them back). moment: when its
// lines are over besides the undo (game.js momentOver): the shower's go once she leaves the showers.
export const DISASTERS = {
  wrapped: { job: 'j2', who: 'S', caption: 'Wrapped in lights', pose: { S: 'wrapped' }, react: 'd_wrapped', undo: 'j2_undo', joke: 'chair',
    why: ['d_wrapped_w'] },
  stuckPine: { job: 'j3', who: 'S', caption: 'Stuck in the pine', pose: { S: 'stuck' }, react: 'd_stuck', undo: 'd_stuck_u',
    why: ['d_stuck_w'] },
  tentSea: { job: 'j4', who: 'M', sfx: 'splash', caption: 'A tent IN the sea', pose: { M: 'soggy' }, moves: { tent: 'sea' }, react: 'd_sea', undo: 'd_sea_u',
    why: ['d_sea_w'] },
  ciaoBolle: { job: 'j5', who: 'M', caption: 'Ciao bølle', moves: { cyclist: 'gate' }, react: 'd_ciao', undo: 'd_ciao_u',
    // why it went wrong, said right after: the guest's answer, then hers (the guests are hers to talk to)
    why: ['d_ciao_c', 'd_ciao_s'] },
  soaked: { job: 'j6', who: 'S', sfx: 'splash', caption: 'Soaked, curls everywhere', pose: { S: 'soaked' }, react: 'd_soak', undo: 'd_soak_u', why: ['d_soak_w'],
    moment: { area: 'showers' } },
  // controls yard
  scrambled: { job: 'y_cook', who: 'S', caption: 'Scrambled carbonara', react: 'd_scr', undo: 'd_scr_u' },
  cream: { job: 'y_cook', who: 'M', caption: 'Cream. In carbonara.', react: 'd_cream', undo: 'd_cream_u' },
  gullBad: { job: 'y_gull', who: 'M', caption: 'Mikkel vs the seagull', react: 'd_gull', undo: 'd_gull_u' },
};

export const DISASTER_LINES = [
  line('d_wrapped', 'S', 'Mmmh. Help.', D),
  line('d_wrapped_w', 'S', 'Tall and heavy is staff work. My own rule.', { ...D, needed: true }),
  line('d_chair', 'M', 'Need a chair, boss?', { ...D, tags: ['joke:chair'] }),
  line('d_stuck', 'S', 'Okay. Up is easy. Down is not.', D),
  line('d_stuck_w', 'M', 'Climbing is tall staff work, boss. Your rule.', { ...D, needed: true }),
  line('d_stuck_u', 'M', 'Got you. Next time, I bring the ladder.', { ...D, needed: true }),
  line('d_sea', 'M', 'In the sea. As ordered.', D),
  line('d_sea_w', 'S', 'I point, you carry. I pointed at the PITCH.', { ...D, needed: true }),
  line('d_sea_u', 'M', 'Soggy. Try again?', { ...D, needed: true }),
  line('d_ciao', 'M', 'Ciao bølle!', { ...D, tags: ['joke:bolle'] }),
  line('d_ciao_c', 'cyclist', 'Bølle?! Maleducato!', { ...D, needed: true, tags: ['lang:it'] }),
  line('d_ciao_s', 'S', 'You called him bølle?! I talk to the guests.', { ...D, needed: true }),
  line('d_ciao_u', 'S', 'Wait! Come back! He\'s new!', { ...D, needed: true }),
  line('d_soak', 'S', 'My hair. My HAIR.', { ...D, tags: ['joke:hair'] }),
  line('d_soak_w', 'M', 'Tall, heavy, wet. Staff work, boss.', { ...D, needed: true }),
  line('d_soak_u', 'M', 'Pretty curls, though.', { ...D, needed: true, tags: ['joke:hair'] }),
  line('d_scr', 'S', 'Scrambled. We dont wanna a soup.', { ...D, tags: ['joke:carbonara'] }),
  line('d_scr_u', 'S', 'Again. Pan off the heat first.', { ...D, needed: true }),
  line('d_gull', 'M', 'It took my hat. And my dignity.', D),
  line('d_gull_u', 'S', 'Fine. Next time, I stamp.', { ...D, needed: true }),
  line('d_short', 'S', 'Again? No.', D),
];
