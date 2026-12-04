/** lines-camp.js - the talking objects of areas 1-6 and the cove on day 1: Stefy's pool (Space) and Mikkel's take (E) */
import { line } from './line.js';

// an entry [text, { until | since: job }] fits only before / after that job is done (line.js)
const pool = (obj, area, who, list) => list.map((t, i) => {
  const [text, o] = Array.isArray(t) ? t : [t, {}];
  return line(`o_${obj}_${who.toLowerCase()}${i + 1}`, who, text, { kind: 'object', area, obj, day: 1, ...o });
});
const O = (obj, area, s, m) => [...pool(obj, area, 'S', s), ...pool(obj, area, 'M', m)];

export const OBJECT_LINES = [
  ...O('sign', 'gate', ['Half my letters are gone. Rude sign.', 'One day this sign gets lights. Big ones.'],
    ['Want me to hold up the missing letters?', 'I can be the A. Look. A.']),
  ...O('letterC', 'gate', ['There you are, C. In the dirt, like a bølle.'], ['This C? Got it.']),
  ...O('postbox', 'gate', ['Empty. Nobody writes to me. Yet.'], ['Empty. Want me to wait for the postman?']),
  ...O('arch', 'gate', ['My gate. My arch. My camp.'], ['I can touch the top. Look.']),
  // "firstt" is deliberate: her running-gag spelling, not a typo
  ...O('bell', 'reception', ['Ding! I\'m the firstt.', 'Ding. Still the firstt.'], ['Ding. Second.', 'Ding. I lost again.']),
  ...O('duckie', 'reception', ['Crooked crown. On purpose. ...Mostly.', 'Duckie sees everything.'],
    ['Duckie. Best employee here.', 'Employee of the week. Again.']),
  ...O('peach', 'reception', ['Peach. The next one will be Yoshi.', 'Grow, Peach. Grow.'], ['Hi Peach. I\'m staff.']),
  ...O('guestbook', 'reception', ['Five-star reviews only in here, please.'], ['Can I sign it? As staff?']),
  ...O('porch', 'reception', ['The porch. That\'s for tonight.'], ['That bench is for the boss.']),
  ...O('lights', 'reception',
    [['Up there? I need a ladder. Or a giant.', { until: 'j2' }], ['Too high. So rude.', { until: 'j2' }], ['Lights up. Not by me. Still mine.', { since: 'j2' }]],
    [['Easy. I\'m tall.', { until: 'j2' }], ['Want them higher?', { since: 'j2' }], ['Still up. You\'re welcome.', { since: 'j2' }]]),
  ...O('shed', 'showers', ['Tools. Spiders. No thanks.'], ['My office.']),
  ...O('ladder', 'showers', ['Too heavy. Mikkel, the ladder!', 'Me, carry that? I\'m small and important. Mikkel!'],
    ['This? The ladder? Got it.', 'I can carry that.']),
  ...O('wrench', 'showers', ['A wrench. Not my department.'], ['This? Sure. I know wrenches.', 'Fixing things is my thing.']),
  ...O('shower', 'showers',
    [['It leaks. Of course it leaks.', { until: 'j6' }], ['No more drip. Good.', { since: 'j6' }], ['Still dripping. Rude shower.', { until: 'j6' }]],
    [['It just needs a wrench.', { until: 'j6' }], ['Clean water. Mostly.', { since: 'j6' }]]),
  ...O('demure', 'showers', ['BE DEMURE. ...I failed.', 'Still failing. Proudly.'], ['Very demure. Very mindful.']),
  ...O('pine', 'upper', ['Smells like holiday.', ['The only thing here taller than Mikkel.', { since: 'j2' }]],
    [['Too high, even for me. A ladder, maybe?', { until: 'j3' }], 'Nice pine.']),
  ...O('tent', 'upper', [['Emma\'s tent. Too heavy for me. Mikkel?', { until: 'j4' }], ['I don\'t lift. I point. Mikkel!', { until: 'j4' }],
    ['Pitched. Mikkel carried. I supervised.', { since: 'j4' }]],
    [['This? The tent. Where to, boss?', { until: 'j4' }], ['Tent. Got it.', { until: 'j4' }], ['Pitched. It\'s not going anywhere.', { since: 'j4' }],
      ['Emma\'s tent. Sea view. My work.', { since: 'j4' }]]),
  ...O('chair', 'upper', ['Emma\'s chair. My size. Finally.'], ['This? Emma\'s chair?']),
  ...O('tap', 'upper', ['Cold water. Good.'], ['Works. I checked.']),
  ...O('bench', 'oleander', ['A bench in the shade. Mine.'], ['Sit, boss. I\'ll guard.']),
  ...O('hedge', 'oleander', ['Oleander. Pretty, but poison. Like me.', 'Pink and mean. My kind of flower.'], ['Pretty. Like the boss.']),
  ...O('bar', 'bar', ['The bar. Closed, for now.', 'One day: carbonara. No cream.'], ['Do I get paid in carbonara?', 'When does the bar open?']),
  ...O('umbrella', 'bar', ['A big umbrella. Shade for me.'], ['I can hold it up. Easy.']),
  ...O('boat', 'cove', ['A little boat. Maybe tomorrow.'], ['Next time I come by boat.']),
  ...O('flower', 'showers', ['A little flower. Hiding.'], ['A flower. For the boss?']),
  ...O('sea', 'cove', ['The sea. Sorry, Turin.'], ['Wet. Very wet.']),
  ...O('covePitch', 'cove', [['A pitch by the sea. Fancy.', { until: 'j4' }], ['Emma\'s pitch now. Fancy.', { since: 'j4' }]],
    [['Flat. Good for a tent.', { until: 'j4' }], ['Taken. Emma\'s.', { since: 'j4' }]]),
  ...O('pitch1', 'upper', ['Pitch 1. Empty. For now.'], ['Free pitch.']),
  ...O('pitch2', 'upper', [['Pitch 2. Nice shade.', { until: 'j5' }], ['Pitch 2. The cyclist has it.', { since: 'j5' }]],
    [['Free pitch.', { until: 'j5' }], ['Taken. The cyclist.', { since: 'j5' }]]),
  ...O('mikkel', 'gate', ['Mikkael! ...Yes, I say it wrong on purpose.', 'My staff. Very tall staff.'], ['Me? Reporting for duty.', 'Yes boss?']),
  ...O('emma', 'upper', ['Emma! Welcome to my camp!'], ['Hi Emma.']),
  ...O('cyclist', 'reception', ['A cyclist. Sweaty. Welcome.'], ['Ciao!']),
];
