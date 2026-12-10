/** gists.js - H's first answer on a job: what kind of problem it is, never where or how (Mikkel, 10 Dec playtest) */
import { line } from './line.js';

// said by Mikkel, or by her before he is there: no "boss", no "I"; a second H on the job gives its own hint, with the place
const GUEST = 'A guest is here. Let\'s go see if they need our help.';

const GISTS = {
  j1: 'The sign is missing a letter.',
  j2: 'Let\'s fix the lights first.',
  j3: 'Emma has tent trouble. Let\'s go help.',
  jChair: 'Emma looked like she wanted to sit down.',
  j4: 'Emma\'s tent still needs a home.',
  j5: GUEST,
  j6: 'Something is still leaking.',
  j7a: GUEST,
  j7b: GUEST,
  j7c: GUEST,
  j7d: GUEST,
  j7e: GUEST,
  j8: 'Something big is in the way on the beach.',
  j9: 'The Dutch couple looked a bit sunburnt.',
  j10: 'Joel lost someone small. Let\'s help him look.',
  j11: 'Flowers were on today\'s list.',
  j12: 'The bar opens tonight. People will want to sit.',
  j13: 'Ricky is hungry. Somebody should cook.',
  j14: 'Pizza night needs a hot oven.',
  j15: 'The way across is broken.',
  j16: 'Something is buzzing round the jam.',
  j17: 'A nest came down in the storm. Poor birds.',
  j18: GUEST,
  j19: 'New guests, and their tents are still in bags.',
  j20: 'Charmie is scared. She needs something soft.',
  j21: 'The power is out. Someone needs light.',
  j22: 'Some plants are still out in the wind.',
  j23: 'The storm left a mess. Let\'s clean up.',
  j24: 'The pier is half gone. Let\'s build it back.',
  j25a: 'Liiv\'s tent is still down.',
  j25b: 'Charmie\'s tent is still down.',
  j26: GUEST,
  j27: 'The storm took letters off the sign.',
  j28: 'Tonight\'s lanterns are still packed up.',
  j29: 'That seagull is back.',
  q5cliff: 'The cliff path is all overgrown.',
  j30: 'It\'s dark. Someone needs a light.',
  j31: 'The first-aid shed is locked.',
  j32: 'The first-aid dummy needs a hand.',
  j33: 'Something is knocking the bins over.',
  j34: 'Tom lost Duckie. Let\'s help him look.',
  j35: 'The festa needs a stage.',
  j36a: 'The cliff path is blocked again.',
  j36: 'The stage isn\'t finished yet.',
  j37: 'Everyone is hungry. The festa needs dinner.',
  j38: 'A cake is waiting somewhere.',
  j39: 'That seagull again. Rematch?',
  j40: 'Festa night. Something should go bang.',
};

/** The general line of a job, by its id (`g_<job id>`). */
export function gistOf(jobId) {
  return GISTS[jobId] ? 'g_' + jobId : null;
}

export const GIST_LINES = Object.entries(GISTS).map(([id, text]) => line('g_' + id, 'M', text, { kind: 'work' }));
