/** notebook.js - her notebook (N): today's title, each ask with its current step, the rent, the guests and their hearts */
import { line } from '../data/line.js';
import { GUESTS } from '../data/guests.js';

// the icon flips this long when a line is added
export const FLIP_S = 1.2;

/** A job's ask in its asker's words: its `ask` line, else its recall line, else its need. */
function askText(g, job) {
  const l = g.lines.get(job.ask) || g.lines.get(job.recall);
  return l ? l.text : job.need || job.id;
}

/** A step's note: the thing, where it is, where it goes and the key (data/days/index.js fills one in when a day has none). */
export function noteOf(step) {
  return step?.note || '';
}

/**
 * The notebook's page: { title, asks: [{ job, ask, step, done }], rent, guests: [{ id, name, wish, heart, bench }] }.
 * An open ask shows the current step (jobs.nextStep); a done ask is crossed off.
 */
export function notebookModel(g) {
  const asks = [];
  for (const j of g.jobs.list) {
    if (j.state === 'hidden') continue;
    if (j.optional && j.state !== 'done' && !j.ask && !j.recall) continue;
    const st = j.state === 'open' ? g.jobs.nextStep(j) : null;
    asks.push({ job: j.id, ask: askText(g, j), step: st ? noteOf(st) : '', done: j.state === 'done' });
  }
  // who came with a guest shares that guest's row and heart (playtest 6 round 3: Ollie's own row had no wish to meet)
  const present = g.guests?.present() || [];
  const nameOf = (id) => g.m.people.get(id)?.name || id;
  const guests = present.filter(id => !GUESTS[id]?.with).map(id => {
    const mates = present.filter(f => GUESTS[f]?.with === id).map(nameOf);
    const name = [nameOf(id), ...mates].join(' & ');
    return { id, name, wish: g.guests.wishOf(id), heart: g.guests.hearts.has(id), bench: g.guests.onBench(id) };
  });
  return { title: g.day.title || `Day ${g.day.day}`, asks, rent: g.rent ? g.rent.note() : null, guests };
}

/** The lines of the page as plain text, in order (the icon flips when their count grows; the bots read them). */
export function notebookLines(g) {
  const nb = notebookModel(g);
  const rows = [nb.title];
  for (const a of nb.asks) {
    rows.push((a.done ? '[x] ' : '[ ] ') + a.ask);
    if (a.step) rows.push('    ' + a.step);
  }
  if (nb.rent) rows.push(nb.rent);
  for (const p of nb.guests) rows.push(`${p.heart ? '<3' : '  '} ${p.name}${p.wish ? ': ' + p.wish : ''}`);
  return rows;
}

/**
 * The notebook of a camp: N opens it (a key-closed modal), its icon flips when a line is added. `lines` the page now,
 * `flipAt` the time the last line came.
 */
export class Notebook {
  constructor(g) {
    this.g = g;
    this.count = 0;
    this.sig = '';
    this.flipAt = null;
    this.opened = 0;
  }

  /** Checks the page each frame: a new line (an ask, a step, the rent, a guest) flips the icon. */
  update() {
    const rows = notebookLines(this.g);
    const sig = rows.join('|');
    if (sig === this.sig) return;
    if (rows.length > this.count && this.sig) this.flipAt = this.g.t;
    this.count = rows.length;
    this.sig = sig;
  }

  /** The icon is flipping now. */
  flipping() {
    return this.flipAt !== null && this.g.t - this.flipAt < FLIP_S;
  }

  /** N: opens the page as a modal; N, Space or Esc closes it. */
  open() {
    const g = this.g;
    this.opened++;
    g.modal = {
      kind: 'notebook',
      input(inp) {
        if (inp.n || inp.space || inp.esc) g.modal = null;
      },
      keybar() {
        return [{ key: 'N', text: 'close the notebook', short: 'close' }];
      },
    };
    g.ev('notebook');
  }

  /** R: the ask and its step in one line of hers (the step as the notebook names it). */
  recallLine(job, step, base) {
    const b = typeof base === 'string' ? this.g.lines.get(base) : base;
    const ask = b ? b.text : askText(this.g, job);
    const note = noteOf(step);
    const l = line('r_note_' + job.id, 'S', note ? `${ask} ${note}` : ask, { kind: 'work' });
    // known by id like any line (the line log, the records)
    this.g.lines.byId.set(l.id, l);
    return l;
  }
}
