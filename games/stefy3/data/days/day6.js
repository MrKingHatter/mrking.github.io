/** day6.js - day 6 (Night shift, outline-d6.md): Tom grabs Duckie; the torch, the fluff to the bins corner, Tom's basket; the moonflower rent */
import { line } from '../line.js';
import { OVERHEARD_AMBIENT } from '../overheard.js';

const N = { needed: true, day: 6 };
const STORY = { kind: 'story', needed: true, day: 6 };
const JOB = { kind: 'job', needed: true, day: 6 };
const REACT = { kind: 'job', day: 6 };
const WORK = { kind: 'work', day: 6 };
const OBJ = (obj) => ({ kind: 'object', obj, day: 6 });
// one look line per tuft, in the order she finds them
const FLUFF_S = ['Duckie\'s fluff. I\'ll stitch you back, Duckie.', 'More Duckie. I made you. I can fix you.', 'Last tuft. Tom, you owe me wool.'];

export const DAY6 = {
  day: 6,
  title: 'Day 6. Night shift',
  minutes: 6,
  mostOpen: 1,
  flower: 'moonflower',
  nickname: 'filur',
  noneHint: 'h6_none',
  noneRecall: 'r6_none',
  guests: ['tom'],
  cast: { emma: 'covePitch', cyclist: 'cyclistPitch' },
  // the night from the start, his torch lit (playtest 5, 6.6: most of the day was done without it)
  startTime: 'night',
  // the night shift's own track (data/music.js)
  music: { dusk: 'nightShift', night: 'nightShift' },
  nightShift: true,
  taught: ['move', 'space', 'q', 'e', 'eThis', 'eThere', 'r', 'n', 'h', 'talk', 'checkin', 'both'],
  // the rent (core/rent.js): the moonflower over the bins corner, open tonight; he picks it in the torchlight
  rent: { flower: 'moonflower', name: 'moonflower', spot: 'moonflower', spotName: 'the moonflower by the bins', ask: 'rent6_ask',
    give: ['rent6_give1', 'rent6_give2', 'rent6_give3'], jar: 'rent6_jar', builds: ['moonflowerPicked'] },

  jobs: [
    // the torch: his, lit from the start (core/day6.js marks it done as the night opens); her light is where he stands (core/torch.js)
    { id: 'j30', area: 'reception', need: 'torch', clue: 'weight', owner: 'M', ask: 'b6_took',
      steps: [{ who: 'M', kind: 'use', place: 'torchStand', dur: 1, say: ['w6_torch'], note: 'The torch: on its stand by the desk. E on it.' }],
      wrong: { S: true }, builds: [], done: 'j30_done', hint: 'h6_j30', recall: 'r6_j30', talk: ['t6_j30'] },
    // Duckie's fluff where Tom ran: three tufts down the main path and the oleander path to the bins corner (hers, in his light);
    // each picked up on the press, walking on at once (`now`; playtest 5, 6.1: she stood frozen and Space did nothing)
    { id: 'j34', area: 'oleander', need: 'Duckie', clue: 'hand', owner: 'S', ask: 'b6_mine',
      steps: [{ who: 'S', kind: 'use', place: 'fluff1', now: true, say: ['j34_f1'], note: 'Duckie\'s fluff: on the main path. Space on it.' },
        { who: 'S', kind: 'use', place: 'fluff2', now: true, say: ['j34_f2'], note: 'Duckie\'s fluff: on the oleander path. Space on it.' },
        { who: 'S', kind: 'use', place: 'fluff3', now: true, say: ['j34_f3'], note: 'Duckie\'s fluff: by the bins, south of the bar. Space on it.' }],
      wrong: { M: true }, builds: [], hint: 'h6_j34', recall: 'r6_j34', talk: ['t6_j34'] },
    // Tom's basket: Mikkel carries it to the bins (his thing, playtest 6 round 2), Tom walks to it, Duckie handed to Mikkel, who puts it back on the desk
    { id: 'jBasket', area: 'reception', guest: 'tom', need: 'basket', clue: 'hand', owner: 'S', ask: 'b6_bed',
      steps: [{ who: 'M', kind: 'pair', thing: 'tomBasket', place: 'basketSpot', dur: 1, note: 'Tom\'s basket: in front of reception, at its left end. E on it, then E by the bins, where Tom sleeps.' },
        { who: 'S', kind: 'use', place: 'tom', dur: 1.2, say: ['jb_tom'], hint: 'h6_basket2', note: 'Tom: asleep at the bins, south of the bar. Space on him: he climbs into his basket.' },
        { who: 'S', kind: 'pair', thing: 'duckieLoose', place: 'mikkel', hint: 'h6_basket3', note: 'Duckie: free at the bins. Space on Duckie, then Space on Mikkel.' },
        { who: 'M', kind: 'pair', thing: 'duckieLoose', place: 'duckieSpot', dur: 0.8, hint: 'h6_basket4', note: 'Duckie: in Mikkel\'s hands. E on the desk: he puts Duckie back.' }],
      wrong: {}, builds: ['tomBasket'], done: 'jb_done', hint: 'h6_basket', hintHeld: 'h6_basket_held', recall: 'r6_basket',
      recallHeld: 'r6_basket_held', talk: ['t6_basket'] },
  ],

  beats: [
    // Tom on the desk, Duckie in his mouth, out of the door, in the torchlight (core/day6.js); the asks come after it is seen
    { id: 'grab', on: { start: true } },
    { id: 'morning', on: { after: 'grab', wait: 3.5 }, say: ['b6_took', 'b6_mine', 'b6_torch_m'], exchange: true },
    { id: 'torch', on: { after: 'morning', read: true }, say: ['b6_light'], open: ['j34'] },
    // her "Found you" opens the bins exchange (the last tuft is picked on the press: its done line never waits behind it)
    { id: 'bins', on: { job: 'j34' }, say: ['j34_done', 'b6_hiss', 'b6_fair', 'b6_bed'], exchange: true, open: ['jBasket'] },
    { id: 'dusk', on: { jobs: ['j30', 'j34', 'jBasket'] }, dusk: true },
  ],

  instead: {},

  moments: {
    b6_took: { underWay: 'j34' },
    b6_mine: { underWay: 'j34' },
    b6_torch_m: { underWay: 'j34' },
    b6_light: { underWay: 'j34' },
    b6_bed: { underWay: 'jBasket' },
  },

  pan: [
    { add: 'tomBasket', obj: 'tomBasket', say: 'p6_basket' },
    { add: 'jar', obj: 'jar', say: 'p6_jar' },
  ],
  guestbook: 'gb6_caption',
  guestbookFlowers: 'gb6_flowers',
  duskLine: 'b6_porch',
  porch: ['po6_m', 'po6_s'],

  ambient: [
    // playtest 4 (voice pass): a quiet camp, at most three moments a day, each earned by a deed of hers
    { id: 'amb6_emma', area: 'cove', after: 'torch' },
    ...OVERHEARD_AMBIENT[6],
    { id: 'amb6_arm', since: 'j34' },
  ],

  lines: [
    // Duckie goes; the asks
    line('b6_took', 'M', 'Boss. Tom took Duckie.', STORY),
    line('b6_mine', 'S', 'Nobody steals from my staff. Only me.', STORY),
    line('b6_torch_m', 'M', 'My torch. I light, you look. Like always.', STORY),
    line('b6_light', 'S', 'I only see where it shines. Fluff!', STORY),
    line('b6_hiss', 'S', 'Tom. On Duckie. Under my moonflower.', STORY),
    line('b6_fair', 'M', 'He hisses at me. Fair.', STORY),
    line('b6_bed', 'S', 'He needs his own bed.', STORY),
    // the jobs' ends
    line('j30_done', 'M', 'Torch on. Where you go, I shine.', REACT),
    line('j34_f1', 'S', 'A tuft of Duckie. Tom, you bølle.', REACT),
    line('j34_f2', 'S', 'More fluff. Duckie is going bald.', REACT),
    line('j34_f3', 'S', 'The last tuft. Shh.', REACT),
    line('j34_done', 'S', 'Found you, thief.', REACT),
    line('jb_tom', 'S', 'Tom. Your bed. Come.', REACT),
    line('jb_done', 'M', 'Duckie is home. Crown still crooked.', JOB),
    line('w6_basket_down', 'S', 'His own bed. Right next to him.', WORK),
    // the rent: the moonflower, and Duckie, her first order
    line('rent6_ask', 'M', 'Filur. Rent. It opened tonight.', STORY),
    line('rent6_give1', 'M', 'Duckie was your first order.', STORY),
    line('rent6_give2', 'S', 'My first customer. Crooked crown. You paid. Is still weird.', STORY),
    line('rent6_give3', 'M', 'Best money I ever spent.', STORY),
    line('rent6_jar', 'S', 'Six. Shh. Tom is asleep in his basket.', STORY),
    // the dark
    line('w6_light_m', 'M', 'Here, boss. My light is on you.', WORK),
    line('w6_dark_s', 'S', 'Too dark here. Mikkel, bring the light!', WORK),
    line('w6_closer_s', 'S', 'A bit closer. It\'s right there.', WORK),
    // the dusk, the book, the porch
    line('p6_basket', 'S', 'Tom in his basket. Duckie back on the desk.', { kind: 'story', ...N }),
    line('p6_jar', 'S', 'Six flowers in my jar.', { kind: 'story', ...N }),
    line('gb6_caption', 'S', 'Day 6. Duckie came home.', { kind: 'postcard', ...N }),
    line('gb6_flowers', 'S', 'A moonflower. Rent, day six.', { kind: 'postcard', day: 6 }),
    line('b6_porch', 'M', 'Porch, boss? Quietly.', STORY),
    line('po6_m', 'M', 'Godnat, filur.', { kind: 'porch', ...N, tags: ['us'] }),
    line('po6_s', 'S', 'Shh. Tom is sleeping.', { kind: 'porch', ...N, tags: ['us'] }),
    // H and R with nothing open
    line('h6_none', 'M', 'Nothing open, boss. Duckie next.', WORK),
    line('r6_none', 'S', 'Nothing open. Where is Duckie?', WORK),
    // Hints: Mikkel names the place
    line('h6_j30', 'M', '...the torch, on its stand by the desk?', WORK),
    line('h6_j34', 'M', '...fluff, where Tom ran? Out of the door.', WORK),
    line('h6_basket', 'M', '...Tom\'s basket, in front of reception?', WORK),
    line('h6_basket2', 'M', '...Tom, asleep by the bins?', WORK),
    line('h6_basket3', 'M', '...Duckie, loose by the bins? Hand him to me.', WORK),
    line('h6_basket4', 'M', '...Duckie, in my hands? Back on the desk.', WORK),
    line('h6_basket_held', 'M', '...that basket, to Tom? By the bins.', WORK),
    // R: what was the job again (her words)
    line('r6_j30', 'S', 'Tom took Duckie. Torch first.', WORK),
    line('r6_j34', 'S', 'Follow Duckie\'s fluff. Where Tom ran.', WORK),
    line('r6_basket', 'S', 'Tom needs his own bed. Then Duckie is free.', WORK),
    line('r6_basket_held', 'S', 'His basket goes to him. By the bins.', WORK),
    // Space on Mikkel
    line('t6_j30', 'M', 'The torch is mine. Tall man, tall light.', WORK),
    line('t6_j34', 'M', 'The fluff is yours, boss. I just shine.', WORK),
    line('t6_basket', 'M', 'A basket. Cats love a basket. Trust me.', WORK),
    // the day's things and places (Space and E)
    line('w6_torch', 'M', 'Got it. One torch, one tall lighthouse.', WORK),
    line('o6_torchStand_s', 'S', 'His torch. On a stand. Very Mikkel.', OBJ('torchStand')),
    line('o6_torchStand_m', 'M', 'My torch. Danish winters trained me for this.', OBJ('torchStand')),
    ...[1, 2, 3].flatMap(n => [line(`o6_fluff${n}_s`, 'S', FLUFF_S[n - 1], OBJ('fluff' + n)),
      line(`o6_fluff${n}_m`, 'M', 'A trail. I hold the light.', OBJ('fluff' + n))]),
    line('o6_tomBasket_s', 'S', 'An empty basket. Nobody sleeps in it. Yet.', OBJ('tomBasket')),
    line('o6_tomBasket_m', 'M', 'A basket. Tom will hate it. Then love it. Cats.', OBJ('tomBasket')),
    line('o6_duckieLoose_s', 'S', 'Duckie! Warm. And a bit chewed.', OBJ('duckieLoose')),
    line('o6_duckieLoose_m', 'M', 'Tom guards it. Your hands, not mine.', OBJ('duckieLoose')),
    line('o6_moonflower_s', 'S', 'My moonflower. Only opens at night.', OBJ('moonflower')),
    line('o6_moonflower_m', 'M', 'Pale and shy. It opens in the dark.', OBJ('moonflower')),
    line('o6_bin_s', 'S', 'The camp bins. Fish bones from the fisherman. Tom\'s dinner.', OBJ('bin')),
    line('o6_bin_m', 'M', 'Bins. Why Tom lives here. Fish, every night.', OBJ('bin')),
    // the torch walk past the guests: one night line each at their spot
    line('amb6_emma', 'emma', 'Mikkel with a torch. A lighthouse with legs.', { kind: 'ambient', day: 6 }),
    line('amb6_fisher', 'fisherman', 'Night fishing. Shh. They bite now.', { kind: 'ambient', day: 6 }),
    line('amb6_pingu', 'joel', 'Ollie says Pingu is scared of the dark. Ollie is.', { kind: 'ambient', day: 6 }),
    line('amb6_arm', 'M', 'My torch arm fell asleep. Worth it. Look at you.', { kind: 'ambient', day: 6 }),
  ],
};
