/** overheard.js - the camp's extra small moments, days 1-7: what a guest or the two of them say on the way (spread into each day's `ambient`) */
import { line } from './line.js';

// a row: [name, when, who, text, replyWho?, replyText?]; `when` is the day's ambient shape: { area?, since?, until?, after? }
const DAY_ROWS = {
  1: [
    ['c', { since: 'j1' }, 'S', 'The C is back. Camping Stefy. Almost. Be proud, sign.'],
    ['lights', { since: 'j2' }, 'M', 'The lights work! Say nothing, boss. Just clap.', 'S', 'Clap clap. Slowly. Like a coach.'],
    ['pine', { since: 'j3' }, 'emma', 'The tall one holds a ladder like a tree. Cute.', 'S', 'Tall one has a name. Mikkel. Still fired.'],
    ['chair', { since: 'jChair' }, 'S', 'A chair for Emma. A throne. Five-star staff. Respect.'],
    ['showers', { area: 'showers', since: 'j2' }, 'S', 'The showers. Cold water. Hot opinions.', 'M', 'Hot opinions, I can fix. Cold water, no.'],
    ['bar', { area: 'bar', since: 'j2' }, 'S', 'A bar counter with no bar. Dreams, Mikkel. Dreams.', 'M', 'I can sell air. Cheap. Tall air.'],
    ['oleander', { area: 'oleander', since: 'j2' }, 'S', 'Oleander. Pink. Pretty. Poison. Like me.', 'M', 'Pretty, yes. Poison, a little. Okay.'],
    ['upper', { area: 'upper', since: 'j1' }, 'S', 'Pines, pine needles, pine nuts. Free snacks.'],
    ['gate', { area: 'gate', since: 'j2' }, 'S', 'Hello road. Nobody yet. Be patient.', 'M', 'Patient, boss. I\'m very patient. Ask the road.'],
    ['nap', { after: 'nap' }, 'S', 'Siesta over. I dreamt of dinosaurs. They were polite.'],
    ['shower', { since: 'j6' }, 'cyclist', 'La doccia funziona! Il capo è un genio.', 'S', 'Genio? Grazie. But the staff fixed it. Shh.'],
  ],
  2: [
    ['gate', { area: 'gate', since: 'j7a' }, 'S', 'Joel left one shoe at my gate. One. Mystery.', 'M', 'One shoe, one happy foot. Statistics.'],
    ['pine', { area: 'upper', since: 'j7a' }, 'joel', 'Ollie, don\'t eat the pine cone. Ollie!', 'ollie', 'It was a snack. Joel is a snitch.'],
    ['andri', { area: 'bar', since: 'j7b' }, 'andri', 'Mi brújula dice: comida. Siempre comida.', 'S', 'Comida? Later. First, sun. Gracias.'],
    ['fisher', { area: 'lower', since: 'j8' }, 'fisherman', 'Pesci timidi, spiaggia tranquilla. Come me.', 'S', 'Shy fish, shy man. Sit, relax, nobody bites.'],
    ['german', { area: 'showers', since: 'j7d' }, 'germanKid', 'Dusche! Mein Haar ist jetzt ein Igel.', 'S', 'Hedgehog hair. I know it. Curls. Same.'],
    ['dutch', { area: 'reception', since: 'j7e' }, 'dutchWoman', 'Mijn man zoekt koffie. Hij vindt altijd koffie.', 'dutchMan', 'Koffie is een mensenrecht. Dank je.'],
    ['parasol', { since: 'j9' }, 'S', 'Shade for the Dutch. Mikkel, stay out of the shade.', 'M', 'My own shade is big enough. I\'m a parasol.'],
    ['vase', { since: 'j11' }, 'S', 'Flowers in the vase. Reception smells pretty. Don\'t sneeze.', 'M', 'Achoo. Sorry. The pollen has a grudge.'],
    ['oleander', { area: 'oleander', since: 'j7a' }, 'S', 'Oleander again. Mikkel, do you have a favourite flower?', 'M', 'The pink one. Not because of her. Because pink.'],
    ['emma', { area: 'upper', since: 'j9' }, 'emma', 'So many voices. A camp is loud. I like it.', 'S', 'You like it. Say it again tomorrow morning.'],
  ],
  3: [
    ['gate', { area: 'gate', since: 'j12' }, 'S', 'I smell basil from the road. Good sign.', 'M', 'That\'s my dinner. Hope. Mostly basil.'],
    ['ricky', { area: 'bar', since: 'j13' }, 'ricky', 'Guanciale! Crispy. Like my opinions.', 'S', 'Crispy opinions. Eat, talk less.'],
    ['pizza', { since: 'j14' }, 'M', 'Pizza is done. I ate the corner. Quality control.', 'S', 'Corner, edge, middle. Staff eats first. Rude.'],
    ['emma', { area: 'oleander', since: 'j12' }, 'emma', 'Basil in the air. I sit and breathe. Good.', 'S', 'Basil is my favourite. Don\'t tell the mint.'],
    ['cyclist', { area: 'reception', since: 'j12' }, 'cyclist', 'Un bar! Il mio sogno. Un caffè, per favore.', 'S', 'Bar opens tonight. Walk, Italian. Walk.'],
    ['upper', { area: 'upper', since: 'j13' }, 'S', 'Plank wood, pine wood, my wood. Hammer, Mikkel.', 'M', 'The hammer is shy. I\'m coaxing it.'],
    ['showers', { area: 'showers', since: 'j12' }, 'S', 'Hot water again. A small miracle.', 'M', 'Don\'t thank me. Thank the wrench.'],
    ['tom', { area: 'lower', since: 'j15' }, 'tom', 'The stream sounds happier. Me too. Slightly.', 'S', 'Slightly happy. Progress. I\'m taking it, Tom.'],
    ['beach', { area: 'beach', since: 'j12' }, 'S', 'Sea, basil, pizza smell. A good day to exist.', 'M', 'A good day for me too. I only drip a little.'],
  ],
  4: [
    ['nest', { area: 'upper', until: 'j17' }, 'S', 'The pine is quiet. The nest is gone. Sorry, bird.', 'M', 'The bird is waiting. In bird. Impatiently.'],
    ['gate', { area: 'gate', since: 'j17', after: 'storm' }, 'liiv', 'Charmie says the gate looks small. Smaller than the rain.', 'S', 'Small gate, big camp. Charmie, remember that.'],
    ['tea', { area: 'reception', since: 'j18' }, 'brambuska', 'Free wifi? No? Free tea? Also no? Free hug?', 'S', 'Free hug yes. Free wifi never. Hug costs patience.'],
    ['bar', { area: 'bar', since: 'j18', after: 'storm' }, 'M', 'Rain on the bar roof. Best drummer ever.', 'S', 'Mikkel and the Rain. Support act: your knees.'],
    ['charmie', { area: 'lower', since: 'j19' }, 'charmie', 'Wuff! Wuff wuff! (A puddle, a puddle!)', 'liiv', 'Charmie says the storm is only loud. Brave girl.'],
    ['pillow', { since: 'j20' }, 'S', 'The pillow is wet and happy. Like Charmie.', 'M', 'Charmie got the best pillow. The rest: puddles.'],
    ['lamp', { since: 'j21' }, 'M', 'I am a lighthouse. Seagulls, stay away.', 'S', 'Lighthouse, shine left. Left! Your other left.'],
    ['plants', { since: 'j22' }, 'S', 'My rose is dry. My flytrap bites. We are fine.', 'M', 'The flytrap bit me. I was only being friendly.'],
    ['emma', { area: 'upper', since: 'j17' }, 'emma', 'The wind in the pine. Like one long breath.', 'S', 'Sleepy Emma. I like her sleepy.'],
    ['oleander', { area: 'oleander', since: 'j17', after: 'storm' }, 'S', 'The oleander is wet and shiny. Plants love rain. I don\'t.', 'M', 'I love it. Danish. Born wet.'],
    ['cyclist', { area: 'showers', since: 'j18', after: 'storm' }, 'cyclist', 'Una doccia sotto la pioggia. Doppio bagnato!', 'S', 'Double wet. Italian logic. Dry yourself.'],
  ],
  5: [
    ['gate', { area: 'upper', until: 'j23' }, 'S', 'Broken branches up here. Sun, no roof. Fine.', 'M', 'Branches are mine to haul. After coffee.'],
    ['leaves', { area: 'upper', until: 'j23' }, 'S', 'Leaves somewhere. Green confetti.', 'M', 'Confetti for a camp that survived. Nice.'],
    ['pier', { area: 'beach', since: 'j24' }, 'ju', 'Pier tournament! First to fall in loses.', 'S', 'First to fall is Mikkel. Everyone bets on him.'],
    ['french', { area: 'bar', since: 'j26' }, 'frenchGuest', 'Votre bar est très... comment dit-on... cozy?', 'S', 'Cozy is the right word. Merci. Bonne soirée!'],
    ['tents', { since: 'j25b' }, 'M', 'Two tents up. Peg, peg, peg. My knees say stop.', 'S', 'Knees, you may not retire. Not today.'],
    ['charger', { area: 'oleander', since: 'j27' }, 'ju', 'Charger, charger. Anyone seen my phone charger?', 'S', 'Charger is in the dream. Dream later, play now.'],
    ['sign', { since: 'j27' }, 'S', 'The sign is straight! Almost. Whoever looks, sees C.', 'M', 'It stays straight. I used a level. And hope.'],
    ['cyclist', { area: 'lower', since: 'j25a' }, 'cyclist', 'Tende nuove! Il campo cresce. Bravo!', 'S', 'Growing camp. Cyclist, you stay forever. Admit.'],
    ['showers', { area: 'showers' }, 'S', 'Seaweed in the shower. The storm brings gifts.', 'M', 'I\'ll take it out. Seaweed is shy about leaving.'],
    ['steps', { area: 'upper', since: 'j26' }, 'M', 'The cliff steps open soon. I go first. You wait.', 'S', 'No. I go first. You hold my hand. Politely.'],
    ['beach', { area: 'beach', since: 'j28' }, 'frenchGuest', 'La plage, le sable... je suis un poisson heureux.', 'S', 'Happy fish. Watch out for the seagull.'],
  ],
  6: [
    ['gate', { area: 'gate', since: 'j30' }, 'S', 'The road at night is a black ribbon. I like it.', 'M', 'The torch is brave. I\'m behind it.'],
    ['stars', { area: 'beach', since: 'j31' }, 'S', 'Stars on the water. Mikkel, look up. Don\'t trip.', 'M', 'I looked up. I tripped. Worth it.'],
    ['towels', { since: 'j32' }, 'S', 'Towels folded! Corner to corner. Stefy school.', 'M', 'You fold like a general. A soft one.'],
    ['bins', { area: 'bar', since: 'j33' }, 'M', 'The boar left. The bins stand again. Hero me.', 'S', 'Hero? The boar fled from my stamping. Mine.'],
    ['tom', { area: 'reception', since: 'j34' }, 'tom', 'Duckie gets me. And Stefy. A little bit.', 'S', 'A little bit I get you too. Don\'t cry.'],
    ['oleander', { area: 'oleander', since: 'j30' }, 'M', 'Moon over the oleander. The pink looks silver.', 'S', 'Silver pink. Mikkel the poet. Stop, I blush.'],
    ['upper', { area: 'upper', since: 'j30' }, 'S', 'Dark pines. I feel the owls judging me.', 'M', 'Owls judge everyone. I\'m used to it.'],
    ['emma', { area: 'lower', since: 'j32' }, 'emma', 'The grass is quiet. Even the crickets whisper.', 'S', 'They whisper? Good crickets. Shh.'],
    ['reception', { area: 'reception', since: 'j33' }, 'M', 'Reception at night looks like a stage.', 'S', 'It is. Duckie is the lead. Stage fright pending.'],
    ['lower', { area: 'lower', since: 'j30' }, 'S', 'Tents asleep. Zzz everywhere. Quiet feet.', 'M', 'Quiet feet. Mine are giant. Sorry in advance.'],
  ],
  7: [
    ['gate', { area: 'gate' }, 'S', 'Last morning at my gate. I wave first. Staff rule.', 'M', 'You stole my staff rule. Fine. Boss.'],
    ['stage', { area: 'oleander', since: 'j36' }, 'M', 'The lights are on! It looks like a real festa.', 'S', 'A real festa has real cake. Hurry.'],
    ['rock', { area: 'upper', since: 'j36a' }, 'S', 'The rock is gone. The path is mine. Mine.', 'M', 'Your path. My back. We both won.'],
    ['pot', { since: 'j37' }, 'S', 'Pot on the stove. Everybody will be hungry.', 'M', 'I\'m everybody. Hungry already. Taste test?'],
    ['cake', { since: 'j38' }, 'S', 'The cake is huge. A cake with a plan.', 'M', 'It took two of us. A team cake.'],
    ['joel', { area: 'beach', since: 'j36' }, 'joel', 'Pingu wants to see the sea. We hold hands.', 'S', 'Pingu, hold tight. The seagull is watching.'],
    ['ju', { area: 'bar', since: 'j37' }, 'ju', 'Soundcheck! One, two... the Mario Kart theme.', 'M', 'Mario Kart at the festa? Yes. Yes.'],
    ['cyclist', { area: 'reception' }, 'cyclist', 'Una settimana. Sembra un mese. Un mese bellissimo.', 'S', 'A month in a week. I won\'t sell it. Good.'],
    ['emma', { area: 'cove', since: 'j36' }, 'emma', 'The sea is quiet. A little sad. A little happy.', 'S', 'Both are allowed, Emma. Sit with me.'],
    ['tom', { area: 'lower', since: 'j36a' }, 'tom', 'I told the bridge: be nice. It listened.', 'S', 'The bridge listens to Tom. Tom listens to Stefy.'],
    ['french', { area: 'beach', since: 'j39' }, 'frenchGuest', 'Le goéland est parti! Vive Stefy!', 'S', 'The seagull is banned. Vive Stefy. Merci!'],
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
