/** recipes.js - her handwritten recipes for core/recipe.js: day 3's carbonara and day 7's risotto, step by step */
import { line } from './line.js';

// A step is one of: { do: 'heat', on } | { do: 'add', thing } | { do: 'wait', s } | { do: 'portion' }. Optional per step:
// `say` (a line said as the step becomes current), `refuse` (her line when something else is tried while it is current),
// `pan` (the pan's look while it is current), `mix` (a wait she guards: "MIX MIX MIX" if Mikkel hovers).
// `note`: the card by the stove, [text, how many steps the line covers]; the portions are not on it.

const D3 = { kind: 'job', day: 3 };
const D7 = { kind: 'job', day: 7 };

export const RECIPE_LINES = {
  sizzle: line('rc3_sizzle', 'S', 'Guanciale first. Listen to it.', D3),
  heatOff: line('rc3_heat_off', 'S', 'Heat off first. Or is omelette.', D3),
  waitPan: line('rc_wait', 'S', 'Wait. The pan is working.', { kind: 'reply' }),
  plated: line('rc3_plated', 'S', 'Carbonara. NO cream.', D3),
  toast: line('rc7_toast', 'S', 'Toast the rice. Dry. Wait.', D7),
  mix: line('rc7_mix', 'S', 'MIX MIX MIX.', D7),
  risottoDone: line('rc7_done', 'S', 'Risotto. For everyone.', D7),
  needThing: line('rc_need', 'S', 'From the crate first.', { kind: 'reply' }),
  // a mess on the card (playtest 4, 3.2): the pan shows it; Q tips it out
  mess_cream: line('rc_mess_cream', 'S', 'CREAM?! In MY pan? This never happened.', { kind: 'reply' }),
  mess_parmesan: line('rc_mess_parm', 'S', 'Parmesan. Wrong cheese. Nonna felt that.', { kind: 'reply' }),
  mess_scrambled: line('rc_mess_scr', 'S', 'Scrambled. Is omelette now. I said heat OFF.', { kind: 'reply' }),
  mess_raw: line('rc_mess_raw', 'S', 'Too soon. Raw. Patience, Stefy.', { kind: 'reply' }),
  mess_order: line('rc_mess_order', 'S', 'Wrong order. My own note, Stefy. Read it.', { kind: 'reply' }),
};

export const RECIPES = {
  carbonara: {
    id: 'carbonara',
    name: 'Carbonara',
    // her note on the card, [line, how many steps it covers]; the board: what is on the counter (two that never go in)
    note: [['1 heat ON', 1], ['2 guanciale, wait for crispy', 2], ['3 pepper, lots', 1], ['4 pasta', 2], ['5 heat OFF!!! (or is omelette)', 1],
      ['6 eggs + pecorino', 2]],
    footer: 'NO CREAM. never.',
    board: ['guanciale', 'pepper', 'pecorino', 'pasta', 'eggs', 'cream', 'parmesan'],
    steps: [
      { do: 'heat', on: true },
      { do: 'add', thing: 'guanciale', say: 'sizzle' },
      { do: 'wait', s: 8, pan: 'browning' },
      { do: 'add', thing: 'pepper' },
      { do: 'add', thing: 'pasta' },
      { do: 'wait', s: 4, pan: 'browning' },
      { do: 'heat', on: false, refuse: 'heatOff' },
      { do: 'add', thing: 'eggs' },
      { do: 'add', thing: 'pecorino' },
      // the dish is done as the card closes (not once both plates are out: three lines at once, the d3 text budget)
      { do: 'portion', say: 'plated' },
      { do: 'portion' },
    ],
  },
  risotto: {
    id: 'risotto',
    name: 'Risotto',
    note: [['1 heat on', 1], ['2 rice, toast, wait', 2], ['3 stock, MIX, wait (x3)', 6], ['4 heat off', 1], ['5 butter and parmesan', 2]],
    footer: 'still NO cream.',
    board: ['rice', 'stock', 'butter', 'parmesan', 'cream'],
    done: 'risottoDone',
    steps: [
      { do: 'heat', on: true },
      { do: 'add', thing: 'rice', say: 'toast' },
      { do: 'wait', s: 6, pan: 'browning' },
      { do: 'add', thing: 'stock' },
      { do: 'wait', s: 5, mix: true },
      { do: 'add', thing: 'stock' },
      { do: 'wait', s: 5, mix: true },
      { do: 'add', thing: 'stock' },
      { do: 'wait', s: 5, mix: true },
      { do: 'heat', on: false },
      { do: 'add', thing: 'butter' },
      { do: 'add', thing: 'parmesan' },
    ],
  },
};
