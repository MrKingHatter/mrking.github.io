/** overheard.js - the camp's extra small moments, days 1-7: what a guest or the two of them say on the way (spread into each day's `ambient`) */
import { line } from './line.js';

// a row: [name, when, who, text, replyWho?, replyText?]; `when` is the day's ambient shape: { area?, since?, until?, after? }
const DAY_ROWS = {
  1: [
    ['c', { since: 'j1' }, 'S', 'The C is back. Camping Stefy. Almost. Be proud, sign.'],
    ['pine', { since: 'j3' }, 'emma', 'The tall one holds a ladder like a tree. Cute.', 'S', 'Tall one has a name. Mikkel. Still fired.'],
    ['chair', { since: 'jChair' }, 'S', 'A chair for Emma. A throne. Five-star staff. Respect.'],
    ['showers', { area: 'showers', since: 'j1' }, 'S', 'The showers. Cold water. Hot opinions.', 'M', 'Hot opinions, I can fix. Cold water, no.'],
    ['bar', { area: 'bar', since: 'j1' }, 'S', 'A bar counter with no bar. Dreams, Mikkel. Dreams.', 'M', 'I can sell air. Cheap. Tall air.'],
    ['oleander', { area: 'oleander', since: 'j1' }, 'S', 'Oleander. Pink. Pretty. Poison. Like me.', 'M', 'Pretty, yes. Poison, a little. Okay.'],
    ['upper', { area: 'upper', since: 'j1' }, 'S', 'Pines, pine needles, pine nuts. Free snacks.'],
    ['gate', { area: 'gate', since: 'j1' }, 'S', 'Hello road. Nobody yet. Be patient.', 'M', 'Patient, boss. I\'m very patient. Ask the road.'],
  ],
  2: [
    ['gate', { area: 'gate', since: 'j7a' }, 'S', 'Joel left one shoe at my gate. One. Mystery.', 'M', 'One shoe, one happy foot. Statistics.'],
    ['pine', { area: 'upper', since: 'j7a' }, 'joel', 'Ollie, don\'t eat the pine cone. Ollie!', 'ollie', 'It was a snack. Joel is a snitch.'],
    ['andri', { area: 'bar', since: 'j7b' }, 'andri', 'Mi brújula dice: comida. Siempre comida.', 'S', 'Comida? Later. First, sun. Gracias.'],
    ['fisher', { area: 'lower', since: 'j8' }, 'fisherman', 'Pesci timidi, spiaggia tranquilla. Come me.', 'S', 'Shy fish, shy man. Sit, relax, nobody bites.'],
    ['dutch', { area: 'reception', since: 'j7e' }, 'dutchWoman', 'Mijn man zoekt koffie. Hij vindt altijd koffie.', 'dutchMan', 'Koffie is een mensenrecht. Dank je.'],
    ['oleander', { area: 'oleander', since: 'j7a' }, 'S', 'Oleander again. Mikkel, do you have a favourite flower?', 'M', 'The pink one. Not because of her. Because pink.'],
  ],
  3: [
    ['gate', { area: 'gate', since: 'j12' }, 'S', 'I smell basil from the road. Good sign.', 'M', 'That\'s my dinner. Hope. Mostly basil.'],
    ['ricky', { area: 'bar', since: 'j13' }, 'ricky', 'Guanciale! Crispy. Like my opinions.', 'S', 'Crispy opinions. Eat, talk less.'],
    ['emma', { area: 'oleander', since: 'j12' }, 'emma', 'Basil in the air. I sit and breathe. Good.', 'S', 'Basil is my favourite. Don\'t tell the mint.'],
    ['cyclist', { area: 'reception', since: 'j12' }, 'cyclist', 'Un bar! Il mio sogno. Un caffè, per favore.', 'S', 'Bar opens tonight. Walk, Italian. Walk.'],
    ['upper', { area: 'upper', since: 'j13' }, 'S', 'Plank wood, pine wood, my wood. Hammer, Mikkel.', 'M', 'The hammer is shy. I\'m coaxing it.'],
    ['showers', { area: 'showers', since: 'j12' }, 'S', 'Hot water again. A small miracle.', 'M', 'Don\'t thank me. Thank the wrench.'],
    ['beach', { area: 'beach', since: 'j12' }, 'S', 'Sea, basil, dinner smell. A good day to exist.', 'M', 'A good day for me too. I only drip a little.'],
  ],
  4: [
    ['tea', { area: 'reception', since: 'j18' }, 'brambuska', 'Free wifi? No? Free tea? Also no? Free hug?', 'S', 'Free hug yes. Free wifi never. Hug costs patience.'],
    ['bar', { area: 'bar', since: 'j18', after: 'storm' }, 'M', 'Rain on the bar roof. Best drummer ever.', 'S', 'Mikkel and the Rain. Support act: your knees.'],
    ['charmie', { area: 'lower', since: 'j19' }, 'charmie', 'Wuff! Wuff wuff! (A puddle, a puddle!)', 'liiv', 'Charmie says the storm is only loud. Brave girl.'],
    ['pillow', { since: 'j20' }, 'S', 'The pillow is wet and happy. Like Charmie.', 'M', 'Charmie got the best pillow. The rest: puddles.'],
    ['plants', { since: 'j22' }, 'S', 'My rose is dry. My flytrap bites. We are fine.', 'M', 'The flytrap bit me. I was only being friendly.'],
    ['oleander', { area: 'oleander', since: 'j18', after: 'storm' }, 'S', 'The oleander is wet and shiny. Plants love rain. I don\'t.', 'M', 'I love it. Danish. Born wet.'],
    ['cyclist', { area: 'showers', since: 'j18', after: 'storm' }, 'cyclist', 'Una doccia sotto la pioggia. Doppio bagnato!', 'S', 'Double wet. Italian logic. Dry yourself.'],
  ],
  5: [
    ['pier', { area: 'beach', since: 'j24' }, 'ju', 'Pier tournament! First to fall in loses.', 'S', 'First to fall is Mikkel. Everyone bets on him.'],
    ['french', { area: 'bar', since: 'jFr' }, 'frenchGuest', 'Votre bar est très... comment dit-on... cozy?', 'S', 'Cozy is the right word. Merci. Bonne soirée!'],
    ['showers', { area: 'showers' }, 'S', 'Seaweed in the shower. The storm brings gifts.', 'M', 'I\'ll take it out. Seaweed is shy about leaving.'],
    ['beach', { area: 'beach', since: 'j28' }, 'frenchGuest', 'La plage, le sable... je suis un poisson heureux.', 'S', 'Happy fish. Swim straight, little one.'],
  ],
  6: [
    ['gate', { area: 'gate', since: 'j30' }, 'S', 'The road at night is a black ribbon. I like it.', 'M', 'The torch is brave. I\'m behind it.'],
    ['tom', { area: 'reception', since: 'j34' }, 'tom', 'Duckie gets me. And Stefy. A little bit.', 'S', 'A little bit I get you too. Don\'t cry.'],
    ['oleander', { area: 'oleander', since: 'j30' }, 'M', 'Moon over the oleander. The pink looks silver.', 'S', 'Silver pink. Mikkel the poet. Stop, I blush.'],
    ['upper', { area: 'upper', since: 'j30' }, 'S', 'Dark pines. I feel the owls judging me.', 'M', 'Owls judge everyone. I\'m used to it.'],
    ['lower', { area: 'lower', since: 'j30' }, 'S', 'Tents asleep. Zzz everywhere. Quiet feet.', 'M', 'Quiet feet. Mine are giant. Sorry in advance.'],
  ],
  7: [
    ['gate', { area: 'gate' }, 'S', 'Last morning at my gate. I wave first. Staff rule.', 'M', 'You stole my staff rule. Fine. Boss.'],
    ['lights', { area: 'oleander', since: 'j36' }, 'M', 'The lights are on! It looks like a real festa.', 'S', 'A real festa has real music. Hurry.'],
    ['dinner', { since: 'j37' }, 'S', 'Dinner on the stove. Everybody will be hungry.', 'M', 'I\'m everybody. Hungry already. Taste test?'],
    ['joel', { area: 'beach', since: 'j36' }, 'joel', 'Pingu wants to see the sea. We hold hands.', 'S', 'Pingu, hold tight. The sea is watching.'],
    ['ju', { area: 'bar', since: 'j37' }, 'ju', 'Soundcheck! One, two... the Mario Kart theme.', 'M', 'Mario Kart at the festa? Yes. Yes.'],
    ['cyclist', { area: 'reception' }, 'cyclist', 'Una settimana. Sembra un mese. Un mese bellissimo.', 'S', 'A month in a week. I won\'t sell it. Good.'],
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
