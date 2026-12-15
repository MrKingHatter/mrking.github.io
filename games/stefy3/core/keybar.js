/** keybar.js - what each key does on the outlined target right now ("Space: pick up the C · E: Mikkel, this!") */
import { refName, boxOf, distToBox } from './model.js';
import { refOfPlace } from './jobs.js';

const short = (name) => name.replace(/^the /, '');
const NEAR_PLACE_PX = 40;

/** She can hand what she carries to Mikkel (it becomes his "this?"): he is here and not on an order. */
export const canGive = (g) => g.m.mikkel.present && !g.m.mikkel.order && !g.m.mikkel.held;

/** The place an open step wants this thing at, by name (null when none does); `who` ('S' or 'M'): only a step that one does. */
export function placeFor(g, thing, who = null) {
  const does = (j, x) => !who || x.who === who || (who === 'M' && x.kind === 'pair' && !j.wrong?.M);
  for (const j of g.jobs.openJobs()) {
    const st = j.steps.find(x => !x.done && x.thing === thing && x.place && does(j, x));
    if (st) return short(refName(g.m, refOfPlace(st.place, g.m)));
  }
  return null;
}

/**
 * Mikkel holds a thing whose place is near her (within NEAR_PLACE_PX) while a guest or a thing whose job is done has the
 * outline: E puts it on that place (blind d3-3: "Mikkel, put plates on Ricky", "move stools" in front of the bar).
 * Returns the place's ref or null.
 */
export function heldPlaceNear(g, target) {
  const m = g.m;
  const held = m.mikkel.held;
  const spent = target?.type === 'obj' && g.jobs.list.some(j => j.state === 'done' && j.steps.some(s => s.thing === target.id));
  if (!held || (target?.type !== 'person' && !spent)) return null;
  for (const j of g.jobs.openJobs()) {
    const st = g.jobs.nextStep(j);
    if (!st || st.thing !== held || !st.place) continue;
    const ref = refOfPlace(st.place, m);
    const b = boxOf(m, ref);
    if (b && distToBox(m.stefy.x, m.stefy.y, b) <= NEAR_PLACE_PX) return ref;
  }
  return null;
}

/** Her step's line up now has had its reading time: Space closes it. */
export function busyRead(g) {
  const s = g.m.stefy;
  const cur = g.bub.current;
  return !!s.busy && !!cur && cur.conv === s.busy.key && g.bub.t - cur.start >= cur.min;
}

/**
 * The key bar model: [{ key, text, short? }] (short: the same without the target's name, used when the bar is full). With a
 * line up Space goes on with it and never acts on the target (game.js), so the bar says that, not the target's verb
 * (playtest 4, 1.6: Space read as landing on the cyclist while it only clicked through his lines).
 */
export function keybarModel(g, target) {
  const items = keybarCore(g, target);
  const b = g.bub;
  if (g.finished || g.modal || g.dusk?.active || !b?.current || b.hidden || g.m.stefy.pose) return items;
  if (g.m.stefy.busy && !busyRead(g)) return items;
  // the last line up (nothing waits behind it) closes on Space: the bar says so, never "next line" into a new look
  // (sitting P4-full-01: Space after a look's last line read as "more", and looked again)
  const more = b.queue.length > 0 || !!b.held;
  return [{ key: 'Space', text: more ? 'next line' : 'close', short: more ? 'next' : 'close' }, ...items.filter(i => i.key !== 'Space')];
}

function keybarCore(g, target) {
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
  // the rest of the dusk runs itself; on its camera tour Space only steps on (blind pilot 1: "look at the shower" stayed up),
  // and while the evening falls Space moves it on (blind d7-1d: 6 s with no key that did anything)
  if (g.dusk?.active) return g.dusk.phase === 'pan' || g.dusk.phase === 'lightsOn' ? [{ key: 'Space', text: 'next' }] : [];
  // her step under way is the core's to say: a feature's verb for the target would offer the step again (sitting 16: "take the
  // shiny key" under "Got the key!")
  if (!(s.busy && !s.pose)) {
    for (const f of g.features) {
      const r = f.keybar?.(g, target);
      if (r) return r;
    }
  }
  const items = [];
  if (s.sit) return [{ key: 'Space', text: 'stand up' }];
  const name = target ? short(refName(m, target)) : '';
  // Space
  // her step under way says so, never the same action again (blind D8: the second Space at the shed did nothing); its
  // read line goes on with Space
  const rent = g.rent?.phase;
  // a feature that owns what Space does with what she holds says so (day 3's plate): an item, or null for none
  let own;
  for (const f of g.features || []) if (own === undefined && f.spaceKey) own = f.spaceKey(g, target);
  if (own !== undefined) {
    if (own) items.push(own);
  } else if (rent === 'held') items.push(target?.type === 'obj' && target.id === 'jar' ? { key: 'Space', text: 'put the rent in the jar', short: 'pay the rent' }
    : { key: g.m.objects.get('rentFlower')?.name.replace(/^the /, '') || 'flower', text: 'to the jar at reception' });
  else if (rent === 'due' && target?.type === 'mikkel' && g.rent.atSpot()) items.push({ key: 'Space', text: 'take the rent', short: 'rent' });
  else if (s.busy && !s.pose) items.push(busyRead(g) ? { key: 'Space', text: 'next' } : { key: s.busy.kind === 'talk' ? 'talking' : 'working', text: 'under way...' });
  // while he lifts her (on purpose) Space does nothing, so the bar offers none (sitting 19 W18)
  else if (target && !s.pose) {
    const o = target.type === 'obj' ? m.objects.get(target.id) : null;
    if (o && o.tag === 'thing' && o.carry !== false && o.his) items.push({ key: 'Space', text: `look at ${name}`, short: 'look' });
    else if (o && o.tag === 'thing' && o.carry !== false) {
      items.push(o.heavy ? { key: 'Space', text: `lift ${name} (too heavy for you)`, short: 'lift (too heavy)' } : { key: 'Space', text: `pick up ${name}`, short: 'pick up' });
    } else if (s.carrying) {
      const out = g.jobs.evaluate('S', s.carrying, target);
      const t = short(refName(m, { type: 'obj', id: s.carrying }));
      if (target.type === 'mikkel' && canGive(g)) items.push({ key: 'Space', text: `give ${t} to Mikkel`, short: 'give' });
      else if (out.type === 'none' && target.type !== 'zone') {
        // never an action that fails: where it does go instead, which R says (blind d3-3: "put rope here (it won't fit)")
        // only her own step's place; his step's thing goes to him (blind D8: "wrench: Space on shower" soaked her)
        const goes = placeFor(g, s.carrying, 'S');
        if (goes) items.push({ key: t, text: `Space on ${goes}` });
        else if (placeFor(g, s.carrying)) items.push({ key: t, text: 'give it to Mikkel' });
      }
      // the sea takes nothing: it is set down at her feet, and the bar says so (blind L1-b3-1c: "put rope" on the sea)
      else if (out.type === 'none' && target.type === 'zone' && m.zones.get(target.id)?.kind === 'sea') items.push({ key: 'Space', text: `put ${t} down` });
      // to a guest it is a gift, not a put (blind D9-full-02: "put Emma's chair on Emma")
      else if (target.type === 'person') items.push({ key: 'Space', text: `give ${t} to ${name}`, short: 'give' });
      // a tool says what it does ("fix")
      else {
        const tv = m.objects.get(s.carrying)?.verb;
        items.push(tv ? { key: 'Space', text: `${tv} ${name} with ${t}`, short: `${tv} it` } : { key: 'Space', text: `put ${t} on ${name}`, short: `put ${t}` });
      }
    } else if (target.type === 'person') items.push({ key: 'Space', text: `talk to ${name}`, short: 'talk' });
    else if (target.type === 'mikkel' && g.hints.canTalk(g)) items.push({ key: 'Space', text: 'talk to Mikkel', short: 'talk' });
    else if (o?.id === g.porchId && g.dusk?.phase === 'toPorch') items.push({ key: 'Space', text: 'sit with Mikkel (end the day)', short: 'sit down' });
    else if (o?.sit && g.dusk?.phase === 'toPorch') items.push({ key: 'Space', text: 'sit here (the day ends on the glowing bench)', short: 'sit here' });
    else if (o?.sit) items.push({ key: 'Space', text: 'sit down' });
    else if (o?.toy) items.push({ key: 'Space', text: `ring ${name}`, short: 'ring' });
    else if (o?.id === 'sign' && g.dusk?.signStop?.(g)) {
      const letter = g.dusk.signStop(g).spend.replace(/^letter /, '');
      items.push({ key: 'Space', text: `put the ${letter} back on the sign`, short: 'put it back' });
    }
    else if (g.jobs.evaluate('S', null, target).type === 'step') {
      // a pick-up step (the I, the A) reads as one
      const now = g.jobs.evaluate('S', null, target).step?.now;
      items.push(now ? { key: 'Space', text: `pick up ${name}`, short: 'pick up' } : { key: 'Space', text: `use ${name}`, short: 'use' });
    }
    // a look only where Space says or sounds something (P3-full L3: "look at the camper van" with no reply)
    else if (g.hasLook?.(target) !== false) items.push({ key: 'Space', text: `look at ${name}`, short: 'look' });
  } else if (s.carrying && !s.pose) items.push({ key: 'Space', text: 'put down' });
  // E
  if (k.present && !s.pose) {
    if (!k.held) {
      if (target) {
        const o = target.type === 'obj' ? m.objects.get(target.id) : null;
        if (o && o.tag === 'thing' && o.carry !== false) items.push({ key: 'E', text: `Mikkel, move ${name}...`, short: 'Mikkel, move this...' });
        else {
          const out = g.jobs.evaluate('M', null, target);
          if (out.type === 'step') items.push({ key: 'E', text: `send Mikkel to ${refName(m, target)}`, short: 'send Mikkel' });
          // an ask only where he has a word for it (P3-full L3: "ask Mikkel about the camper van", no reply)
          else if (out.type === 'refuse' || g.hasLook?.(target, 'M') !== false) items.push({ key: 'E', text: target.type === 'mikkel' ? 'ask Mikkel' : `ask Mikkel about ${name}`, short: 'ask Mikkel' });
        }
      }
    } else if (!(target && target.type === 'obj' && target.id === k.held)) {
      // (on the thing he holds, forgetting it is Q's alone: one key for it)
      const held = short(refName(m, { type: 'obj', id: k.held }));
      const near = heldPlaceNear(g, target);
      if (near) items.push({ key: 'E', text: `Mikkel, put ${held} on ${short(refName(m, near))}`, short: `Mikkel, put ${held} there` });
      else if (target && target.type === 'obj' && m.objects.get(target.id).tag === 'thing') items.push({ key: 'E', text: `Mikkel, move ${name} instead...`, short: 'move this instead...' });
      // a put only where it does something; elsewhere the bar says where it goes, with no key (blind D8: "put ladder on Mikkel")
      else if (target && target.type !== 'mikkel') {
        const out = g.jobs.evaluate('M', k.held, target).type;
        const goes = placeFor(g, k.held);
        if (out === 'step') {
          // a tool says what he does with it (playtest 2: "put sledgehammer on boulder" read as "place item here")
          const verb = m.objects.get(k.held)?.verb;
          items.push(target.type === 'person' ? { key: 'E', text: `Mikkel, give ${held} to ${name}`, short: `Mikkel, give ${held}` }
            : verb ? { key: 'E', text: `Mikkel, ${verb} ${name} with ${held}`, short: `Mikkel, ${verb} it` }
              : { key: 'E', text: `Mikkel, put ${held} on ${name}`, short: `Mikkel, put ${held} here` });
        }
        // a reminder, not a key: it reads as the walk to take (blind D9-full-03 pressed E on "goes on boulder")
        else if (goes) items.push({ key: held, text: `take it to ${goes}` });
      } else if (m.objects.get(k.held)?.his && placeFor(g, k.held)) items.push({ key: held, text: `walk him to ${placeFor(g, k.held)} first`, short: `walk to ${placeFor(g, k.held)}` });
      else items.push({ key: 'E', text: `Mikkel, bring ${held} to me`, short: `bring ${held}` });
    }
  }
  // Q
  if (k.held) {
    items.push({ key: 'Q', text: `forget ${short(refName(m, { type: 'obj', id: k.held }))}`, short: 'forget it' });
  } else if (k.present && k.order) {
    // plain words in the bar (blind d2-1 and D9-full-02 read "(!impissed)" as a typo); her stamp line still says it
    items.push({ key: 'Q', text: 'stop Mikkel' });
  }
  // H, after a long while without progress: pulses once per job; the words only the first time (teach a mechanic once)
  const nudge = g.hints?.nudge;
  if (nudge) items.push({ key: 'H', text: nudge.teach ? 'stuck? a hint' : 'hint', short: 'hint', pulse: true });
  // N, once Mikkel has said to write it down (the day's `notebookAfter` beat): her notebook
  if (g.notebookTaught?.()) items.push({ key: 'N', text: 'notebook' });
  return items;
}
