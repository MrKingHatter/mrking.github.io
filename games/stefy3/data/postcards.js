/** postcards.js - extra postbox moments, days 1-7: the cards guests send, in their languages, read by Stefy and by Mikkel */
import { line } from './line.js';

// per day: [Stefy's cards, Mikkel's cards]; served after the day's own postbox line, before the any-day ones
const CARDS = {
  1: [
    ['Old card, last summer: "Che bel posto! Torneremo."', 'A card in Danish? "Tak for sidst." Who sends that?', 'Card: "Il mare è blu come i tuoi occhi." Cute. For whom?',
      'Nonna Rosa\'s handwriting: "Mangia, Stefy." Always the same.', 'Card from Turin: "Dove sei? Torna!" The post is slow.', 'A card with a seagull on it. A bad omen. Or a joke.',
      'Last year\'s card: "Grazie di tutto!" I keep it. Obviously.'],
    ['"Tak for sidst." I read that one. It\'s mine. Maybe.', 'A card in Italian. I understand "mare". And "grazie".', 'I smell stamps. Lots of stamps. Many places.',
      'Boss, a card says "Ciao bella". Not to me.', 'I once got a card. It said "Hej". One word. I framed it.', 'This one: a cat with sunglasses. Pure poetry.',
      'The postbox is empty. The cards are in my heart. Cheesy.'],
  ],
  2: [
    ['Joel\'s card: a drawing of Ollie. And a penguin. Cute.', 'Andri: "¡Gracias por las flores! Besos." Besos!', 'Fisherman: "Mare calmo. Pesce niente. Perfetto."',
      'German kid: "Danke für das Wasser! Brrrm!" Pilot says hi.', 'Dutch woman: "Dank je wel voor de schaduw!" Parasol power.', 'Card from the Dutch: "Mooi kamp. Mooie koffie."',
      'Ollie signed with a paw. A drawn paw. I\'m keeping it.'],
    ['Andri writes "besos". I only read "bes". Close enough.', '"Mare calmo, pesce niente." The fisherman is a poet.', 'A drawing of a penguin. It looks like me. Dignified.',
      '"Brrrm!" The German kid wrote noise. Respect.', 'Dutch: "Dank je wel." I know that one! First Dutch!', 'Boss, they all wrote to you. I\'m in the margin. Maybe.',
      'A card from Joel: "Pingu says hi to Mikkel." Pingu knows my name.'],
  ],
  3: [
    ['Ricky\'s card: "Carbonara, no cream. I approve. Grumpily."', 'Cyclist: "Senza panna! Il bar è un sogno."', 'A card from Tom: "Bridge good. Thanks." Tom wrote! Tom wrote!',
      'Ricky: "I stay behind the rope. I wrote this behind it."', 'Card: "Il bar apre! Brindiamo!" Cheers back, whoever.', 'Ricky wrote "Mansplaining is a gift." He signed with a plate.',
      'A postcard of basil. Someone sent basil. In a card. Wow.'],
    ['Ricky\'s card smells of grill. I trust it.', 'Tom wrote four words. That\'s a speech, for Tom.', 'Boss, "senza panna" is on every card. Carbonara won.',
      '"Brindiamo!" I\'ll toast to that. With water. Staff rules.', 'A card with a pizza on it. I stared. Hungry.', 'Ricky draws a rope on every card. Respect.',
      'Boss, this one has a wasp on it. A real one? Sealed?'],
  ],
  4: [
    ['Liiv\'s card: "Charmie says thank you. Wuff." Aww.', 'Brambuska: "No signal. Good. Thanks." Short card, long peace.', 'Cyclist: "La bici è asciutta. Io no. Grazie!"',
      'A wet card. "Pioggia, vento, bellissimo!" Italian optimism.', 'Charmie\'s paw print on a card. Stamp of approval.', 'Card: "The pillow saved us. Bless you, Stefy."',
      'A card in a plastic bag. Smart. The storm sends regards.'],
    ['Charmie wrote a card. In paw. I read it. Good dog.', 'A card in a plastic bag. Clever. Rain-proof post.', 'Brambuska writes like he talks. Free and short.',
      'Boss, this one has a drawing of me holding a lamp. Flattering.', '"Pioggia, vento, bellissimo." I only know "bellissimo".', 'The ink ran. I read "thank you" in puddle.',
      'A card for the lighthouse. That\'s me! I think.'],
  ],
  5: [
    ['French card: "La jetée est magnifique! Merci, Stefy."', 'A card from Ju: "Mario Kart rematch. Bring a broom."', 'Card: "Une semaine, c\'est trop court. Revenez!"',
      'Card from the pier: "Je marche jusqu\'au bout!" Brave soul.', 'Ju: "Loser sweeps. Mikkel, your broom is ready." Rude. True.', 'A French card smells like perfume. Mine smells like fish.',
      'Card: "Bonne nuit, petite plage. À demain!" Sweet.'],
    ['French card. I read it. "Merci" and "plage". Win.', 'Ju\'s card says broom. I\'m doomed.', '"La jetée" means the pier. I said it to the sea. It nodded.',
      'Boss, a card with lavender in it. Real lavender. Smells like sun.', 'Cards are better than emails. They can\'t crash. Mostly.', 'I tried reading "Bonne nuit". I said "bone nuit". Wrong.',
      'Boss, a seagull sat on the postbox. The card is fine.'],
  ],
  6: [
    ['Tom: "Duckie is fine. Thanks, Stefy." Fourth word: Stefy.', 'A card with a star sticker. It was dark. Still pretty.', 'Emma: "Stars everywhere. Thank you for the night."',
      'Card: "La notte è bellissima." Even in my head it\'s Italian.', 'A card from the boar? No. A card about a boar. Brave boar.', 'Card with a moon: "Buonanotte, campeggio!"',
      'Tom, again: "Duckie says hi." Duckie says nothing. I know.'],
    ['Tom wrote twice. A record. Mark the date.', 'I read it by torch. It said: "Thanks." The torch glowed.', 'A card with a star. I want one. Staff stars.',
      'Boss, the boar left a card. Joke. It\'s just a muddy footprint.', '"Buonanotte" is on three cards. Italians love bed.', 'A card from Emma. The ink is silver. Cute.',
      'Night post. The best post. Quiet. Heavy with love.'],
  ],
  7: [
    ['All the cards come back today. Same words, bigger hearts.', 'A card for the festa: "Grazie, grazie, grazie!" Three!', 'Andri: "Gracias, jefa. El mejor verano." Best summer.',
      'Fisherman: "Il mare ti saluta. E anche io." Cute.', 'Card in German: "Beste Ferien. Ich werde Pilot!" Of course.', 'Dutch: "Tot volgend jaar!" Until next year. Yes.',
      'Card: "À l\'année prochaine!" Next year. I like it.'],
    ['A card for the festa, signed by everyone. Even Ricky. Behind the rope.', 'Boss, the whole camp wrote to you. I\'m in the margin. Proud margin.',
      '"Tot volgend jaar." I looked it up. Until next year. Yes.', 'Italian, Spanish, French, Dutch, German. Stefy\'s camp speaks everything.',
      'Last postcard. I won\'t read it. It\'s yours. Okay, quickly.', 'I\'ll keep one card in my pocket. For a bad day.', 'Boss, the postbox is smiling. Look at it.'],
  ],
};

export const POSTCARD_LINES = Object.entries(CARDS).flatMap(([day, [s, m]]) => [
  ...s.map((t, i) => line(`o_postbox_s_c${day}_${i + 1}`, 'S', t, { kind: 'object', area: 'gate', obj: 'postbox', day: Number(day) })),
  ...m.map((t, i) => line(`o_postbox_m_c${day}_${i + 1}`, 'M', t, { kind: 'object', area: 'gate', obj: 'postbox', day: Number(day) })),
]);
