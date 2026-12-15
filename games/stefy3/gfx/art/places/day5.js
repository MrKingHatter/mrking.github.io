/** day5.js - the day 5 pieces drawn in the places style: the storm's branch (day 4's art), the woodpile, the driftwood beam, the pier, the lanterns and their posts, the cyclamen */
import { P, spr } from './kit.js';
import { makePier, makeCliffSteps, makeLookout, makeBramble, makeRocks } from './areas.js';
import { makeBranch } from './day4.js';
import { head, rentIndex } from './rent.js';

/** How many lanterns hang on the posts (0-3): the lantern job's steps done (core/day5.js keeps the same count). */
const lanternsHung = (g) => {
  const j = g.jobs.get('j28');
  if (!j) return g.m.built.has('lanternsLit') ? 3 : 0;
  return j.state === 'done' ? 3 : j.steps.filter(s => s.done && s.thing).length;
};

/** The driftwood beam (the pier's spine, carried together): a long grey-brown log with knots and a broken end. */
export function makeBeam() {
  const s = spr(28, 8);
  s.rect(1, 2, 26, 4, P.W1);
  s.rect(1, 2, 26, 1, P.W0);
  s.rect(1, 5, 26, 1, P.W2);
  for (const x of [6, 15, 21]) s.set(x, 3, P.W2);
  s.rect(0, 3, 1, 2, P.W2);
  s.set(27, 2, P.W1);
  s.set(27, 4, P.W1);
  s.rect(24, 1, 2, 1, P.W0);
  s.outline();
  return s;
}

/** The pier before it is built: four old posts standing in the water where the planks go (36 x 70, like the pier). */
export function makePierPosts() {
  const s = spr(36, 70);
  for (const x of [3, 31]) {
    for (const y of [20, 44, 62]) {
      s.rect(x, y, 2, 6, P.W2);
      s.set(x, y, P.W1);
    }
  }
  for (let x = 2; x < 34; x += 4) s.set(x, 68, P.TAP_WATER_LIGHT);
  s.outline();
  return s;
}

/** The woodpile by the shed: split logs stacked; with the storm's branch laid on top once he drags it there. */
export function makeWoodpile(branch) {
  const s = spr(26, 12);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const x = 2 + i * 6 + (row % 2) * 3;
      const y = 8 - row * 3;
      s.rect(x, y, 5, 3, P.W1);
      s.set(x + 2, y + 1, P.W0);
      s.rect(x, y + 2, 5, 1, P.W2);
    }
  }
  if (branch) {
    s.rect(0, 1, 26, 2, P.W2);
    s.rect(0, 1, 26, 1, P.W1);
    s.set(20, 0, P.G2);
    s.set(5, 0, P.G2);
  }
  s.outline();
  return s;
}

/** A lantern (carried one at a time, held up): a glass body in a dark frame with a ring on top. */
export function makeLantern(lit = false) {
  const s = spr(6, 8);
  s.rect(2, 0, 2, 1, P.WIRE);
  s.rect(1, 1, 4, 1, P.WIRE);
  s.rect(1, 2, 4, 5, lit ? P.LAMP : P.BULB_OFF);
  s.set(2, 3, lit ? P.BULB : P.BULB_OFF_D);
  s.rect(1, 7, 4, 1, P.WIRE);
  s.outline();
  return s;
}

/** The three low posts by the pier: `n` lanterns hung (0-3), lit once he lit them. */
export function makeLanternRow(n, lit) {
  const s = spr(40, 18);
  const lamp = makeLantern(lit);
  for (let i = 0; i < 3; i++) {
    const x = 4 + i * 14;
    s.rect(x + 2, 4, 2, 14, P.W1);
    s.rect(x + 3, 4, 1, 14, P.W2);
    s.rect(x, 4, 6, 1, P.W2);
    if (i < n) s.blit(lamp, x - 1, 5);
  }
  s.outline();
  return s;
}

/**
 * A small flower on its leaves: the cyclamen's pink swept-back petals, the hibiscus's wide red head, the daisy's white
 * cross round a gold eye, the moonflower closed (a bud) or open and pale.
 */
export function makeFlowerTuft(kind) {
  // the rent's flowers in the world: the same heads as the jar's (playtest 4, 2.9), over a leafy tuft
  const rent = { cyclamen: 'cyclamen', hibiscus: 'hibiscus', open: 'moonflower' }[kind];
  if (rent) {
    const t = spr(10, 10);
    t.rect(2, 7, 6, 3, P.G2);
    t.set(1, 8, P.G1);
    t.set(8, 8, P.G1);
    t.rect(4, 6, 1, 2, P.G3);
    head(t, rentIndex(rent), 1, 0);
    t.outline();
    return t;
  }
  const s = spr(6, 6);
  s.rect(1, 4, 4, 2, P.G2);
  s.set(2, 3, P.G3);
  if (kind === 'cyclamen') {
    s.rect(1, 0, 4, 2, P.OL_PINK);
    s.set(2, 0, P.OL_LIGHT);
    s.set(3, 2, P.OL_DARK);
  } else if (kind === 'hibiscus') {
    s.rect(0, 0, 6, 3, P.T1);
    s.set(2, 1, P.T3);
    s.set(3, 1, P.GOLD);
  } else if (kind === 'daisy') {
    for (const [x, y] of [[2, 0], [1, 1], [3, 1], [2, 2]]) s.set(x, y, P.MOON);
    s.set(2, 1, P.GOLD);
  } else if (kind === 'bud') {
    s.rect(2, 1, 2, 2, P.G1);
    s.set(2, 0, P.MOON);
  } else {
    s.rect(1, 0, 4, 3, P.MOON);
    s.set(2, 1, P.BULB);
    s.set(3, 1, P.GOLD);
  }
  s.outline();
  return s;
}

/** The day 5 layer's art (core/day5.js shows each by the day's state). */
export function registerDay5(registerArt) {
  // the old posts, then the pier once he nailed the beam (the beam is part of it)
  registerArt('obj:pier', { frames: [makePierPosts(), makePier(false)], bake: true, deck: true,
    frame: (g) => (g.m.built.has('pier') || g.jobs.get('j24')?.steps[1]?.done ? 1 : 0) });
  registerArt('obj:beam', { frames: [makeBeam()] });
  registerArt('obj:fallenBranch', { frames: [makeBranch()] });
  registerArt('obj:woodpile', { frames: [makeWoodpile(false), makeWoodpile(true)], bake: true, frame: (g) => (g.m.built.has('woodpile') ? 1 : 0) });
  for (let i = 1; i <= 3; i++) registerArt('obj:lantern' + i, { frames: [makeLantern()] });
  registerArt('obj:lanterns', { frames: [0, 1, 2, 3].map(n => makeLanternRow(n, false)).concat([makeLanternRow(3, true)]), bake: true,
    frame: (g) => (g.m.built.has('lanternsLit') ? 4 : lanternsHung(g)) });
  registerArt('obj:cyclamen', { frames: [makeFlowerTuft('cyclamen')] });
  // the cliff path's pieces day 7 still shows
  registerArt('obj:bramble', { frames: [makeBramble()] });
  registerArt('obj:cliffRocks', { frames: [makeRocks()] });
  registerArt('obj:cliffSteps', { frames: [makeCliffSteps()], bake: true });
  registerArt('obj:lookoutBench', { frames: [makeLookout()], bake: true });
  // the end of the pier is a sit spot on the pier's own planks: nothing of its own to draw
  registerArt('obj:pierEnd', { frames: [spr(32, 8)], outline: null });
}
