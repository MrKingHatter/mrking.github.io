/** folk.js - the guests' body builder: a drawn head (front, back, left) on a shared body, walk 4 and idle 2 each way */
// Body grids use placeholder digits swapped to the guest's keys before decoding: 1 top, 2 top shade, 3 arms (skin or
// sleeve), 4 legs, 5 hem / leg shade, 6 shoes; heads may use 7 and 8 (hair, hair shade). Heads are 16 wide rows,
// the neck included. The height counts a transparent row on top and one under the feet (as the signed sprites).
import { blank, paint, bob, swap } from './kit.js';

const TORSO_FRONT = [
  '...1111111111...',
  '...1111111111...',
  '...3.111111.3...',
  '...3.111111.3...',
  '...3.111111.3...',
  '...3.111111.3...',
  '...3.222222.3...',
  '.....444444.....',
];
const TORSO_LEFT = [
  '....11111111....',
  '.....1121111....',
  '.....1131111....',
  '.....1131111....',
  '.....1131111....',
  '.....1131111....',
  '.....2232222....',
  '.....444444.....',
];
const LEG_FRONT = '.....44..44.....';
const SHOE_FRONT = '....666..666....';

/** The torso's rows, shortened to n (6-8) by dropping middle rows. */
function torso(rows, n) {
  const out = rows.slice();
  while (out.length > n) out.splice(3, 1);
  return out;
}

/** Left-facing legs over n rows: stand, the stride (feet apart) and the passing frame. */
function legsLeft(n, kind) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const r = blank(16).split('');
    const k = n > 1 ? i / (n - 1) : 1;
    if (kind === 'stand') {
      r[6] = r[7] = r[8] = '4';
    } else if (kind === 'stride' || kind === 'stride2') {
      const spread = Math.round(k * (kind === 'stride' ? 3 : 2));
      r[6 - spread] = r[7 - spread] = '4';
      r[8 + spread] = r[9 + spread] = '4';
    } else {
      r[6] = r[7] = '4';
      if (i < n / 2) r[8] = r[9] = '4';
    }
    rows.push(r.join(''));
  }
  const last = rows[n - 1].split('');
  const shoe = last.map((c) => (c === '4' ? '6' : '.'));
  const first = shoe.indexOf('6');
  if (first > 0) shoe[first - 1] = '6';
  rows.push(shoe.join(''));
  return rows;
}

/**
 * A guest's actor def. spec: h (height with the two transparent rows), head { front, back, left } (rows, neck last),
 * keys { 1..8: CHAR_PAL keys }, torso (rows, 6-8; default 8), skirt (leg rows drawn as a skirt in key 1), extra
 * (a key map merged over CHAR_PAL for props), over { front, back, left } (paint edits over the finished grid, e.g. hair
 * on the shoulders), poses (frontGrid, bodyTop) => { <action>: [grids] }, front only.
 */
export function folk(spec) {
  const tl = spec.torso || 8;
  const built = {};
  const parts = {};
  for (const f of ['front', 'back', 'left']) {
    const head = spec.head[f];
    if (!head) continue;
    const legRows = spec.h - 2 - head.length - tl - 1;
    if (legRows < 2) throw new Error(`folk ${spec.name}: ${f} is too short for its head and torso`);
    const body = torso(f === 'left' ? TORSO_LEFT : TORSO_FRONT, tl);
    let legs;
    if (f === 'left') legs = legsLeft(legRows, 'stand');
    else legs = [...Array(legRows).fill(LEG_FRONT), SHOE_FRONT];
    if (spec.skirt) {
      for (let i = 0; i < Math.min(spec.skirt, legRows); i++) legs[i] = f === 'left' ? '....1111111.....' : '....11111111....';
    }
    const top = [blank(16), ...head, ...body];
    parts[f] = { top, legRows, bodyTop: 1 + head.length };
    built[f] = [...top, ...legs, blank(16)];
  }
  const keyed = (g) => swap(g, spec.keys);
  const fin = (f, g) => keyed(spec.over && spec.over[f] ? paint(g, spec.over[f](parts[f].bodyTop)) : g);
  const front = fin('front', built.front);
  if (!built.back) return { actions: { idle: { front: [front, bob(front, parts.front.bodyTop + 3)] } }, keys: spec.extra, front };
  const back = fin('back', built.back);
  const left = fin('left', built.left);
  const shoeRow = spec.h - 2;
  const footL = [[0, shoeRow - 1, keyed(['....666..55.....'])[0]], [0, shoeRow, keyed(['.........666....'])[0]]];
  const footR = [[0, shoeRow - 1, keyed(['.....55..666....'])[0]], [0, shoeRow, keyed(['....666.........'])[0]]];
  const walkOf = (g) => [g, paint(g, footL), g, paint(g, footR)];
  const mid = parts.front.bodyTop + 3;
  const idleOf = (g) => [g, bob(g, mid)];
  const leftOf = (kind) => {
    const p = parts.left;
    const g = [...p.top, ...legsLeft(p.legRows, kind), blank(16)];
    return fin('left', spec.skirt ? paint(g, Array.from({ length: Math.min(spec.skirt, p.legRows) }, (_, i) => [0, p.top.length + i, '....1111111.....'])) : g);
  };
  const def = {
    actions: {
      idle: { front: idleOf(front), back: idleOf(back), left: idleOf(left) },
      walk: { front: walkOf(front), back: walkOf(back), left: [leftOf('stride'), left, leftOf('stride2'), leftOf('pass')] },
    },
  };
  if (spec.extra) def.keys = spec.extra;
  if (spec.poses) {
    for (const [name, frames] of Object.entries(spec.poses(front, parts.front.bodyTop))) def.actions[name] = { front: frames };
  }
  return def;
}

/** A stranger (front only): idle 2 and a looped action 2 from loop(frontGrid, bodyTop). */
export function stranger(spec) {
  const d = folk({ ...spec, poses: null });
  const front = d.actions.idle.front[0];
  const top = 1 + spec.head.front.length;
  const out = { actions: { idle: { front: d.actions.idle.front }, loop: { front: spec.loop(front, top) } } };
  if (spec.extra) out.keys = spec.extra;
  return out;
}
