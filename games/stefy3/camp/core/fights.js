/** fights.js - the seagull fight: the shadow grows 1 s before a dive; Q stamps within 1.5 s of the landing; E is his block
 * while the shadow grows; three stamps and his block win; after two knock-downs he offers to take over (album) */

const CIRCLE_S = 1.6;
const TELEGRAPH_S = 1;
const WINDOW_S = 1.5;
const HIT_PX = 14;
const STAMP_PX = 40;

export function fightFeature() {
  return {
    id: 'fight',
    state: 'idle',
    t: 0,
    stamps: 0,
    blocked: false,
    knocks: 0,
    offered: false,
    spot: null,
    diveBlocked: false,
    won: false,
    get active() {
      return this.state !== 'idle' && this.state !== 'won' && this.state !== 'given';
    },
    onSpace(g, t) {
      if (this.offered && this.active) {
        this.state = 'given';
        this.offered = false;
        g.jobs.trigger('gullBad');
        g.ev('yard', 'fight-given');
        return true;
      }
      if (this.state === 'idle' && t && t.type === 'obj' && t.id === 'gullPerch') {
        g.m.mikkel.held = null;
        this.state = 'circling';
        this.t = 0;
        g.say('y_gull_start', 'reply', 'S');
        g.ev('fight-start');
        return true;
      }
      return this.active;
    },
    onE(g) {
      if (!this.active) return false;
      if (this.state === 'telegraph' && !this.diveBlocked) {
        this.diveBlocked = true;
        this.blocked = true;
        g.m.mikkel.script = { x: this.spot.x + 8, y: this.spot.y };
        g.say('y_block', 'reply', 'M');
        g.ev('block');
      }
      return true;
    },
    onQ(g) {
      if (!this.active) return false;
      const s = g.m.stefy;
      if (this.state === 'landed' && Math.hypot(s.x - this.spot.x, s.y - this.spot.y) <= STAMP_PX) {
        this.stamps++;
        this.state = 'circling';
        this.t = 0;
        g.sfx('stamp');
        g.say('y_stamp', 'reply', 'S');
        g.ev('stamp', this.stamps);
        this._check(g);
      }
      return true;
    },
    _check(g) {
      if (this.stamps >= 3 && this.blocked) {
        this.state = 'won';
        this.won = true;
        g.say('y_gull_won', 'reply', 'S');
        g.ev('yard', 'fight');
      }
    },
    update(g, dt) {
      if (!this.active) return;
      const s = g.m.stefy;
      this.t += dt;
      if (s.pose === 'down' && this.t >= 1) s.pose = null;
      if (this.state === 'circling' && this.t >= CIRCLE_S) {
        this.state = 'telegraph';
        this.t = 0;
        this.diveBlocked = false;
        this.spot = { x: s.x, y: s.y };
      } else if (this.state === 'telegraph' && this.t >= TELEGRAPH_S) {
        this.state = 'landed';
        this.t = 0;
        if (!this.diveBlocked && Math.hypot(s.x - this.spot.x, s.y - this.spot.y) < HIT_PX) {
          s.pose = 'down';
          this.knocks++;
          g.say('y_hit', 'chatter', 'S');
          if (this.knocks >= 2 && !this.offered) {
            this.offered = true;
            g.say('y_letme', 'hint', 'M');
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
    keybar() {
      if (!this.active) return null;
      if (this.offered) return [{ key: 'Space', text: 'let him (album)' }, { key: 'Q', text: 'stamp' }];
      if (this.state === 'telegraph') return [{ key: 'E', text: 'Mikkel, block!' }, { key: 'Q', text: 'stamp (wait)' }];
      if (this.state === 'landed') return [{ key: 'Q', text: 'stamp!' }];
      return [{ key: 'Q', text: `stamp (${this.stamps}/3${this.blocked ? ', blocked' : ''})` }];
    },
    renderWorld(ctx, g, tx, ty) {
      if (!this.active || !this.spot) return;
      const p = g.m.objects.get('gullPerch');
      let gx = p.x + 8 + Math.cos(g.t * 2) * 30;
      let gy = p.y - 10 + Math.sin(g.t * 2) * 10;
      if (this.state === 'telegraph') {
        const r = 3 + (this.t / TELEGRAPH_S) * 7;
        ctx.fillStyle = '#2a1f2a';
        ctx.fillRect(tx(this.spot.x - r), ty(this.spot.y - r / 3), Math.round(r * 2), Math.max(1, Math.round((r * 2) / 3)));
      }
      if (this.state === 'landed') {
        gx = this.spot.x;
        gy = this.spot.y - 8;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx(gx - 5), ty(gy - 3), 10, 6);
      ctx.fillStyle = '#e0a040';
      ctx.fillRect(tx(gx + 5), ty(gy - 1), 2, 2);
    },
  };
}
