/** toys.js - the little toys' reactions: skipping stones and the crocheted plush left on a pitch */
import { line } from './line.js';

const TOY = { kind: 'toy', area: 'beach' };

export const TOY_LINES = [
  line('toy_stones_s1', 'S', 'Plop. Okay. It was a bad stone.', { ...TOY, obj: 'stones' }),
  line('toy_stones_s2', 'S', 'Skip, skip, skip! Look at that!', { ...TOY, obj: 'stones' }),
  line('toy_stones_s3', 'S', 'Five skips. A record. Mikkel, applaud.', { ...TOY, obj: 'stones' }),
  line('toy_stones_m1', 'M', 'Plop. That one was cursed.', { ...TOY, obj: 'stones' }),
  line('toy_stones_m2', 'M', 'Three! Boss, did you see?', { ...TOY, obj: 'stones' }),
  line('toy_stones_m3', 'M', 'A record. I\'ll tell the sea.', { ...TOY, obj: 'stones' }),
  line('toy_plush_s1', 'S', 'A little crochet friend. For your pitch. Look after it.', { kind: 'toy', area: 'upper', obj: 'plush' }),
  line('toy_plush_s2', 'S', 'It sits there. Looking cute. My work.', { kind: 'toy', area: 'upper', obj: 'plush' }),
  line('toy_plush_m1', 'M', 'It\'s tiny. And soft. Don\'t sit on it.', { kind: 'toy', area: 'upper', obj: 'plush' }),
  line('toy_plush_m2', 'M', 'Guests will love it. I do.', { kind: 'toy', area: 'upper', obj: 'plush' }),
];
