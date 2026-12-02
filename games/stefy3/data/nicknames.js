/** nicknames.js - every nickname Mikkel gives Stefy: the door it comes in, how the moment plays, and its lines */
// Danish (DK): she guesses from three choices, any order; a wrong guess gets a funnier line and is taken away.
// Italian (IT): she corrects him (doors 5 and 6). endingOnly: only in the ending (smukkeste).

const M = text => ({ speaker: 'Mikkel', kind: 'say', text, at: 'R' });
const S = text => ({ speaker: 'Stefy', kind: 'say', text, at: 'R' });
const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });

export const NICKNAMES = {
  mus: {
    door: 1, lang: 'DK',
    options: [
      { text: 'Mouse', right: true },
      { text: 'Muscle', reply: M('Muscle? Have you seen my arms? No. Not muscle.') },
      { text: 'Cheese', reply: M('Cheese is "ost". The mus eats the ost. Squeak.') },
    ],
    right: [S('A mouse. I am not a mouse.'), SELF('(She is a little bit a mouse. Small. Bites.)')],
  },
  søde: {
    door: 1, lang: 'DK',
    options: [
      { text: 'Soda', reply: M('Soda? I don\'t call you a fizzy drink. ...Not out loud.') },
      { text: 'Sweet', right: true },
      { text: 'Sad', reply: M('Sad is "trist". You are not trist. You are mean.') },
    ],
    right: [S('Sweet. I am not sweet. I am mean. Write it down.'), SELF('(Written down. Next to "sweet".)')],
  },
  filur: { door: 2, lang: 'DK' },
  fidus: { door: 2, lang: 'DK' },
  musling: { door: 3, lang: 'DK' },
  pusling: { door: 3, lang: 'DK' },
  putte: { door: 4, lang: 'DK' },
  smukke: { door: 4, lang: 'DK' },
  tesoro: { door: 5, lang: 'IT' },
  piccola: { door: 6, lang: 'IT' },
  smukkeste: { door: 6, lang: 'DK', endingOnly: true },
};
