/** fights.js - the seagull fight: telegraphed dives, her Q stamps and his E block win; after two knock-downs he offers
 * once to take over, and the fight pauses until she answers (E: yes; Q or Space: no) */
import { drawText, textWidth } from './font.js';
import { drawBox, COLORS } from '../gfx/greybox.js';
import { actorFrame, spriteCanvas } from '../gfx/art.js';

const CIRCLE_S = 1.6;
const TELEGRAPH_S = 1;
const WINDOW_S = 1.5;
const HIT_PX = 14;
const STAMP_PX = 40;
const RUNOFF_S = 2;

/** A small boar at screen (x, y) = the middle of its body: body, head, snout, tusk, ear, tail, legs trotting with `phase`; d = 1 faces right. */
function drawBoar(ctx, x, y, d, phase, color) {
  const px = (dx, w) => Math.round(d > 0 ? x + dx : x - dx - w);
  const bob = Math.round(Math.sin(phase));
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(px(-4, 2), Math.round(y + 3 + (bob > 0 ? 1 : 0)), 2, 3);
  ctx.fillRect(px(-1, 2), Math.round(y + 3 + (bob > 0 ? 0 : 1)), 2, 3);
  ctx.fillRect(px(2, 2), Math.round(y + 3 + (bob > 0 ? 1 : 0)), 2, 3);
  ctx.fillRect(px(5, 2), Math.round(y + 3 + (bob > 0 ? 0 : 1)), 2, 3);
  ctx.fillStyle = color;
  ctx.fillRect(px(-6, 12), Math.round(y - 3), 12, 7);
  ctx.fillRect(px(5, 5), Math.round(y - 2), 5, 6);
  ctx.fillStyle = '#3a2814';
  ctx.fillRect(px(-6, 3), Math.round(y - 4), 3, 2);
  ctx.fillRect(px(6, 2), Math.round(y - 4), 2, 2);
  ctx.fillRect(px(9, 3), Math.round(y), 3, 3);
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(px(9, 2), Math.round(y + 3), 1, 2);
  ctx.fillStyle = '#05040a';
  ctx.fillRect(px(8, 1), Math.round(y - 1), 1, 1);
}

/** The fight at a perch; the yard's seagull by default, day 3's wasps with opts: { perch, name, startLine, wonLine, badId, onWin, block, stamp, hit, letme, mine (line ids), color, ready(g), rests(g) (it stands on the perch before the fight), offer (false: he never offers to take over) }. */
export function fightFeature(opts = {}) {
  const o = { perch: 'gullPerch', name: 'Seagull', startLine: 'y_gull_start', wonLine: 'y_gull_won', badId: 'gullBad', block: 'y_block', stamp: 'y_stamp', hit: 'y_hit', letme: 'y_letme', mine: 'y_mine', color: '#ffffff', art: opts.color ? null : 'seagull', dodge: 'step out of the shadow', ...opts };
  return {
    id: 'fight',
    state: 'idle',
    t: 0,
    stamps: 0,
    blocked: false,
    knocks: 0,
    offered: false,
    declined: false,
    spot: null,
    diveBlocked: false,
    won: false,
    dives: 0,
    landings: 0,
    get active() {
      return this.state !== 'idle' && this.state !== 'won' && this.state !== 'given';
    },
    _decline(g) {
      this.offered = false;
      this.declined = true;
      g.say(o.mine, 'reply', 'S');
      g.ev('fight-declined');
      return true;
    },
    onSpace(g, t) {
      if (this.offered && this.active) return this._decline(g);
      if (this.state === 'idle' && t && t.type === 'obj' && t.id === o.perch && o.ready?.(g) !== false) {
        g.m.mikkel.held = null;
        this.state = 'circling';
        this.t = 0;
        g.say(o.startLine, 'reply', 'S');
        g.ev('fight-start');
        return true;
      }
      return this.active;
    },
    onE(g) {
      if (!this.active) return false;
      if (this.offered) {
        this.state = 'given';
        this.offered = false;
        g.m.stefy.pose = null;
        g.jobs.trigger(o.badId);
        g.ev('yard', 'fight-given');
        return true;
      }
      if (this.state === 'telegraph' && !this.diveBlocked) {
        this.diveBlocked = true;
        this.blocked = true;
        g.m.mikkel.script = { x: this.spot.x + 8, y: this.spot.y };
        g.say(o.block, 'reply', 'M');
        g.ev('block');
        // the block can be the last step: the fight ends then too, not only on a stamp (sitting 22 W25)
        this._check(g);
      }
      return true;
    },
    onQ(g) {
      if (!this.active) return false;
      if (this.offered) return this._decline(g);
      const s = g.m.stefy;
      if (this.state === 'landed' && Math.hypot(s.x - this.spot.x, s.y - this.spot.y) <= STAMP_PX) {
        this.stamps++;
        this.state = 'circling';
        this.t = 0;
        g.sfx('stamp');
        // her stamp line on the first stamp only: the next ones are the sound and the count (day 5: <= 10 new bubbles a minute)
        if (this.stamps === 1) g.say(o.stamp, 'reply', 'S');
        g.ev('stamp', this.stamps);
        this._check(g);
      }
      return true;
    },
    _check(g) {
      if (this.stamps >= 3 && this.blocked) {
        this.state = 'won';
        this.won = true;
        this.wonAt = g.t;
        g.m.stefy.pose = null;
        // won after he had botched it: the mess is over, so Q no longer offers to undo it all night (blind L1-b5-1c)
        for (const d of g.jobs.disasters.filter(x => x.id === o.badId)) {
          g.bub?.cancel(d.conv, true);
          g.jobs.disasters = g.jobs.disasters.filter(x => x !== d);
        }
        g.say(o.wonLine, 'reply', 'S');
        // a short cue as it ends, heard over her last stamps (blind D8 18b: the rematch ended silently)
        g.sfx?.('bell');
        g.ev('yard', 'fight');
        o.onWin?.(g);
      }
    },
    update(g, dt) {
      // paused while he offers: no dives until she answers
      if (!this.active || this.offered) return;
      const s = g.m.stefy;
      this.t += dt;
      if (s.pose === 'down' && this.t >= 1) s.pose = null;
      if (this.state === 'circling' && this.t >= CIRCLE_S) {
        this.state = 'telegraph';
        this.dives++;
        this.t = 0;
        this.diveBlocked = false;
        this.spot = { x: s.x, y: s.y };
      } else if (this.state === 'telegraph' && this.t >= TELEGRAPH_S) {
        this.state = 'landed';
        if (!this.diveBlocked) this.landings++;
        this.t = 0;
        if (!this.diveBlocked && Math.hypot(s.x - this.spot.x, s.y - this.spot.y) < HIT_PX) {
          s.pose = 'down';
          this.knocks++;
          g.say(o.hit, 'chatter', 'S');
          if (o.offer !== false && this.knocks >= 2 && !this.offered && !this.declined) {
            this.offered = true;
            g.say(o.letme, 'hint', 'M');
          }
        }
        if (this.diveBlocked) {
          this.state = 'circling';
          this.t = 0;
        }
      } else if (this.state === 'landed' && this.t >= WINDOW_S) {
        this.state = 'circling';
        this.t = 0;
      }
    },
    // What to press, in plain words, for the beat the fight is in (plan 2.3: shadow 1 s before a dive, Q within 1.5 s
    // of the landing, E blocks while the shadow grows; three stamps and his block win).
    keybar() {
      if (!this.active) return null;
      // his offer: the bar says who asks (blind d5-1c: "who asked what?")
      if (this.offered) return [{ key: 'E', text: 'yes: Mikkel takes its photo (he blocks)', short: 'yes, Mikkel' }, { key: 'Q/Space', text: 'no, I stamp it myself', short: 'no, I stamp' }];
      if (this.state === 'telegraph') {
        return this.diveBlocked ? [{ key: 'Q', text: 'wait: Mikkel blocks this one' }] :
          [{ key: 'E', text: 'Mikkel, block it now!' }, { key: 'Arrows', text: o.dodge }];
      }
      // the stamps made so far, the same count as the goal line (blind D8: "3 of 3" in the bar beside "2 of 3" above)
      if (this.state === 'landed') return [{ key: 'Q', text: `stamp on it now! (${this.stamps} of 3 so far)` }];
      if (this.stamps >= 3) return [{ key: 'E', text: 'when the shadow grows: Mikkel, block!' }];
      return [{ key: 'Q', text: `when it lands: stamp (${this.stamps} of 3 so far)` }];
    },
    /** The fight's goal while it is new (until the first stamp), then a quiet count; the beat cues only the first time. */
    goalText() {
      return this.stamps === 0 ? `${o.name}: stamp 3 times and let Mikkel block once (block ${this.blocked ? 'done' : 'not yet'})` :
        `${o.name}: ${this.stamps} of 3 stamped · block ${this.blocked ? 'done' : 'not yet'}`;
    },
    /** The goal banner's screen box, so a bubble keeps off it (D9-full-14: Stefy's line covered it). */
    screenBox() {
      if (!this.active) return null;
      const w = textWidth(this.goalText()) + 6;
      return { x: 160 - w / 2, y: 18, w, h: 12, what: 'goal' };
    },
    renderOver(ctx, g, tx, ty) {
      if (!this.active) return;
      const goal = this.goalText();
      const w = textWidth(goal) + 6;
      drawBox(ctx, 160 - w / 2, 18, w, 12, COLORS.ui, COLORS.uiDark);
      drawText(ctx, goal, 163 - w / 2, 19, COLORS.text);
      if (!this.spot) return;
      let cue = null;
      if (this.state === 'telegraph' && this.dives === 1) cue = this.diveBlocked ? 'blocked!' : 'DIVE! E or step away';
      if (this.state === 'landed' && this.landings === 1) cue = 'Q: stamp! ' + Math.max(0, WINDOW_S - this.t).toFixed(1) + ' s';
      if (!cue) return;
      const cw = textWidth(cue) + 6;
      const x = tx(this.spot.x - cw / 2);
      const y = ty(this.spot.y - 34);
      drawBox(ctx, x, y, cw, 12, '#ffe9a8', COLORS.uiDark);
      drawText(ctx, cue, x + 3, y + 1, COLORS.key);
    },
    renderWorld(ctx, g, tx, ty) {
      // the boar's run-off: it dashes away from where the last stamp landed
      if (o.shape === 'boar' && this.state === 'won' && this.spot && g.t - this.wonAt < RUNOFF_S) {
        const dt = g.t - this.wonAt;
        drawBoar(ctx, tx(this.spot.x + dt * 80), ty(this.spot.y - 8 - Math.abs(Math.sin(dt * 18)) * 2), 1, dt * 18, o.color);
        return;
      }
      // before the fight it stands on its nest (`rests`: its job is open; audit d7: "On its nest" with no gull drawn)
      if (!this.active && this.state === 'idle' && o.rests?.(g)) {
        const p = g.m.objects.get(o.perch);
        const f = p?.visible && o.art && actorFrame(o.art, 'stand', 'left', g.t);
        const c = f && spriteCanvas(f.sprite);
        if (c) ctx.drawImage(c, tx(p.x + p.w / 2) - f.ax, ty(p.y + 3) - f.ay);
        return;
      }
      if (!this.active || !this.spot) return;
      const p = g.m.objects.get(o.perch);
      let gx = p.x + 8 + Math.cos(g.t * 2) * 30;
      let gy = p.y - 10 + Math.sin(g.t * 2) * 10;
      if (this.state === 'telegraph') {
        const r = 3 + (this.t / TELEGRAPH_S) * 7;
        // a soft oval shadow, not a box (blind D8 18b: a solid black rectangle)
        ctx.fillStyle = 'rgba(42,31,42,0.5)';
        ctx.beginPath();
        ctx.ellipse(tx(this.spot.x), ty(this.spot.y), r, Math.max(1, r / 3), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.state === 'landed') {
        gx = this.spot.x;
        gy = this.spot.y - 8;
      }
      if (o.shape === 'boar') {
        // it faces the way it circles (the cosine's slope), trotting
        drawBoar(ctx, tx(gx), ty(gy), -Math.sin(g.t * 2) >= 0 ? 1 : -1, g.t * 10, o.color);
        return;
      }
      // the seagull's own sprite: flying, diving at the mark, standing once landed (blind D8 18b: a white box)
      const f = o.art && actorFrame(o.art, this.state === 'landed' ? 'stand' : this.state === 'telegraph' ? 'dive' : 'fly', this.state === 'landed' ? 'left' : 'front', g.t);
      const c = f && spriteCanvas(f.sprite);
      if (c) {
        ctx.drawImage(c, tx(gx) - f.ax, ty(gy + 3) - f.ay);
        return;
      }
      ctx.fillStyle = o.color;
      ctx.fillRect(tx(gx - 5), ty(gy - 3), 10, 6);
      ctx.fillStyle = '#e0a040';
      ctx.fillRect(tx(gx + 5), ty(gy - 1), 2, 2);
    },
  };
}
