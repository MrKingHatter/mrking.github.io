/** lines-camp.js - the talking objects of areas 1-6 and the cove on day 1: Stefy's pool (Space) and Mikkel's take (E) */
import { line } from './line.js';

// an entry [text, { until | since: job }] fits only before / after that job is done (line.js)
const pool = (obj, area, who, list) => list.map((t, i) => {
  const [text, o] = Array.isArray(t) ? t : [t, {}];
  return line(`o_${obj}_${who.toLowerCase()}${i + 1}`, who, text, { kind: 'object', area, obj, day: 1, ...o });
});
const O = (obj, area, s, m) => [...pool(obj, area, 'S', s), ...pool(obj, area, 'M', m)];

export const OBJECT_LINES = [
  ...O('sign', 'gate', ['My name, in lights. One day.', 'Campeggio Ga_a. Rude sign.'],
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
  ...O('lights', 'reception',
    [['The lights. So high. So rude.', { until: 'j2' }], ['Up there. Somehow.', { until: 'j2' }], ['Lights up. Not by me. Still mine.', { since: 'j2' }]],
    [['Easy. I\'m tall.', { until: 'j2' }], ['Want them higher?', { since: 'j2' }], ['Up. Still up. You\'re welcome.', { since: 'j2' }]]),
  ...O('shed', 'showers', ['Tools. Spiders. No thanks.'], ['My office.']),
  ...O('ladder', 'showers', ['Bosses don\'t climb. Tall staff does. E!', 'Me, carry that? I\'m small and important. E, Mikkel.'],
    ['This? A ladder. For me?', 'I can carry that.']),
  ...O('wrench', 'showers', ['A wrench. Not my department.'], ['This? A wrench. I know wrenches.', 'Fixing things. My thing.']),
  ...O('shower', 'showers',
    [['It leaks. Like my patience.', { until: 'j6' }], ['Fixed. Fine. Good.', { since: 'j6' }], ['Still dripping. Rude shower.', { until: 'j6' }]],
    [['It just needs a wrench.', { until: 'j6' }], ['Clean water. Mostly.', { since: 'j6' }]]),
  ...O('demure', 'showers', ['BE DEMURE. ...I failed.', 'Still failing. Proudly.'], ['Very demure. Very mindful.']),
  ...O('pine', 'upper', ['Tall pine. Smells like holiday.', ['The only thing here taller than Mikkel.', { since: 'j2' }]],
    [['Too high, even for me. A ladder, maybe?', { until: 'j3' }], 'Nice pine.']),
  ...O('tent', 'upper', [['Emma\'s tent. Heavy. Tall staff carries: E.', { until: 'j4' }], ['I don\'t lift. I point. E, Mikkel.', { until: 'j4' }],
    ['Pitched. Mikkel carried. I supervised.', { since: 'j4' }]],
    [['This? The tent. Where to, boss?', { until: 'j4' }], ['Tent. Got it.', { until: 'j4' }], ['Pitched. It\'s not moving again.', { since: 'j4' }],
      ['Emma\'s tent. Sea view. My work.', { since: 'j4' }]]),
  ...O('chair', 'upper', ['Emma\'s chair. My size. Finally.'], ['This? A chair. For Emma?']),
  ...O('tap', 'upper', ['Cold water. Good.'], ['Works. I checked.']),
  ...O('bench', 'oleander', ['A bench. In the shade. Mine.'], ['Sit, boss. I\'ll guard.']),
  ...O('hedge', 'oleander', ['Pretty but don\'t eat it. Poison. Like me.', 'Oleander. Pink and mean.'], ['Pretty. Like the boss.']),
  ...O('bar', 'bar', ['The bar. Closed. For now.', 'One day: carbonara. No cream.'], ['I work for carbonara.', 'Bar. Opening soon?']),
  ...O('umbrella', 'bar', ['A big umbrella. Shade for me.'], ['I can hold it up. Easy.']),
  ...O('boat', 'cove', ['A boat. Going nowhere. Like me.'], ['Next summer: by boat?']),
  ...O('flower', 'showers', ['A little flower. Hiding.'], ['A flower. For the boss?']),
  ...O('sea', 'cove', ['The sea. Finally. Don\'t let me go back.'], ['Wet. Very wet.']),
  ...O('covePitch', 'cove', [['A pitch by the sea. Fancy.', { until: 'j4' }], ['Emma\'s pitch now. Fancy.', { since: 'j4' }]],
    [['Flat. Good for a tent.', { until: 'j4' }], ['Taken. Emma\'s.', { since: 'j4' }]]),
  ...O('pitch1', 'upper', ['Pitch 1. Empty. For now.'], ['Free pitch.']),
  ...O('pitch2', 'upper', [['Pitch 2. Nice shade.', { until: 'j5' }], ['Pitch 2: one cyclist. Taken.', { since: 'j5' }]],
    [['Free pitch.', { until: 'j5' }], ['Taken. The cyclist.', { since: 'j5' }]]),
  ...O('mikkel', 'gate', ['Your tag says Mikkael. Rude.', 'Staff. Tall staff.'], ['Me? Reporting for duty.', 'Yes boss?']),
  ...O('emma', 'upper', ['Emma. Hi. Welcome.'], ['Hi Emma.']),
  ...O('cyclist', 'reception', ['A cyclist. Sweaty. Welcome.'], ['Ciao!']),
];
