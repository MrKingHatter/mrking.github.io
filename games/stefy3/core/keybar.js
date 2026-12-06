/** keybar.js - what each key does on the outlined target right now ("Space: pick up the C · E: Mikkel, this!") */
import { refName } from './model.js';

const short = (name) => name.replace(/^the /, '');

/** She can hand what she carries to Mikkel (it becomes his "this?"): he is here and not on an order. */
export const canGive = (g) => g.m.mikkel.present && !g.m.mikkel.order && !g.m.mikkel.held;

/** The key bar model: [{ key, text, short? }] (short: the same without the target's name, used when the bar is full). */
export function keybarModel(g, target) {
  const m = g.m;
  const s = m.stefy;
  const k = m.mikkel;
  // nothing is left to press once the day is over
  if (g.finished) return [];
  // the day's end card says its own key
  if (g.dusk?.phase === 'end') return [];
  // an open card or map owns the keys
  if (g.modal) return g.modal.keybar?.() || [];
  // the open guest book takes Space only to close it
  if (g.dusk?.phase === 'book') return [{ key: 'Space', text: 'close' }];
  // the rest of the dusk runs itself; on its camera tour Space only steps on (blind pilot 1: "look at the shower" stayed up)
  if (g.dusk?.active) return g.dusk.phase === 'pan' ? [{ key: 'Space', text: 'next' }] : [];
  for (const f of g.features) {
    const r = f.keybar?.(g, target);
    if (r) return r;
  }
  const items = [];
  if (s.sit) return [{ key: 'Space', text: 'stand up' }];
  const name = target ? short(refName(m, target)) : '';
  // Space
  // a pose of a mess (not the lift: he holds her up on purpose)
  if (s.pose && s.pose !== 'lifted') items.push({ key: 'Q', text: 'undo the mess' });
  else if (target) {
    const o = target.type === 'obj' ? m.objects.get(target.id) : null;
    if (o && o.tag === 'thing' && o.carry !== false && o.his) items.push({ key: 'Space', text: `look at ${name}`, short: 'look' });
    else if (o && o.tag === 'thing' && o.carry !== false) items.push(o.heavy ? { key: 'Space', text: `lift ${name} (too heavy for you)`, short: 'lift (too heavy)' } : { key: 'Space', text: `pick up ${name}`, short: 'pick up' });
    else if (s.carrying) {
      const out = g.jobs.evaluate('S', s.carrying, target);
      const t = short(refName(m, { type: 'obj', id: s.carrying }));
      if (target.type === 'mikkel' && canGive(g)) items.push({ key: 'Space', text: `give ${t} to Mikkel`, short: 'give' });
      else if (out.type === 'none' && target.type !== 'zone') items.push({ key: 'Space', text: `put ${t} here (it won't fit)`, short: `put ${t} (no)` });
      // her wrong try says so, like "do the shower yourself" with empty hands
      else items.push({ key: 'Space', text: `put ${t} on ${name}${out.type === 'disaster' ? ' yourself' : ''}`, short: `put ${t}` });
    } else if (target.type === 'person') items.push({ key: 'Space', text: `talk to ${name}`, short: 'talk' });
    else if (target.type === 'mikkel' && g.hints.canTalk(g)) items.push({ key: 'Space', text: 'talk to Mikkel', short: 'talk' });
    else if (o?.id === 'porch' && g.dusk?.phase === 'toPorch') items.push({ key: 'Space', text: 'sit with Mikkel (end the day)', short: 'sit down' });
    else if (o?.sit) items.push({ key: 'Space', text: 'sit down' });
    else if (o?.toy) items.push({ key: 'Space', text: `ring ${name}`, short: 'ring' });
    else if (g.jobs.evaluate('S', null, target).type === 'step') items.push({ key: 'Space', text: `use ${name}`, short: 'use' });
    else if (g.jobs.evaluate('S', null, target).type === 'disaster') items.push({ key: 'Space', text: `do ${name} yourself`, short: 'do it yourself' });
    else items.push({ key: 'Space', text: `look at ${name}`, short: 'look' });
  } else if (s.carrying) items.push({ key: 'Space', text: 'put down' });
  // E
  if (k.present && !s.pose) {
    if (!k.held) {
      if (target) {
        const o = target.type === 'obj' ? m.objects.get(target.id) : null;
        if (o && o.tag === 'thing' && o.carry !== false) items.push({ key: 'E', text: `Mikkel, move ${name}...`, short: 'Mikkel, move this...' });
        else {
          const out = g.jobs.evaluate('M', null, target);
          if (out.type === 'step' || out.type === 'disaster') items.push({ key: 'E', text: `send Mikkel to do ${name}`, short: 'send Mikkel' });
          else items.push({ key: 'E', text: target.type === 'mikkel' ? 'ask Mikkel' : `ask Mikkel about ${name}`, short: 'ask Mikkel' });
        }
      }
    } else if (!(target && target.type === 'obj' && target.id === k.held)) {
      // (on the thing he holds, forgetting it is Q's alone: one key for it)
      const held = short(refName(m, { type: 'obj', id: k.held }));
      if (target && target.type === 'obj' && m.objects.get(target.id).tag === 'thing') items.push({ key: 'E', text: `Mikkel, move ${name} instead...`, short: 'move this instead...' });
      else if (target) items.push({ key: 'E', text: `Mikkel, put ${held} on ${name}`, short: `Mikkel, put ${held} here` });
      else items.push({ key: 'E', text: `Mikkel, bring ${held} to me`, short: `bring ${held}` });
    }
  }
  // Q
  if (g.jobs.disasters.some(d => !d.short)) {
    if (!items.some(i => i.key === 'Q')) items.push({ key: 'Q', text: 'undo the mess' });
  } else if (k.held) {
    items.push({ key: 'Q', text: `forget ${short(refName(m, { type: 'obj', id: k.held }))}`, short: 'forget it' });
  } else if (k.present && k.order) {
    // day 2 on: plain words in the bar (blind d2-1 read "(!impissed)" as a leaked token); her stamp line still says it
    items.push(g.day?.day >= 2 ? { key: 'Q', text: 'stop Mikkel' } : { key: 'Q', text: 'stop Mikkel (!impissed)', short: 'stop Mikkel' });
  }
  // H, after a long while without progress: pulses once per job; the words only the first time (teach a mechanic once)
  const nudge = g.hints?.nudge;
  if (nudge) items.push({ key: 'H', text: nudge.teach ? 'stuck? a hint' : 'hint', short: 'hint', pulse: true });
  return items;
}
