/** day1.js - day 1's own mechanics: Emma's bags set down by the pine as she arrives, and the cyclist's check-in */
import { checkinDayFeature } from './checkin.js';
import { rebuildMask } from './model.js';

/** Emma walks in with her tent bag and her chair: they are set down by the pine the moment she gets there (on screen). */
function emmaBagsFeature() {
  return {
    id: 'day1',
    setDown: false,
    update(g) {
      const e = g.m.people.get('emma');
      if (this.setDown || !e?.visible || e.goal) return;
      this.setDown = true;
      for (const id of ['tent', 'chair']) {
        const o = g.m.objects.get(id);
        if (o && !o.heldBy && !o.placed) {
          o.visible = true;
          g.ev('show', id);
        }
      }
      rebuildMask(g.m);
    },
    save() {
      return { setDown: this.setDown };
    },
    load(g, d) {
      this.setDown = !!d?.setDown;
    },
  };
}

/** Day 1's features, fresh for each camp. */
export function day1Features() {
  return [checkinDayFeature(), emmaBagsFeature()];
}
