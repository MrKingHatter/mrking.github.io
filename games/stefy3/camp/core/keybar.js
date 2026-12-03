/** keybar.js - what each key does on the outlined target right now ("Space: pick up the C · E: Mikkel, this!") */
import { refName } from './model.js';

const short = (name) => name.replace(/^the /, '');

/** The key bar model: [{ key, text }]; the renderer and the screen-only bot read it. */
export function keybarModel(g, target) {
  const m = g.m;
  const s = m.stefy;
  const k = m.mikkel;
  for (const f of g.features) {
    const r = f.keybar?.(g, target);
    if (r) return r;
  }
  const items = [];
  if (g.modal) return g.modal.keybar?.() || [];
  if (s.sit) return [{ key: 'Space', text: 'stand up' }];
  const name = target ? short(refName(m, target)) : '';
  // Space
  if (s.pose) items.push({ key: 'Q', text: 'undo' });
  else if (target) {
    const o = target.type === 'obj' ? m.objects.get(target.id) : null;
    if (o && o.tag === 'thing' && o.carry !== false) items.push({ key: 'Space', text: o.heavy ? `try ${name} (heavy)` : `pick up ${name}` });
    else if (s.carrying) {
      const out = g.jobs.evaluate('S', s.carrying, target);
      const t = short(refName(m, { type: 'obj', id: s.carrying }));
      items.push({ key: 'Space', text: out.type === 'none' && target.type !== 'zone' ? `put ${t}? (no)` : `put ${t} on ${name}` });
    } else if (target.type === 'person') items.push({ key: 'Space', text: `talk to ${name}` });
    else if (o?.sit) items.push({ key: 'Space', text: 'sit' });
    else if (o?.toy) items.push({ key: 'Space', text: `ring ${name}` });
    else items.push({ key: 'Space', text: g.jobs.evaluate('S', null, target).type === 'disaster' ? `try ${name}` : `look at ${name}` });
  } else if (s.carrying) items.push({ key: 'Space', text: 'put down' });
  // E
  if (k.present && !s.pose) {
    if (!k.held) {
      if (target) {
        const o = target.type === 'obj' ? m.objects.get(target.id) : null;
        if (o && o.tag === 'thing' && o.carry !== false) items.push({ key: 'E', text: 'Mikkel, this!' });
        else {
          const out = g.jobs.evaluate('M', null, target);
          if (out.type === 'step' || out.type === 'disaster') items.push({ key: 'E', text: `Mikkel, you do it: ${name}` });
          else items.push({ key: 'E', text: 'Mikkel?' });
        }
      }
    } else {
      const held = short(refName(m, { type: 'obj', id: k.held }));
      if (target && target.type === 'obj' && target.id === k.held) items.push({ key: 'E', text: 'cancel' });
      else if (target && target.type === 'obj' && m.objects.get(target.id).tag === 'thing') items.push({ key: 'E', text: 'Mikkel, this instead!' });
      else items.push({ key: 'E', text: `there, ${target ? name : 'to me'} (${held})` });
    }
  }
  // Q
  if (g.jobs.disasters.some(d => !d.short)) {
    if (!items.some(i => i.key === 'Q')) items.push({ key: 'Q', text: 'undo' });
  } else if (k.held) items.push({ key: 'Q', text: 'cancel' });
  return items;
}
