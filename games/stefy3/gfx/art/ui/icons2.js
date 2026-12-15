/** icons2.js - the need and thing icons of days 2-7 (A2), and the friends' face chips; the sample's 5x5 and 10x10 style */
// Keys: UI_KEYS (gfx/art/ui/icons.js). No outline, as day 1's icons. Names are lower case, as the objects' `icon`.

/** Later days' need and thing icons by name. */
export const ICONS2 = {
  // day 2: check-ins and the beach (sun and wave: the picture map's pitches)
  sun: ['F.F.F', '.FFF.', 'FFfFF', '.FFF.', 'F.F.F'],
  wave: ['.....', '.D...', 'DdD.D', 'd.dDd', 'DDDDD'],
  parasol: ['UNUNU', '.UNU.', '..7..', '..7..', '..7..'],
  penguin: ['.xx..', 'xvvx.', 'xOvx.', 'xvvx.', '.OO..'],
  flowers: ['U.D.L', '2U2L2', '.222.', '..2..', '..2..'],
  box: ['.U.F.', '.1.1.', '77777', '78887', '77777'],
  rock: ['.aaa.', 'aaaaA', 'aaaAA', 'aAAAA', '.AAA.'],
  seagull: ['vv.vv', '.vVv.', '..F..'],
  bun: ['.666.', '66766', '67776', '66666', '.888.'],
  bubble: ['.lll.', 'l.n.l', 'l...l', 'l...l', '.lll.'],
  spade: ['..7..', '..7..', '..7..', '.aaa.', '..a..'],
  bucket: ['a...a', 'DDDDD', 'DdDDD', '.DDD.'],
  // day 3: the bar, the kitchen, the bridge, the wasps
  stool: ['TTTTT', '.t.t.', '.8.8.', '.888.', '.8.8.'],
  menu: ['88888', '8xxx8', '8nxx8', '8xxn8', '8...8'],
  chalk: ['...nn', '..nn.', '.nn..', 'nn...'],
  pan: ['aaaa.', 'aAAa.', 'aAAa8', '.aa.8'],
  pot: ['a...a', 'aDDDa', 'aDdDa', 'aaaaa', '.A.A.'],
  guanciale: ['.NNN.', 'NUNUN', 'UNUNU', 'NUNUN', '.NNN.'],
  plate: ['.vvv.', 'vVYVv', 'vYYYv', 'vVYVv', '.vvv.'],
  pizza: ['..Y..', '.YEY.', 'YEYEY', 'YYYYY', '66666'],
  plank: ['67777', '77778', '88888'],
  rope: ['.KKK.', 'KK.KK', 'K...K', 'KK.KK', '.KKK.'],
  axe: ['..aa8', '.aaA8', '..aa8', '....8', '....8'],
  bridge: ['77777', '8.8.8', '8...8'],
  // day 4-5: the storm's branch and the sign's fallen letters
  branch: ['...2.', '.2.7.', '77777', '.7.2.', '2....'],
  m: ['x...x', 'xx.xx', 'x.x.x', 'x...x', 'x...x'],
  p: ['xxxx.', 'x...x', 'xxxx.', 'x....', 'x....'],
  g: ['.xxx.', 'x....', 'x.xxx', 'x...x', '.xxx.'],
  tray: ['aaaaa', 'aAAAa', 'aaaaa'],
  wasp: ['.l.l.', '.lYl.', 'xYxYx', '.YxY.', '..x..'],
  jam: ['.aaa.', '.EEE.', 'EmEEE', 'EEEmE', '.EEE.'],
  // day 4: the storm
  nest: ['.l.l.', '7lll7', '78887', '.777.'],
  egg: ['.ll.', 'lnll', 'llll', '.ll.'],
  pillow: ['vvvvv', 'vnvvV', 'vvvvV', 'VVVVV'],
  lamp: ['.aaa.', '.iIi.', '.iIi.', '.aaa.', '..A..'],
  flytrap: ['1m1..', '.2.1m', '.2.2.', 'TTTTT', '.ttt.'],
  rose: ['.EE..', 'EmEE.', '.E1..', '..1..', '.11..'],
  cactus: ['..1..', '1.1..', '111.1', '..111', '..1..'],
  wind: ['.vvv.', '...vv', 'vvvv.', '.....', 'vvv..'],
  peg: ['..a..', '.aAa.', '..a..', '..a..', '..A..'],
  // day 5: rebuilding, the lanterns, the pier evening
  broom: ['..7..', '..7..', '..7..', '.YYY.', 'YYYYY'],
  nail: ['aaa..', '.a...', '.a...', '.a...', '.A...'],
  crate: ['77777', '78787', '77777', '78787', '77777'],
  lantern: ['..Z..', '.ZZZ.', '.iIi.', '.iIi.', '.ZZZ.'],
  driftwood: ['aaaa.', 'AAaaa'],
  planks: ['aaaa.', 'AAaaa', 'aaaa.'],
  guitar: ['....8', '...88', '.qqq.', 'qqoq.', '.qq..'],
  baguette: ['....Y', '...YY', '..YY.', '.YY..', 'YY...'],
  flag: ['KEvEE', 'Kvvvv', 'KEvEE', 'K....', 'K....'],
  // day 6: the night shift
  torch: ['aaaFi', 'AAAFi'],
  key: ['FFF..', 'F.F..', 'FFF..', '.F...', '.FF..'],
  towel: ['DDDDD', 'nnnnn', 'DDDDD', 'nnnnn', 'DDDDD'],
  bin: ['33333', '.222.', '.212.', '.222.', '.222.'],
  fluff: ['vv...', 'vv.vv', '...vv'],
  duckie: ['..FfF', '.vvv.', 'vevvV', 'vvOOV', '.VVV.'],
  basket: ['7...7', '77777', '78787', '.777.'],
  moon: ['.MMM.', 'MM...', 'M....', 'MM...', '.MMM.'],
  // day 7: the festa
  bunting: ['ZZZZZ', 'DUF1D', 'D.F.D'],
  cake: ['.i.i.', '.U.U.', 'NNNNN', 'UUUUU', 'NNNNN'],
  firework: ['..F..', '.FFF.', 'FFIFF', '.FFF.', '..F..'],
  note: ['..xxx', '..x.x', '..x..', 'xxx..', 'xx...'],
  book: ['bwwWb', 'bwwWb', 'bwwWb', 'bbbbb'],
  cards: ['vvv..', 'vEvv.', 'vvvEv', '.vvvv'],
  yarn: ['.DDD.', 'DdDDD', 'DDdDD', '.DDD.'],
  binoculars: ['xx.xx', 'xxxxx', 'xl.lx'],
};

/** The friends' face chips (10 x 10), as the day 1 cast's. */
export const FACES2 = {
  joel: ['..XXXXXX..', '.XXXXXXXX.', '.xxxxxxxx.', '.ssssssss.', '.sesssses.', '.ssssssss.', '.EssmmssE.', '.EEEEEEEE.', '..EEqqEE..', '...EEEE...'],
  ollie: ['...wwww...', '..wwwwww..', '.wwWwwWww.', '.wWssssWw.', '.ssssssss.', '.sesssses.', '.ssssssss.', '.sssmmsss.', '..ssssss..', '...ssss...'],
  andri: ['..hhhhhh..', '.hHHHHHHh.', 'hHHHHHHHHh', 'hHssssssHh', 'hgeggggegh', 'hggssssggh', 'hHssssssHh', 'hHssmmssHh', 'hH.ssss.Hh', 'hH......Hh'],
  ricky: ['...HHHH...', '..HjjHHH..', '.HHHHjjHH.', '.HHssssHH.', '.xxxxxxxx.', '.sxxssxxs.', '.ssssssss.', '.sssmmsss.', '..ssssss..', '...ssss...'],
  brambuska: ['...RRRR...', '..RrRRrR..', '.RRRRRRRR.', '.RssssssR.', '.gegssgeg.', '.ssssssss.', '.RssmmssR.', '.RRRRRRRR.', '..RRRRRR..', '...ssss...'],
  liiv: ['..qqqqqq..', '.qqrqqrqq.', 'qqqqqqqqqq', 'qrssssssrq', 'qVeVssVeVq', 'qssssssssq', 'qsssmmsssq', 'qq.ssss.qq', 'qq......qq', '..........'],
  ju: ['..rrrrrr..', '.rRqrrqRr.', 'rRqRrrRqRr', 'rqssssssqr', 'Rsesssseqr', 'qssssssssR', 'RqssmmssqR', 'rR.ssss.Rr', 'rq......qr', '..........'],
  // day 2's other guests, so the job board shows who waits to check in (blind d2-2: three white speech boxes)
  fisherman: ['..GGGGGG..', '.GGGGGGGG.', 'GGGGGGGGGG', '.XssssssX.', '.sesssses.', '.ssssssss.', '.XssmmssX.', '.XXXXXXXX.', '..XXXXXX..', '..........'],
  germanKid: ['..yyyyyy..', '.yyyyyyyy.', '.yYssssYy.', '.ssssssss.', '.sesssses.', '.ssssssss.', '.sssmmsss.', '..ssssss..', '...ssss...', '..........'],
  dutchWoman: ['....yy....', '...yYYy...', '..yyyyyy..', '.yYssssYy.', '.ssssssss.', '.sesssses.', '.ssssssss.', '.sssmmsss.', '..ssssss..', '...ssss...'],
  // day 3's Tom (Hey! Your bridge is gone): brown hair and a beard
  // day 4's Charmie (Liiv's little white dog): floppy ears, black eyes and nose
  charmie: ['..........', '.vv....vv.', '.vVvvvvVv.', '..vvvvvv..', '..vevvev..', '..vvvvvv..', '..vvOOvv..', '...vvvv...', '..........', '..........'],
  tom: ['..hhhhhh..', '.hHHHHHHh.', '.hHHHHHHh.', '.hHssssHh.', '.hesssseh.', '.hssssssh.', '.hhhmmhhh.', '..hhhhhh..', '...hhhh...', '..........'],
};
