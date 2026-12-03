/** checkin.js - the reception picture map: arrows move a marker over the pitch pictures, Space picks; any free pitch is
 * accepted, the guest's wish gets the best line (a map pick, not a text box) */
import { drawBox, COLORS, label } from '../gfx/greybox.js';

const PITCHES = [
  { id: 'p1', pic: 'tree', word: 'ombra' },
  { id: 'p2', pic: 'sea', word: 'mare' },
  { id: 'p3', pic: 'sun', word: 'sole' },
  { id: 'p4', pic: 'tap', word: 'acqua' },
];
const WISH = 'tree';

export function checkinFeature() {
  return {
    id: 'checkin',
    done: false,
    onSpace(g, t) {
      if (this.done || !t || t.type !== 'person' || t.id !== 'yguest') return false;
      g.say('y_wish', 'reply', 'yguest');
      const self = this;
      g.modal = {
        kind: 'checkin', ix: 0,
        input(inp) {
          if (inp.left) this.ix = (this.ix + 3) % 4;
          if (inp.right) this.ix = (this.ix + 1) % 4;
          if (inp.up || inp.down) this.ix = (this.ix + 2) % 4;
          if (inp.esc) g.modal = null;
          if (!inp.space) return;
          const p = PITCHES[this.ix];
          g.modal = null;
          self.done = true;
          self.picked = p.id;
          g.say(p.pic === WISH ? 'y_best' : 'y_ok', 'reply', 'yguest');
          const guest = g.m.people.get('yguest');
          guest.goal = { x: guest.x + 24 + (this.ix % 2) * 24, y: guest.y + 40 };
          g.ev('yard', 'checkin');
        },
        render(ctx) {
          drawBox(ctx, 60, 30, 200, 116, COLORS.ui, COLORS.uiDark);
          label(ctx, 'Pick a pitch (wish: the tree picture)', 160, 34);
          PITCHES.forEach((p, i) => {
            const x = 80 + (i % 2) * 90;
            const y = 52 + Math.floor(i / 2) * 44;
            drawBox(ctx, x, y, 70, 36, i === this.ix ? '#ffe9a8' : '#e8dcc0', COLORS.uiDark);
            const c = { tree: '#3f7a4a', sea: '#4a90c8', sun: '#f0c040', tap: '#9ab0c0' }[p.pic];
            ctx.fillStyle = c;
            ctx.fillRect(x + 27, y + 4, 16, 14);
            label(ctx, p.pic + ' · ' + p.word, x + 35, y + 22);
          });
          label(ctx, 'Arrows: move · Space: pick · Esc: later', 160, 136, COLORS.key);
        },
        keybar: () => [{ key: 'Space', text: 'pick this pitch' }],
      };
      return true;
    },
  };
}
