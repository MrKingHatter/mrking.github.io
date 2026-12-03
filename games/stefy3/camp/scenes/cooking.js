/** cooking.js - the cooking card, opened with Space at the stove: fixed slots that never move or cover each other; arrows
 * move a cursor, Space puts an item in the pan; the one rule: the pan comes off the heat before the eggs, else they scramble */
import { drawBox, COLORS, label } from '../gfx/greybox.js';

export const SLOTS = [
  { id: 'lever', name: 'off heat', x: 64, y: 50 },
  { id: 'guanciale', name: 'guanciale', x: 64, y: 96 },
  { id: 'eggs', name: 'eggs', x: 118, y: 96 },
  { id: 'pecorino', name: 'pecorino', x: 172, y: 96 },
  { id: 'pepper', name: 'pepper', x: 226, y: 96 },
  { id: 'pasta', name: 'pasta', x: 145, y: 50 },
];
export const SLOT_W = 48;
export const SLOT_H = 30;

export function cookingFeature() {
  return {
    id: 'cooking',
    inPan: new Set(),
    panOff: false,
    plated: false,
    onUndo(g, d) {
      if (d.id === 'scrambled') this.inPan.delete('eggs');
    },
    onSpace(g, t) {
      if (!t || t.id !== 'stove' || this.plated) return false;
      if (g.jobs.isBlocked(g.jobs.get('y_cook'))) {
        g.say('w_blocked', 'reply', 'M');
        return true;
      }
      const self = this;
      g.ev('card-open');
      g.modal = {
        kind: 'cooking', ix: 0,
        input(inp) {
          if (inp.left) this.ix = (this.ix + SLOTS.length - 1) % SLOTS.length;
          if (inp.right) this.ix = (this.ix + 1) % SLOTS.length;
          if (inp.up || inp.down) this.ix = (this.ix + 3) % SLOTS.length;
          if (inp.esc) {
            g.modal = null;
            return;
          }
          if (!inp.space) return;
          const slot = SLOTS[this.ix];
          if (slot.id === 'lever') {
            self.panOff = !self.panOff;
            return;
          }
          if (slot.id === 'guanciale' && !g.m.done.has('y_guanciale')) {
            g.say('y_card_wait', 'reply', 'S');
            return;
          }
          if (self.inPan.has(slot.id)) return;
          self.inPan.add(slot.id);
          g.sfx('place');
          if (slot.id === 'eggs' && !self.panOff) {
            g.modal = null;
            g.jobs.trigger('scrambled');
            return;
          }
          if (self.inPan.size === 5 && self.panOff) {
            self.plated = true;
            g.modal = null;
            const job = g.jobs.get('y_cook');
            if (job.state === 'open') g.jobs.completeStep(job, job.steps[0]);
            g.say('y_plated', 'reply', 'S');
            g.ev('yard', 'cooking');
          }
        },
        render(ctx) {
          drawBox(ctx, 40, 20, 240, 130, '#f6ecd8', COLORS.uiDark);
          label(ctx, 'Carbonara (pan off the heat before the eggs)', 160, 24);
          drawBox(ctx, 200, 44, 60, 40, self.panOff ? '#b0b0b0' : '#e06040', COLORS.uiDark);
          label(ctx, `pan: ${self.inPan.size}/5`, 230, 58);
          SLOTS.forEach((s, i) => {
            const empty = s.id === 'guanciale' && !g.m.done.has('y_guanciale');
            const used = self.inPan.has(s.id);
            drawBox(ctx, s.x, s.y, SLOT_W, SLOT_H, i === this.ix ? '#ffe9a8' : used ? '#d0d0c0' : '#ffffff', COLORS.uiDark);
            const text = s.id === 'lever' ? (self.panOff ? 'heat: off' : 'heat: on') : empty ? '(empty)' : used ? 'in pan' : s.name;
            label(ctx, text, s.x + SLOT_W / 2, s.y + 10);
          });
          label(ctx, 'Arrows · Space: put in · Esc: close', 160, 136, COLORS.key);
        },
        keybar: () => [{ key: 'Space', text: 'use this slot' }],
      };
      return true;
    },
    keybar(g, t) {
      if (!t || t.id !== 'stove' || this.plated || g.modal) return null;
      const k = g.m.mikkel;
      if (k.held === 'guanciale') return [{ key: 'Space', text: 'open the card' }, { key: 'E', text: 'there, stove (guanciale)' }];
      return [{ key: 'Space', text: 'open the cooking card' }, { key: 'E', text: 'Mikkel, you do it: stove' }];
    },
  };
}
