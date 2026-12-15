/**
 * bubbles.js - one line at a time: priorities, the needed queue, reading time, R to repeat, the line log, the text
 * measures. Every worded line is said in the line box (core/linebox.js), typed out (TYPE_CPS); overheard talk and chatter
 * are said there too, but only while their speaker is in view. A line lives while its moment does (the game's `over`
 * / `obsolete`): it closes the moment that ends, and a waiting one whose moment passed is dropped, never shown late. Lines
 * said together (an opener and its reply) share a `conv`: they show in order, and when one is dropped or cut the rest go
 * with it. Under a modal or the day's end card the box is hidden and the line's clock stands still.
 */
import { readTime, typeTime, PRIORITY, BUDGET, TYPE_CPS } from '../data/pacing.js';
import { BOX_ROWS, boxRows, heardNear } from './linebox.js';

const LOG_MAX = 30;
const AMBIENT_SHARE_WINDOW_S = 90;
const STAY_MOVE_PX = 48;
const STAY_CAP_S = 1;
// her own look stays at least this long before walking off closes it
const REPLY_WALK_S = 1;
// an overheard line whose speaker walks out of view closes after this
const WALKED_S = 0.5;
// a needed or done line stays up at least this long (and until it has typed out): her own key reply waits for it instead
// of cutting it short
const HOLD_S = 1.5;
const holdOf = (item) => Math.max(HOLD_S, typeTime(item.line.text) + 0.3);
// a story or needed line of someone out of view waits for them to come into view, at most this long (class 1: off-screen
// speakers wait; P3-full-05/09/10: the Dutch woman, Liiv and Ju spoke from a screen away)
export const VIEW_WAIT_S = 45;

export class Bubbles {
  /** @param {Map<string, object>} lines - every line by id */
  constructor(lines) {
    this._lines = lines;
    this.current = null;
    this.queue = [];
    this.log = [];
    this.records = [];
    this.lastShown = null;
    this.t = 0;
    this.reshows = 0;
    this.lost = 0;
    this.cutShort = 0;
    this.staleDropped = 0;
    this.obsoleteDropped = 0;
    this.staleCut = 0;
    this.convDropped = 0;
    this._deadConv = new Set();
    this.obsolete = null;
    // set by the game: (item, start) => a world bubble's speaker is in view (start: well inside, room over the head);
    // (line) => its moment is over for good (its job got done)
    this.inView = null;
    // set by the game: (item) => the speaker of a story or needed line can be seen (or there is no one to wait for)
    this.seen = null;
    this.viewWaited = 0;
    this.over = null;
    // set by the game: (line) => a done line, never stale by the clock; () => a modal is up; () => the box is
    // hidden (a modal, the guest book or the end card): the line up waits unread, nothing new comes up
    this.keeps = null;
    this.frozen = null;
    this.hold = null;
    this.blocked = null;
    // set by the game: (who) => the name the box leads a line with
    this.nameOf = null;
    this._holdFrom = null;
    // set by the game: (line) => the id of a short line said instead of a request dropped unshown, or null
    this.instead = null;
    this.held = null;
    this.offscreenDropped = 0;
    this.walkedAway = 0;
    this.rushedAt = null;
    this.maxOnScreen = 0;
    this._ambientTimes = [];
  }

  line(id) {
    return this._lines.get(id) || null;
  }

  /**
   * Shows or queues a line. kind: 'reply' (her own key press) | 'needed' | 'hint' | 'work' | 'walktalk' | 'overheard'
   * | 'chatter'. speaker: the actor id the bubble sits on. Returns true when it is (or will be) shown.
   */
  say(idOrLine, kind, speaker, at = null, conv = null) {
    const line = typeof idOrLine === 'string' ? this.line(idOrLine) : idOrLine;
    if (!line) return false;
    if (conv && this._deadConv.has(conv)) return false;
    if (line.kind === 'story' && kind !== 'reply' && this._saidStory(line.id)) return false;
    const item = { line, kind, speaker: speaker || line.who, needed: !!line.needed, at, bornAt: this.t, conv, keep: !!this.keeps?.(line) };
    const ok = this._say(item);
    if (!ok && conv) this.cancel(conv);
    return ok;
  }

  /** Marks a line said by H as a hint (drawn in the hint's frame), wherever it is: up, held behind a needed line or waiting. */
  markHint(id) {
    for (const q of [this.current, this.held, ...this.queue]) if (q && q.line.id === id) q.hint = true;
  }

  /**
   * Says a line once everything up or waiting now has been said, never cutting it (Round 16: her R or H while a job is
   * still being asked for answers after the request). Returns true when it is (or will be) shown.
   */
  sayAfter(idOrLine, kind, speaker) {
    const line = typeof idOrLine === 'string' ? this.line(idOrLine) : idOrLine;
    if (!line) return false;
    if (!this.current && !this.queue.length) return this.say(line, kind, speaker);
    if (this.queue.some(q => q.line.id === line.id)) return true;
    this.queue.push({ line, kind, speaker: speaker || line.who, needed: !!line.needed, at: null, bornAt: this.t, conv: null, keep: false,
      queuedAt: this.t, staleAt: Infinity });
    return true;
  }

  /** A story line is said once: not again when it was read, is up, or waits (a cut one comes back only as its own re-show). */
  _saidStory(id) {
    return this.current?.line.id === id || this.queue.some(q => q.line.id === id) || this.records.some(r => r.id === id && !r.interrupted);
  }

  /** A story or needed line whose speaker is out of view, and has not yet waited VIEW_WAIT_S for them: it waits. */
  _waitsView(item) {
    if (!item || !this.seen || item.kind === 'reply' || item.at || item.speaker === 'S' || heardNear(item)) return false;
    if (!item.needed && item.line.kind !== 'story') return false;
    return (item.viewWait || 0) < VIEW_WAIT_S && !this.seen(item);
  }

  _say(item) {
    const { line, kind } = item;
    // a line whose moment is already over as it comes (her ladder line with the ladder already in his hands) is never
    // shown, not even for a frame: dropped as a waiting one is, with the day's short line in its place
    if (kind !== 'reply' && this._past(item)) {
      this.obsoleteDropped++;
      const r = this.instead?.(line);
      if (r && r !== line.id) this.say(r, 'needed', this.line(r)?.who);
      return false;
    }
    if (kind === 'reply') {
      // her press while needed lines still wait (or cutting one short): she acts faster than she reads
      const cur = this.current;
      // a needed or done line just shown is read first: her reply comes once it has had HOLD_S (not in a modal)
      if (cur && cur.kind === 'needed' && !cur.reshow && this.t - cur.start < holdOf(cur) && !this.frozen?.()) {
        this.held = item;
        return true;
      }
      this.held = null;
      // the same reply again while it is up (a flower picked after a flower) is the one line, read again from now: the
      // box does not flash a new copy of it
      if (cur && cur.kind === 'reply' && cur.line === line && cur.speaker === item.speaker && !this.hidden) {
        cur.min = this.t - cur.start + readTime(line.text);
        return true;
      }
      if (this.queue.some(q => q.needed) || (cur && cur.needed && this.t - cur.start < cur.min)) this.rushedAt = this.t;
      this._interrupt();
      this._show(item);
      return true;
    }
    // needed lines (plan 2.4: required to progress) always wait their turn and show
    if (item.needed) {
      // an exchange is one unit: a line whose conversation still has an earlier line waiting (his "Ciao bølle!" for
      // him to come into view) waits behind it, so the reactions never come before the line they react to
      const behind = !!item.conv && this.queue.some(q => q.conv === item.conv);
      if (!this.current && !this.blocked?.() && !behind && !this._waitsView(item)) this._show(item);
      else this.queue.push({ ...item, queuedAt: this.t });
      return true;
    }
    const prio = PRIORITY[kind] ?? 0;
    const ambient = prio <= PRIORITY.walktalk;
    // the second half of an exchange waits for the first, never cuts it (an overheard reply after its opener)
    if (item.conv && this.current?.conv === item.conv) {
      if (this.queue.some(q => q.line.id === line.id)) return false;
      this.queue.push({ ...item, queuedAt: this.t, staleAt: this.t + BUDGET.flavourStaleS });
      return true;
    }
    // a world bubble from someone out of view is let go, never held for them (the box says every other line wherever they are)
    if (heardNear(item) && this.inView && !this.inView(item, true)) return false;
    // a story line of someone out of view waits for them (the update loop lets it go ahead once they are seen)
    if (this._waitsView(item)) {
      if (this.queue.some(q => q.line.id === line.id)) return true;
      this.queue.push({ ...item, queuedAt: this.t, staleAt: Infinity });
      return true;
    }
    if (this.blocked?.() && !this.current) {
      // a modal about the actors is open: nothing else speaks over it
      if (ambient || this.queue.some(q => q.line.id === line.id)) return false;
      item.staleAt = this.t + BUDGET.flavourStaleS;
      this.queue.push({ ...item, queuedAt: this.t });
      return true;
    }
    if (this.current) {
      const cur = this.current;
      const curPrio = PRIORITY[cur.kind] ?? 0;
      if (!cur.needed && cur.kind !== 'reply' && curPrio < prio) {
        // an overheard first half cut by a stronger line takes its reply with it: the answer is never shown alone
        if (cur.conv && curPrio <= PRIORITY.walktalk) this.cancel(cur.conv, true);
        this._close(false);
      } else {
        // ambient lines are dropped, never queued; other flavour waits, and is dropped once stale
        if (ambient || this.queue.some(q => q.line.id === line.id)) return false;
        item.staleAt = this.t + BUDGET.flavourStaleS;
        this.queue.push({ ...item, queuedAt: this.t });
        return true;
      }
    }
    if (ambient && !this._ambientAllowed()) return false;
    this._show(item);
    return true;
  }

  _ambientAllowed() {
    // ambient lines yield while the last minute and a half is already mostly bubble: flavour never crowds the screen
    if (this._recentShare(AMBIENT_SHARE_WINDOW_S) >= BUDGET.ambientShareMax) return false;
    const win = this.records.filter(r => r.start > this.t - 60);
    if (win.length >= BUDGET.newBubblesPer60s) return false;
    this._ambientTimes = this._ambientTimes.filter(t => t > this.t - 60);
    if (this._ambientTimes.length >= BUDGET.ambientExchangesPerMin) return false;
    const last = this._ambientTimes[this._ambientTimes.length - 1];
    return last === undefined || this.t - last >= BUDGET.ambientCooldownS;
  }

  /** The part of the last `win` seconds (the day so far, in its first `win`) a bubble was on screen. */
  _recentShare(win) {
    const from = this.t - win;
    let on = 0;
    for (let i = this.records.length - 1; i >= 0; i--) {
      const r = this.records[i];
      const e = r.end ?? this.t;
      if (e < from) break;
      on += Math.max(0, e - Math.max(from, r.start));
    }
    return on / Math.max(1, Math.min(win, this.t));
  }

  _show(item) {
    item.start = this.t;
    item.shownAt = this.t;
    item.min = readTime(item.line.text);
    item.moved = 0;
    item.acted = false;
    if (item.reshow) this.reshows++;
    this.current = item;
    this.lastShown = item;
    this.log.push({ id: item.line.id, who: item.line.who, text: item.line.text });
    if (this.log.length > LOG_MAX) this.log.shift();
    if ((PRIORITY[item.kind] ?? 0) <= PRIORITY.walktalk && item.kind !== 'reply' && !item.needed) this._ambientTimes.push(this.t);
    item.rec = { id: item.line.id, kind: item.kind, needed: item.needed, chars: [...item.line.text].length, start: this.t, end: null,
      reshow: !!item.reshow, conv: item.conv || null };
    this.records.push(item.rec);
  }

  _close(read = true) {
    const cur = this.current;
    if (!cur) return;
    cur.rec.end = this.t;
    if (!read && cur.needed && this.t - cur.start < cur.min) this.cutShort++;
    this.current = null;
  }

  /** Her own reply replaces the bubble; a needed line it cuts before its reading time comes back after it. */
  _interrupt() {
    const cur = this.current;
    if (!cur) return;
    const early = this.t - cur.start < cur.min;
    cur.rec.end = this.t;
    this.current = null;
    if (!early) return;
    cur.rec.interrupted = true;
    // her own reply she pressed past is done with; a needed line cut early comes back only while its moment lasts
    const comes = cur.needed && cur.kind !== 'reply' && !this._past(cur) && !(cur.conv && this._deadConv.has(cur.conv));
    // a line read for half its time is not shown a second time, and none comes back twice
    if (comes && !cur.reshow && this.t - cur.start < cur.min / 2) this.queue.unshift({ ...cur, reshow: true, queuedAt: this.t });
    else if (cur.conv && !comes) this.cancel(cur.conv);
  }

  /**
   * Adds a short line to the bubble on screen when it is the same speaker's reply (his "There!" joins his take);
   * returns false when there is no such bubble or the text would not fit, and nothing is shown then.
   */
  merge(id, speaker) {
    const cur = this.current;
    const add = this.line(id);
    if (!cur || !add || cur.kind !== 'reply' || cur.speaker !== speaker || cur.line.merged) return false;
    const text = cur.line.text + ' ' + add.text;
    if ([...text].length > BUDGET.lineMaxChars || boxRows(this.nameOf?.(cur.line.who) || cur.line.who, text).length > BOX_ROWS) return false;
    cur.line = { ...cur.line, text, merged: true };
    cur.min = readTime(text);
    cur.rec.chars = [...text].length;
    cur.rec.merged = add.id;
    this.log.push({ id: add.id, who: add.who, text: add.text });
    if (this.log.length > LOG_MAX) this.log.shift();
    return true;
  }

  /** A line's moment is over: its job got done, or what it answered or named has moved on. */
  _past(item) {
    return !!(this.over?.(item.line, item) || this.obsolete?.(item.line, item, item === this.current));
  }

  /** Ends a conversation: its waiting lines are dropped, its line on screen closes (unless `keepCurrent`), and later lines of it are refused. */
  cancel(conv, keepCurrent = false) {
    if (!conv) return;
    this._deadConv.add(conv);
    const n = this.queue.length;
    this.queue = this.queue.filter(q => q.conv !== conv);
    this.convDropped += n - this.queue.length;
    if (!keepCurrent && this.current?.conv === conv) {
      this.current.rec.cancelled = true;
      this._close(true);
    }
  }

  /** Takes waiting (not yet shown) lines out of the queue by id. */
  unqueue(ids) {
    this.queue = this.queue.filter(q => !ids.includes(q.line.id));
  }

  /** A new scene of the day (the tour ends, the porch opens): what is up or waiting from the last one is let go, never lingering over it. */
  clear() {
    if (this.current) this._close(true);
    this.queue = [];
    this.held = null;
  }

  /** Space on her step's line once it has been read: it goes now, the next one comes. */
  next() {
    this._close(true);
  }

  /** She acted (Space, E, Q): a lingering needed bubble that was read may go. */
  acted() {
    if (this.current) this.current.acted = true;
  }

  /** R: the last line again, as her own reply (not counted as a re-show); one still up stays up, its reading time restarted. */
  repeat() {
    const last = this.lastShown;
    // a line whose moment is over (its job or step done) is not said again (blind d3-3: "Wasps at the jam" after the jam)
    if (!last || this.spent?.(last.line)) return false;
    const cur = this.current;
    if (cur && cur === last) {
      // never cut: R on the line that is up (a done line just shown) keeps it, read again from now
      cur.min = this.t - cur.start + readTime(cur.line.text);
      return true;
    }
    this._interrupt();
    this._show({ line: last.line, kind: 'reply', speaker: last.speaker, needed: false, at: last.at, bornAt: this.t });
    return true;
  }

  get busy() {
    return !!this.current || this.queue.length > 0;
  }

  /** The characters of a line up typed so far (all of them once Space revealed it); its clock stands still while hidden. */
  typed(item = this.current) {
    if (!item) return 0;
    const n = [...item.line.text].length;
    return item.full ? n : Math.max(0, Math.min(n, Math.floor((this.t - item.start) * TYPE_CPS)));
  }

  /** The box is still typing the line up (Space shows it whole). */
  get typing() {
    const cur = this.current;
    return !!cur && !this.hidden && this.typed(cur) < [...cur.line.text].length;
  }

  /** Space while it types: the whole line at once. */
  reveal() {
    if (this.current) this.current.full = true;
  }

  /** The box is hidden (a modal, the end card) over the line up, unless it is her own answer to a key pressed there. */
  get hidden() {
    const cur = this.current;
    return !!cur && this._holdFrom !== null && !(cur.kind === 'reply' && cur.shownAt >= this._holdFrom);
  }

  /** A line that tells the story (needed, or a story line) is up or waiting: key hints, HUD tips and the H nudge wait for it. */
  get talking() {
    const tells = (q) => q.needed || q.kind === 'needed' || q.line.kind === 'story';
    return (!!this.current && tells(this.current)) || this.queue.some(tells) || (!!this.held && tells(this.held));
  }

  update(dt, movedPx = 0) {
    this.t += dt;
    const hold = !!this.hold?.();
    if (!hold) this._holdFrom = null;
    else if (this._holdFrom === null) this._holdFrom = this.t;
    if (!hold) {
      for (const q of this.queue) {
        if (!this._waitsView(q)) continue;
        if (!q.viewWait) this.viewWaited++;
        q.viewWait = (q.viewWait || 0) + dt;
      }
    }
    const cur = this.current;
    // its moment ended while it is up (its job got done, the thing it named is in hand, the mess it was about is undone):
    // it closes now, reading time or not, and the rest of its conversation goes with it
    if (cur && this._past(cur)) {
      cur.rec.stale = true;
      this.staleCut++;
      this._close(true);
      if (cur.conv) this.cancel(cur.conv);
    } else if (cur && this.hidden) cur.start += dt;
    else if (cur) {
      // (hidden under a modal or the end card, its reading time waits: it is read once the box is back)
      cur.moved += movedPx;
      const age = this.t - cur.start;
      let done = age >= cur.min;
      // a world bubble whose speaker walked out of view goes with them
      const flavour = heardNear(cur) && !cur.needed && cur.kind !== 'reply' && !cur.keep;
      if (flavour && this.inView && !this.inView(cur)) {
        cur.outFor = (cur.outFor || 0) + dt;
        if (cur.outFor >= WALKED_S) {
          cur.rec.walked = true;
          this.walkedAway++;
          done = true;
        }
      } else cur.outFor = 0;
      // a read needed line lingers only while nothing waits behind it
      if (done && cur.needed && cur.kind !== 'reply' && !this.queue.length) {
        done = cur.moved >= STAY_MOVE_PX || cur.acted || age >= cur.min + STAY_CAP_S;
      }
      // her own look or answer (not a needed line) goes once she walks off from it, typed out (sitting P4-full-01: the
      // sign's look stayed up as she walked away)
      if (!done && cur.kind === 'reply' && !cur.needed && cur.moved >= STAY_MOVE_PX && age >= REPLY_WALK_S && !this.typing) done = true;
      if (done) this._close(true);
    }
    if (this.held && (!this.current || this.current.kind !== 'needed' || this.t - this.current.start >= holdOf(this.current) || this.frozen?.())) {
      const h = this.held;
      this.held = null;
      this._say(h);
    }
    while (!this.current && this.queue.length && !this.blocked?.() && !hold) {
      // a waiting line that is no longer true (the job it named got done meanwhile) goes unshown
      const gone = this.queue.filter(q => this._past(q));
      if (gone.length) {
        this.obsoleteDropped += gone.length;
        this.queue = this.queue.filter(q => !gone.includes(q));
        for (const q of gone) this.cancel(q.conv);
        // a request dropped unshown because its job is already under way: a short line that fits is said in its place
        for (const q of gone) {
          const r = this.instead?.(q.line);
          if (r) this.say(r, 'needed', this.line(r)?.who);
        }
        continue;
      }
      // a world bubble whose speaker is out of view by its turn is let go (an overheard reply with them)
      const out = this.queue.filter(q => heardNear(q) && this.inView && !this.inView(q));
      if (out.length) {
        this.offscreenDropped += out.length;
        this.queue = this.queue.filter(q => !out.includes(q));
        for (const q of out) this.cancel(q.conv);
        continue;
      }
      // a line waiting for its speaker to come into view: the first line not waiting (nor behind a waiting line of its
      // conversation) goes ahead; with none, the box waits
      if (this._waitsView(this.queue[0])) {
        const waiting = new Set();
        const i = this.queue.findIndex(q => {
          const w = this._waitsView(q) || (!!q.conv && waiting.has(q.conv));
          if (w && q.conv) waiting.add(q.conv);
          return !w;
        });
        if (i > 0) this._show(this.queue.splice(i, 1)[0]);
        break;
      }
      // a backlog (she acts faster than she reads): needed lines go first; a flavour line they pass is marked
      // a backlog: a needed line waits that she pressed past (rushedAt after it was queued)
      const backlog = this.rushedAt !== null && this.queue.some(q => q.needed && q.queuedAt <= this.rushedAt);
      // never a reply before its opener: a line whose conversation has an earlier line waiting keeps its place
      const ni = backlog ? this.queue.findIndex((q, i) => q.needed && !(q.conv && this.queue.slice(0, i).some(o => o.conv === q.conv))) : -1;
      if (ni > 0) {
        for (let i = 0; i < ni; i++) this.queue[i].passed = true;
        this._show(this.queue.splice(ni, 1)[0]);
        break;
      }
      const next = this.queue.shift();
      // only a flavour line that needed lines went ahead of, and that has gone stale meanwhile, is dropped (never a `sure`
      // one: the running jokes); at a reading pace nothing passes it, so nothing is dropped
      if (!next.needed && !next.keep && next.passed && this.t > next.staleAt && !next.line.tags?.includes('sure')) {
        this.staleDropped++;
        this.cancel(next.conv);
        continue;
      }
      this._show(next);
    }
    this.maxOnScreen = Math.max(this.maxOnScreen, this.current ? 1 : 0);
  }

  /**
   * The text measures of plan 2.4 over [from, to] seconds. With plannedS (the day's band length), a run shorter than
   * that is measured over the planned length: the share over plannedS, and "any 60 s" as the same part of the run.
   */
  measures(from = 0, to = this.t, plannedS = 0) {
    const span = to - from;
    const over = Math.max(span, plannedS);
    const win = span > 0 && over > span ? (60 * span) / over : 60;
    const recs = this.records.filter(r => r.start >= from && r.start <= to);
    let onScreen = 0;
    for (const r of this.records) {
      const s = Math.max(from, r.start);
      const e = Math.min(to, r.end ?? to);
      if (e > s) onScreen += e - s;
    }
    let maxNew = 0;
    for (const r of recs) maxNew = Math.max(maxNew, recs.filter(q => q.start >= r.start && q.start < r.start + win).length);
    const needed = recs.filter(r => r.needed && !r.reshow);
    return {
      bubbles: recs.length,
      share: over > 0 ? +(onScreen / over).toFixed(3) : 0,
      overS: +over.toFixed(1),
      windowS: +win.toFixed(1),
      maxNewPer60s: maxNew,
      neededLines: needed.length,
      neededChars: needed.reduce((a, r) => a + r.chars, 0),
      neededPushed: needed.filter(r => r.kind !== 'reply').length,
      neededReplies: needed.filter(r => r.kind === 'reply').length,
      optionalReplies: recs.filter(r => !r.needed && r.kind === 'reply').length,
      reshows: this.reshows,
      cutShort: this.cutShort,
      staleDropped: this.staleDropped,
      lost: this.lost + this.queue.filter(q => q.needed && q.lostCheck).length,
      offscreenDropped: this.offscreenDropped,
      viewWaited: this.viewWaited,
      walkedAway: this.walkedAway,
      maxOnScreen: this.maxOnScreen,
    };
  }
}
