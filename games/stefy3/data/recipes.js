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
};

export const RECIPES = {
  carbonara: {
    id: 'carbonara',
    name: 'Carbonara',
    note: [['1 heat on', 1], ['2 guanciale, wait', 2], ['3 pepper and pecorino, wait', 3], ['4 pasta', 1], ['5 heat OFF', 1], ['6 eggs', 1]],
    done: 'plated',
    steps: [
      { do: 'heat', on: true },
      { do: 'add', thing: 'guanciale', say: 'sizzle' },
      { do: 'wait', s: 10, pan: 'browning' },
      { do: 'add', thing: 'pepper' },
      { do: 'add', thing: 'pecorino' },
      { do: 'wait', s: 5, pan: 'browning' },
      { do: 'add', thing: 'pasta' },
      { do: 'heat', on: false, refuse: 'heatOff' },
      { do: 'add', thing: 'eggs' },
      { do: 'portion' },
      { do: 'portion' },
    ],
  },
  risotto: {
    id: 'risotto',
    name: 'Risotto',
    note: [['1 heat on', 1], ['2 rice, toast, wait', 2], ['3 stock, MIX, wait (x3)', 6], ['4 heat off', 1], ['5 butter and parmesan', 2]],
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
