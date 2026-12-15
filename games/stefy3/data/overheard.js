/** overheard.js - the camp's extra small moments, days 1-7: what a guest or the two of them say on the way (spread into each day's `ambient`) */
import { line } from './line.js';

// a row: [name, when, who, text, replyWho?, replyText?]; `when` is the day's ambient shape: { area?, since?, until?, after? }
// playtest 4 (voice pass): a quiet camp. A row is a moment a deed of hers earned (its `since`), said by someone in it;
// area-entry chatter and grumbles are cut, at most one row a day here (the day files keep the rest of their moments)
const DAY_ROWS = {
  1: [
    ['pine', { since: 'j3' }, 'emma', 'Your staff is very tall, Stefy.', 'S', 'Tall staff, small brain. I\'m training him.'],
  ],
  2: [],
  3: [
    ['ricky', { area: 'bar', since: 'j13' }, 'ricky', 'Guanciale! Crispy. Like my opinions.', 'S', 'Crispy opinions. Eat, talk less.'],
  ],
  4: [
    ['bar', { area: 'bar', since: 'j18', after: 'storm' }, 'M', 'Rain on the bar roof. Best drummer ever.', 'S', 'Mikkel and the Rain. Support act: your knees.'],
  ],
  5: [
    ['pier', { area: 'beach', since: 'j28' }, 'ju', 'Pier tournament! First to fall in loses.', 'S', 'First to fall is Mikkel. Everyone bets on him.'],
  ],
  6: [
    ['oleander', { area: 'oleander', since: 'j30' }, 'M', 'Moon over the oleander. The pink looks silver.', 'S', 'Silver pink. Mikkel the poet. Stop, I blush.'],
  ],
  7: [
    ['cyclist', { area: 'reception', since: 'j38' }, 'cyclist', 'Una settimana. Sembra un mese. Un mese bellissimo.', 'S', 'A month in a week. That\'s my camp. Magia.'],
    ['emma', { area: 'cove', since: 'j36' }, 'emma', 'The sea is quiet. A little sad. A little happy.', 'S', 'Both are allowed, Emma. Sit with me.'],
  ],
};

/** Per day: the new ambient entries, in the shape of a day's `ambient` list. */
export const OVERHEARD_AMBIENT = {};
/** Their lines (kind 'ambient'), to register with the others. */
export const OVERHEARD_LINES = [];

for (const [day, rows] of Object.entries(DAY_ROWS)) {
  OVERHEARD_AMBIENT[day] = [];
  for (const [name, when, who, text, rwho, rtext] of rows) {
    const id = `ov${day}_${name}`;
    const o = { kind: 'ambient', day: Number(day) };
    OVERHEARD_LINES.push(line(id, who, text, o));
    const entry = { id, ...when };
    if (rtext) {
      entry.reply = id + '_r';
      OVERHEARD_LINES.push(line(entry.reply, rwho, rtext, o));
    }
    OVERHEARD_AMBIENT[day].push(entry);
  }
}
