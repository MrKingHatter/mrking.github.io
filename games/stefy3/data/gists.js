/** gists.js - H's first answer on a job: what kind of problem it is, never where or how (Mikkel, 10 Dec playtest) */
import { line } from './line.js';

// said by Mikkel, or by her before he is there: no "boss", no "I"; a second H on the job gives its own hint, with the place
const GUEST = 'A guest is here. Let\'s go see if they need our help.';

const GISTS = {
  j1: 'The sign is missing a letter.',
  j3: 'Emma has tent trouble. Let\'s go help.',
  jChair: 'Emma looked like she wanted to sit down.',
  j4: 'Emma\'s tent still needs a home.',
  j5: GUEST,
  j7a: GUEST,
  j7b: GUEST,
  j7c: GUEST,
  j7d: GUEST,
  j7e: GUEST,
  jFr: GUEST,
  jJu: GUEST,
  jBranch: 'The storm left something big lying about.',
  jBasket: 'Tom needs a bed of his own.',
  j8: 'Something big is in the way.',
  j10: 'Joel lost someone small. Let\'s help him look.',
  j12: 'The bar opens today. People will want to sit.',
  j13: 'Ricky is hungry. Somebody should cook.',
  j16: 'Something is buzzing round the bar.',
  j18: GUEST,
  j19: 'The new guests\' tent isn\'t up. A storm is coming.',
  j20: 'Charmie is scared. She needs something soft.',
  j22: 'Some plants are still out in the wind.',
  j24: 'The pier is half gone. Let\'s build it back.',
  j28: 'Tonight\'s lanterns are still packed up.',
  j30: 'It\'s dark. Someone needs a light.',
  j34: 'Tom ran off with Duckie. Let\'s go after him.',
  j36: 'The festa needs some light.',
  j37: 'Everyone is hungry. The festa needs dinner.',
  j38: 'Not everyone knows about the festa yet.',
};

/** The general line of a job, by its id (`g_<job id>`). */
export function gistOf(jobId) {
  return GISTS[jobId] ? 'g_' + jobId : null;
}

export const GIST_LINES = Object.entries(GISTS).map(([id, text]) => line('g_' + id, 'M', text, { kind: 'work' }));
