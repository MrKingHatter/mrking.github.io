/** nickname.js - the nickname moment: Danish = three guesses on the wheel, any order; Italian = she corrects him */
import { NICKNAMES } from '../data/nicknames.js';

/**
 * One nickname moment on a Wheel. `open(wheel, center, now)` shows the choices; `pick(i)` returns
 * { right, lines }: a wrong guess gets its funnier line and leaves the wheel; the right one collects the nickname.
 */
export class NicknameMoment {
  constructor(id) {
    const n = NICKNAMES[id];
    if (!n) throw new Error('stefy3: unknown nickname ' + id);
    this.id = id;
    this.def = n;
    this.wrong = [];
    this.done = false;
  }

  open(wheel, center, now) {
    wheel.open(this.def.options.map(o => ({ ...o })), center, now);
  }

  pick(wheel, i) {
    const opt = wheel.options[i];
    if (!opt) return null;
    if (opt.right) {
      this.done = true;
      wheel.close();
      return { right: true, lines: this.def.right };
    }
    this.wrong.push(opt.text);
    wheel.remove(i);
    return { right: false, lines: [opt.reply] };
  }
}

/** Adds a nickname to her collection (kept across replays). Returns true when it is new. */
export function collectNickname(progress, id) {
  if (progress.data.nicknames.includes(id)) return false;
  progress.data.nicknames = [...progress.data.nicknames, id];
  progress.save();
  return true;
}

/** The nickname his texts use for a door: door 1 uses "søde"; later doors the last one collected. */
export function textNickname(progress, door) {
  if (door === 1) return 'søde';
  const list = progress.data.nicknames.filter(n => !NICKNAMES[n]?.endingOnly);
  return list.length ? list[list.length - 1] : 'søde';
}
