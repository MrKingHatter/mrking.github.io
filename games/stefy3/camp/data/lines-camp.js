/** lines-camp.js - the talking objects of areas 1-6 and the cove on day 1: Stefy's pool (Space) and Mikkel's take (E) */
import { line } from './line.js';

const O = (obj, area, s, m) => [
  ...s.map((t, i) => line(`o_${obj}_s${i + 1}`, 'S', t, { kind: 'object', area, obj, day: 1 })),
  ...m.map((t, i) => line(`o_${obj}_m${i + 1}`, 'M', t, { kind: 'object', area, obj, day: 1 })),
];

export const OBJECT_LINES = [
  ...O('sign', 'gate', ['My name, in lights. One day.', 'Camping St_fy. Rude sign.'],
    ['I could hold up the missing letters myself.', 'Want me to be the A?']),
  ...O('letterC', 'gate', ['A C. Lying in the dirt. Like a bølle.'], ['A C. Heavy?']),
  ...O('postbox', 'gate', ['Empty. Nobody writes to me. Yet.'], ['I can fit in there. Maybe.']),
  ...O('arch', 'gate', ['My gate. My arch. My camp.'], ['I can touch the top. Look.']),
  ...O('bell', 'reception', ['Ding! I\'m the firstt.', 'Ding. Still the firstt.'], ['Ding. Second.', 'Ding. I lost again.']),
  ...O('duckie', 'reception', ['Crooked crown. Like it should be. I made it, it\'s perfect.', 'Duckie sees everything.'],
    ['My brand. She made my brand.', 'Employee of the week. Again.']),
  ...O('peach', 'reception', ['Peach. The next one will be Yoshi.', 'Grow, Peach. Grow.'], ['Hi Peach. I\'m staff.']),
  ...O('guestbook', 'reception', ['Five stars only. Stefy exclusive.'], ['Can I sign it? As staff?']),
  ...O('porch', 'reception', ['The porch. For later.'], ['Bench is for the boss.']),
  ...O('lights', 'reception', ['The lights. So high. So rude.', 'Up there. Somehow.'], ['Easy. I\'m tall.', 'Want them higher?']),
  ...O('shed', 'showers', ['Tools. Spiders. No thanks.'], ['My office.']),
  ...O('ladder', 'showers', ['A ladder. For tall people. Rude.'], ['This? A ladder. For me?', 'I can carry that.']),
  ...O('wrench', 'showers', ['A wrench. Not my department.'], ['This? A wrench. I know wrenches.', 'Fixing things. My thing.']),
  ...O('shower', 'showers', ['It leaks. Like my patience.', 'Fixed. Fine. Good.'], ['It just needs a wrench.', 'Clean water. Mostly.']),
  ...O('demure', 'showers', ['BE DEMURE. ...I failed.', 'Still failing. Proudly.'], ['Very demure. Very mindful.']),
  ...O('pine', 'upper', ['Tall pine. Smells like holiday.', 'Do not climb. Learned.'], ['I can reach that branch.', 'Nice pine.']),
  ...O('tent', 'upper', ['Emma\'s tent. Heavy. Not my job.'], ['This? The tent. Where to, boss?', 'Tent. Got it.']),
  ...O('chair', 'upper', ['Emma\'s chair. My size. Finally.'], ['This? A chair. For Emma?']),
  ...O('tap', 'upper', ['Cold water. Good.'], ['Works. I checked.']),
  ...O('bench', 'oleander', ['A bench. In the shade. Mine.'], ['Sit, boss. I\'ll guard.']),
  ...O('hedge', 'oleander', ['Pretty but don\'t eat it. Poison. Like me.', 'Oleander. Pink and mean.'], ['Pretty. Like the boss.']),
  ...O('bar', 'bar', ['The bar. Closed. For now.', 'One day: carbonara. No cream.'], ['I work for carbonara.', 'Bar. Opening soon?']),
  ...O('umbrella', 'bar', ['A big umbrella. Shade for me.'], ['I can hold it up. Easy.']),
  ...O('boat', 'cove', ['A boat. Going nowhere. Like me.'], ['Next summer: by boat?']),
  ...O('flower', 'showers', ['A little flower. Hiding.'], ['A flower. For the boss?']),
  ...O('sea', 'cove', ['The sea. Finally. Don\'t let me go back.'], ['Wet. Very wet.']),
  ...O('covePitch', 'cove', ['A pitch by the sea. Fancy.'], ['Flat. Good for a tent.']),
  ...O('pitch1', 'upper', ['Pitch 1. Empty. For now.'], ['Free pitch.']),
  ...O('pitch2', 'upper', ['Pitch 2. Nice shade.'], ['Free pitch.']),
  ...O('mikkel', 'gate', ['Your tag says Mikkael. Rude.', 'Staff. Tall staff.'], ['Me? Reporting for duty.', 'Yes boss?']),
  ...O('emma', 'upper', ['Emma. Hi. Welcome.'], ['Hi Emma.']),
  ...O('cyclist', 'reception', ['A cyclist. Sweaty. Welcome.'], ['Ciao!']),
];
