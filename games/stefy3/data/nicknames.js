/** nicknames.js - every nickname Mikkel gives Stefy: the door it comes in, how the moment plays, and its lines */
// Danish (DK): she guesses from three choices, any order; a wrong guess gets a funnier line and is taken away.
// Italian (IT): she corrects him (doors 5 and 6). endingOnly: only in the ending (smukkeste). meaning: what the
// ending's card says it means.

const M = text => ({ speaker: 'Mikkel', kind: 'say', text, at: 'R' });
const S = text => ({ speaker: 'Stefy', kind: 'say', text, at: 'R' });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });

export const NICKNAMES = {
  mus: {
    door: 1, lang: 'DK', meaning: 'mouse',
    options: [
      { text: 'Mouse', right: true },
      { text: 'Muscle', reply: M('Muscle? Have you seen my arms? No. Not muscle.') },
      { text: 'Cheese', reply: M('Cheese is "ost". The mus eats the ost. Squeak.') },
    ],
    right: [S('A mouse. I am not a mouse.'), SELF('(She is a little bit a mouse. Small. Bites.)')],
  },
  søde: {
    door: 1, lang: 'DK', meaning: 'sweet',
    options: [
      { text: 'Soda', reply: M('Soda? I don\'t call you a fizzy drink. ...Not out loud.') },
      { text: 'Sweet', right: true },
      { text: 'Sad', reply: M('Sad is "trist". You are not trist. You are mean.') },
    ],
    right: [S('Sweet. I am not sweet. I am mean. Write it down.'), SELF('(Written down. Next to "sweet".)')],
  },
  filur: {
    door: 2, lang: 'DK', meaning: 'rascal',
    options: [
      { text: 'Rascal', right: true },
      { text: 'Filler', reply: M('Filler? No. I fill nothing. I am a flat-pack of trouble.') },
      { text: 'Fur', reply: M('Fur is "pels". I am not wearing you. ...Yet.') },
    ],
    right: [S('A rascal. Takes one to know one. I took your loot, by the way.'), SELF('(She pockets the bonus loot. Rascal.)')],
  },
  fidus: {
    door: 2, lang: 'DK', meaning: 'trick',
    options: [
      { text: 'Trick', right: true },
      { text: 'Fiddle', reply: M('Fiddle? I do not play the violin. I play you.') },
      { text: 'Fish', reply: M('Fish is "fisk". You are not a fisk. You are a shark. Nice one.') },
    ],
    right: [S('A trick. I looked it up. Rude.'), SELF('(She looked it up. For me. I will not smile.)')],
  },
  musling: {
    door: 3, lang: 'DK', meaning: 'little mouse',
    options: [
      { text: 'Little mouse', right: true },
      { text: 'Mussel', reply: M('Mussel? I don\'t call you a seafood. Musling is small, like a mus.') },
      { text: 'Muzzle', reply: M('Muzzle? That\'s for dogs. You talk too much for a dog.') },
    ],
    right: [S('A little mouse. Again with the mice.'), SELF('(She said "again". She is counting them. Good.)')],
  },
  pusling: {
    door: 3, lang: 'DK', meaning: 'little rascal',
    options: [
      { text: 'Pussycat', reply: M('Pussycat? You wish. Pusling is smaller than that.') },
      { text: 'Little rascal', right: true },
      { text: 'Pulling', reply: M('Pulling? I am not pulling your leg. ...Okay, a little.') },
    ],
    right: [S('A little rascal. Says the man who weaves in the dark.'), SELF('(Rascal. Yes. A tiny one. I will take it.)')],
  },
  putte: {
    door: 4, lang: 'DK', meaning: 'little one',
    options: [
      { text: 'Putty', reply: M('Putty? Window glue? No. A putte is small and cosy.') },
      { text: 'Little one', right: true },
      { text: 'Potato', reply: M('Potato is "kartoffel". I am the sad potato. You said so.') },
    ],
    right: [S('Little one. I am not little. I am fun-sized.'), SELF('(Fun-sized. And she held a whole Mikkel on a rope.)')],
  },
  smukke: {
    door: 4, lang: 'DK', meaning: 'beautiful',
    options: [
      { text: 'Smoky', reply: M('Smoky was my oven. Not you. Never you.') },
      { text: 'Smug', reply: M('Smug is "selvglad". That is me. Right now.') },
      { text: 'Beautiful', right: true },
    ],
    right: [S('Beautiful. ...The air is thin up here. You are confused.'), SELF('(Not confused. Thin air, clear head, Stefy.)')],
  },
  // Italian: he tries it, she corrects his accent (the choices are his three tries; the wrong ones get her correction).
  tesoro: {
    door: 5, lang: 'IT', meaning: 'treasure',
    options: [
      { text: 'TEE-so-ro', reply: S('TEE? Like tea? No. Te-SO-ro. Again.') },
      { text: 'tez-OR-oh', reply: S('Tez-OR-oh is not a word. Not in any country. Again.') },
      { text: 'te-SO-ro', right: true },
    ],
    right: [S('Te-SO-ro. Better. It means treasure. Don\'t get ideas.'), SELF('(Treasure. Corrected, approved, and she smiled. On camera.)')],
  },
  // Door 6: he calls her brother piccola; she makes him say who piccola really is (his three tries on the wheel).
  piccola: {
    door: 6, lang: 'IT', meaning: 'little one',
    options: [
      { text: 'Your brother', reply: S('My brother is two metres tall. Not piccola. Again.') },
      { text: 'Nonna Rosa', reply: S('Nonna Rosa will hit you with a spoon. Again.') },
      { text: 'Stefy', right: true },
    ],
    right: [S('Me. Only me. Say it to my brother again and you sleep in the snow.'),
      SELF('(Piccola. Corrected, approved, and her brother is still laughing.)')],
  },
  smukkeste: { door: 6, lang: 'DK', endingOnly: true, meaning: 'the most beautiful' },
};
