/** places.js - art group "places": map objects by object id ('obj:<id>'), the day 1 layer's pitches and the ground ('ground:<kind>') */
// Static places are baked into the static layer (bake: true); things that are carried or move are drawn as sprites. The
// scene draws a baked place again over whatever stands behind it (feet above its feet), so its height covers them.
// The ground is composed for the whole map by gfx/ground.js; the reception building stands in it (nothing walks behind
// it) with its ground shadow and the shadows of the static places under their feet.
import { blitInto } from '../sprites.js';
import { composeGround, groundArt, GROUND_PAINT } from '../ground.js';
import { OBJECTS } from '../../data/objects.js';
import { makePine, makeHedge, makeTap, makeReception, RECEPTION, TENT_COLOURS } from './places/ports.js';
import {
  makeSign, LETTER_C, makePostbox, makeArch, BELL, makePeach, GUESTBOOK, makeBench, makeLights, makeShed, makeLadder,
  WRENCH, WRENCH_KEYS, makeShower, makeDemure, CHAIR, makeTentFrames, makeBar, makeUmbrella, makeBoat, TULIP, makePitch, grid,
} from './places/props.js';
import { P, spr } from './places/kit.js';
import {
  makeTents, makeStormTent, TENT_SET, makeCamper, makePines, makeBoulder, makeCairn, makePier, makeBridge, makeLookout, makeCliffSteps, makeBramble, makeRocks, makeReeds, makeWashing,
} from './places/areas.js';
import {
  makePitchPost, makeWordBoard, makePenguins, makeFlowerBox, makeLetter, makeStools, makeMenuBoard, makeOven, makeSmoke, makeNameTag,
  makePlanks, makeNest, makeFlytrap, makeRoseVase, makeTulipVase, makeDriftwood, makeStormMess, makeLeafHeap, makeLanternPost, makeHammock, makeCrates, makeStash,
  makeFirstAid, makeMannequin, makeBin, makeBasket, makeBunting,
} from './places/layers.js';
import { pitchTent } from '../../core/pitches.js';
import { makeJar, makeHeldFlower, makeFmnPot, RENT_FLOWERS } from './places/rent.js';
import { makePillow, makeStormLamp, makeRock, makeShelf, makeRose } from './places/day4.js';
import { makeStove, makeRope, makePlates, makeGuanciale, makeBasil, makeFallenPine, makeJam, makePlank } from './places/day3.js';
import { makeBeam, makePierPosts, makeBroom, makeShears } from './places/day5.js';
import { makeTorchStand, makeKeyStash, makeTowel, makeFluff } from './places/day6.js';
import { makeFestaLights, makeFestaTable, makeFestaPot, makeFestaStage, makePlanks as makeStagePlanks, makeVan, makeCrate } from './places/day7.js';

const T = 16;
/** The string lights' points: the reception roof, the pole top, the pine (the same as the scene's static lights). */
export const LIGHT_POINTS = [[37 * T, 4.4 * T], [33.5 * T, 7.4 * T], [19 * T, 11.2 * T]];
const LIT_TIMES = new Set(['dusk', 'night']);

/** The ground shadow under a static place's feet: [rx, ry] by its look, else by its box. */
const SHADOW = { pine: [22, 5], lights: [3, 1.5], sign: [30, 2], arch: [16, 1.5], shed: [28, 3], bar: [48, 3], boat: [15, 3],
  shower: [18, 2.5], hedge: [28, 3], umbrella: [4, 1.5] };

function shadowsOf(objects) {
  const out = [{ cx: RECEPTION.x + RECEPTION.w / 2, cy: RECEPTION.y + RECEPTION.h - 3, rx: RECEPTION.w / 2, ry: 3 }];
  for (const o of objects) {
    if (o.tag !== 'place' || o.from || o.hidden || o.foot === 0) continue;
    const [rx, ry] = SHADOW[o.id] || [Math.max(3, o.w * 0.45), Math.max(1.5, Math.min(3, o.w * 0.1))];
    out.push({ cx: o.x + o.w / 2, cy: o.y + o.h - 1, rx, ry });
  }
  return out;
}

/** The whole static ground of a map (paintStatic's compose hook): the composed ground, the reception standing in it. */
function composeMap(map, m) {
  const camp = !!map.AREAS?.some((a) => a.id === 'reception');
  const buf = composeGround(map, [...m.zones.values()], { shadows: camp ? shadowsOf([...m.objects.values()]) : [] });
  if (camp) blitInto(buf, m.w, m.h, makeReception(), RECEPTION.x, RECEPTION.y);
  return buf;
}

/** The washing-line pine; Emma's tent pole stuck in its crown until the ladder job is done. */
function pineFrame(stuck) {
  const s = makePine((t) => {
    for (let x = 33; x <= 58; x++) t.set(x, 36 + Math.round(3 * Math.sin(((x - 33) / 25) * Math.PI)), P.WIRE);
    t.rect(58, 36, 1, 34, P.W2);
    t.rect(42, 39, 4, 5, P.P0);
    t.rect(42, 43, 4, 1, P.P2);
    t.rect(49, 39, 4, 4, P.CHAR_D);
    t.rect(48, 39, 6, 1, P.CHAR_D_LC);
  });
  if (stuck) {
    for (let i = 0; i < 12; i++) {
      s.set(38 + Math.round(i * 0.7), 3 + i, P.CHAR_V);
      s.set(39 + Math.round(i * 0.7), 3 + i, P.ST2);
    }
    s.set(38, 2, P.TENT2_3);
  }
  return s;
}

/** Emma's tent: 0 packed (on the grass or carried), 1 pitched where it was put, 2 in the sea. */
function tentFrame(g, o) {
  const sea = g.m.zones.get('sea');
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h;
  if (sea && !o.heldBy && cx >= sea.x && cx < sea.x + sea.w && cy >= sea.y && cy < sea.y + sea.h + 8) return 2;
  return o.placed && !o.heldBy ? 1 : 0;
}

function lightsDef() {
  const o = OBJECTS.find((x) => x.id === 'lights');
  const box = { x: o.at[0] * T, y: o.at[1] * T, w: o.size[0], h: o.size[1] };
  const x0 = Math.floor(Math.min(...LIGHT_POINTS.map((p) => p[0]))) - 4;
  const y0 = Math.floor(Math.min(...LIGHT_POINTS.map((p) => p[1]))) - 4;
  return {
    frames: [0, 1, 2].map((st) => makeLights(st, box, LIGHT_POINTS)), bake: true, overhead: true, outline: null,
    anchor: [Math.round(box.x + box.w / 2) - x0, Math.round(box.y + box.h) - 1 - y0],
    frame: (g) => (!g.m.built.has('lightsUp') ? 0 : LIT_TIMES.has(g.time) ? 2 : 1),
  };
}

/** A day 2 pitch (3-7): its numbered post and pegs; taken, the guest's tent in their colour (frame 1 + TENT_SET index). */
function pitchFrames(n) {
  const make = (tent) => {
    const s = spr(48, 32);
    for (const [x, y] of [[1, 1], [45, 1], [1, 29], [45, 29]]) {
      s.rect(x, y, 2, 2, P.PEG);
      s.set(x, y, P.GUY_LINE);
    }
    if (tent) s.blit(tent, Math.floor((48 - tent.w) / 2) + 3, 32 - tent.h - 3);
    s.blit(makePitchPost(n), 2, 0);
    s.outline();
    return s;
  };
  const tents = makeTents();
  return [make(null), ...TENT_SET.map((c, i) => make(tents[i * 3]))];
}

/** The day 2 layer's art under the ids its objects and zones use (core/day2.js shows them by the day's state). */
function registerDay2(registerArt) {
  for (const n of [3, 4, 5, 6, 7, 8, 9, 10, 11]) {
    registerArt('obj:pitch' + n, { frames: pitchFrames(n), bake: true, frame: (g, z) => pitchTent(g, z.id) + 1 });
  }
  registerArt('obj:wordboard', { frames: [makeWordBoard(false), makeWordBoard(true)], bake: true,
    frame: (g) => (Object.keys(g.checkins || {}).length >= 3 ? 1 : 0) });
  registerArt('obj:flowerBox', { frames: [makeFlowerBox(false), makeFlowerBox(true)], bake: true, frame: (g) => (g.m.built.has('flowerBox') ? 1 : 0) });
  registerArt('obj:penguins', { frames: [makePenguins(false), makePenguins(true)] });
  registerArt('obj:penguin', { frames: [grid(['.xx.', 'xvvx', 'xOvx', 'xvvx', '.OO.'], { name: 'penguin' })] });
  registerArt('obj:gullNest', { frames: [makeNest()] });
  registerArt('obj:lowerPine', { frames: [makePines()[0]], bake: true });
  registerArt('obj:shadePine', { frames: [makePines()[0]], bake: true });
  registerArt('obj:parasol', { frames: [makeUmbrella()] });
  registerArt('obj:sledgehammer', { frames: [makeSledgehammer()] });
  for (let i = 1; i <= 5; i++) registerArt('obj:bloom' + i, { frames: [BLOOM] });
}

/** The sledgehammer from the shed (day 2): a grey head on a long handle, lying on the grass. */
function makeSledgehammer() {
  const s = spr(12, 8);
  s.rect(0, 3, 8, 2, P.W1);
  s.rect(0, 4, 8, 1, P.W2);
  s.rect(7, 1, 4, 6, P.ST1);
  s.rect(7, 5, 4, 2, P.ST2);
  s.outline();
  return s;
}

/** One oleander flower by the hedge (day 2's flower box): a pink head on a green stem. */
const BLOOM = (() => {
  const s = spr(6, 6);
  s.rect(2, 3, 1, 3, P.G2);
  s.rect(1, 1, 3, 2, P.OL_PINK);
  s.set(2, 0, P.OL_PINK);
  s.set(2, 1, P.OL_LIGHT);
  s.set(0, 2, P.OL_DARK);
  s.outline();
  return s;
})();

/** The day 3 layer's art under the ids its objects use (core/day3.js shows them by the day's state). */
function registerDay3(registerArt) {
  // blank until she writes it (j12's second step: playtest 2 saw nothing change), her NO CREAM, or his CREAM in his mess
  registerArt('obj:menuboard', { frames: [makeMenuBoard('blank'), makeMenuBoard('her'), makeMenuBoard('his')], bake: true,
    frame: (g) => (g.jobs.get('j12')?.steps[1]?.done || g.m.built.has('bar') ? 1 : 0) });
  registerArt('obj:stove', { frames: [makeStove()] });
  registerArt('obj:pizzaOven', { frames: [makeOven(false), makeOven(true)], bake: true, frame: (g) => (g.m.done.has('j14') ? 1 : 0) });
  registerArt('obj:guanciale', { frames: [makeGuanciale()] });
  registerArt('obj:plates', { frames: [makePlates()] });
  registerArt('obj:rope', { frames: [makeRope()] });
  registerArt('obj:fallenPine', { frames: [makeFallenPine()], bake: true });
  for (let i = 1; i <= 6; i++) registerArt('obj:plank' + i, { frames: [makePlank()] });
  registerArt('obj:letterI', { frames: [makeLetter('I')] });
  registerArt('obj:jam', { frames: [makeJam(true), makeJam(false)], frame: (g) => (g.m.done.has('j16') ? 1 : 0) });
  registerArt('obj:basil', { frames: [makeBasil()] });
}

/** The day 4 layer's art (core/day4.js shows each by the day's state; a storm tent flaps while the wind has it). */
function registerDay4(registerArt) {
  // day 4: flaps while the wind has it; day 5: flaps (saggy) until he pitches it again (blind d5-1b: it looked done)
  const flap = (g, o) => (g.features.find((f) => f.id === 'day4' || f.id === 'day5')?.flapping?.(g, o.id) ? 1 : 0);
  registerArt('obj:stormTentA', { frames: makeStormTent('A'), frame: flap });
  registerArt('obj:stormTentB', { frames: makeStormTent('B'), frame: flap });
  registerArt('obj:birdNest', { frames: [makeNest()] });
  registerArt('obj:pillow', { frames: [makePillow()] });
  registerArt('obj:stormLamp', { frames: [makeStormLamp(false), makeStormLamp(true)], frame: (g) => (g.m.done.has('j21') ? 1 : 0) });
  registerArt('obj:lighthouseRock', { frames: [makeRock()], bake: true });
  registerArt('obj:shelf', { frames: [makeShelf()], bake: true });
  registerArt('obj:rose', { frames: [makeRose()] });
  for (const ch of ['M', 'P', 'G']) registerArt('obj:fallen' + ch, { frames: [makeLetter(ch)] });
  // his branches (1, 3) are wood; her leaf heaps (2, 4) are leaves (blind d5-1a: all four read as branches)
  const mess = makeStormMess();
  for (let i = 1; i <= 4; i++) registerArt('obj:mess' + i, { frames: [i % 2 ? mess[i - 1] : makeLeafHeap(i)], bake: true });
}

/** The day 5 layer's art (core/day5.js shows each by the day's state): the pier by its job, the carried things, the cliff path. */
function registerDay5(registerArt) {
  // posts; his wobbly mess; built; her planks laid and not yet nailed (audit d5: the planks changed nothing on screen)
  registerArt('obj:pier', { frames: [makePierPosts(), makePier(true), makePier(false), makePier(false, true)], bake: true,
    frame: (g) => (g.m.built.has('pier') ? 2 : g.jobs.get('j24')?.steps[1]?.done ? 3 : 0) });
  registerArt('obj:beam', { frames: [makeBeam()] });
  // the tool in her hands while she works a step that names one (data: a step's `tool`; scenes/camp.js)
  registerArt('obj:toolBroom', { frames: [makeBroom()] });
  registerArt('obj:toolShears', { frames: [makeShears()] });
  registerArt('obj:lanternCrates', { frames: [makeCrates()] });
  registerArt('obj:lanterns', { frames: [makeLanternPost(false), makeLanternPost(true)], bake: true,
    frame: (g) => (LIT_TIMES.has(g.time) ? 1 : 0) });
  registerArt('obj:bramble', { frames: [makeBramble()] });
  // the bramble and the rocks stand in the cliff path's barrier: drawn over its bushes, not baked under them (blind D8 18a)
  registerArt('obj:cliffRocks', { frames: [makeRocks()] });
  registerArt('obj:cliffSteps', { frames: [makeCliffSteps()], bake: true });
  registerArt('obj:lookoutBench', { frames: [makeLookout()], bake: true });
  registerArt('obj:cyclamen', { frames: [BLOOM] });
  // the end of the pier is a sit spot on the pier's own planks: nothing of its own to draw
  registerArt('obj:pierEnd', { frames: [spr(32, 8)], outline: null });
}

/** The day 6 layer's art (core/day6.js shows each by the day's state): the shed, the mannequin, the bin, Tom's basket, the stage. */
function registerDay6(registerArt) {
  // the sign's E gleams in the open shed between the lock and her taking it (audit d6: "something shiny" was never drawn)
  registerArt('obj:firstaid', { frames: [makeFirstAid(false), makeFirstAid(true), makeFirstAid(true, true)], bake: true, frame: (g) => {
    const st = g.jobs.get('j31')?.steps;
    if (st?.[1]?.done && !st[2].done) return 2;
    return g.m.built.has('shed') || st?.[1]?.done ? 1 : 0;
  } });
  registerArt('obj:mannequin', { frames: [makeMannequin(false), makeMannequin(true)], bake: true, frame: (g) => (g.m.built.has('towelMannequin') ? 1 : 0) });
  registerArt('obj:bin', { frames: [makeBin(false), makeBin(true)], bake: true, frame: (g) => (g.m.built.has('binProof') ? 1 : 0) });
  registerArt('obj:tomBasket', { frames: [makeBasket(false), makeBasket(true)], bake: true, frame: (g) => (g.m.built.has('tomBasket') ? 1 : 0) });
  registerArt('obj:stagePlanks', { frames: [makePlanks()] });
  registerArt('obj:moonflower', { frames: [BLOOM] });
  registerArt('obj:torchStand', { frames: [makeTorchStand()], bake: true });
  registerArt('obj:keyStash', { frames: [makeKeyStash()] });
  registerArt('obj:towel', { frames: [makeTowel()] });
  for (let i = 1; i <= 3; i++) registerArt('obj:fluff' + i, { frames: [makeFluff(i)] });
}

/** The day 7 layer's art (core/day7.js shows each by the day's state): the stage, its planks and lights, the van and the crates, the table and the pot. */
function registerDay7(registerArt) {
  registerArt('obj:festaLights', { frames: [makeFestaLights()] });
  registerArt('obj:festaTable', { frames: [makeFestaTable(false), makeFestaTable(true)], bake: true, frame: (g) => (g.m.built.has('festaDinner') ? 1 : 0) });
  registerArt('obj:festaPot', { frames: [makeFestaPot()] });
  // the stage: staked out, half its deck, all of it; then the festa lights strung on it, unlit until the festa
  registerArt('obj:stage', { frames: [makeFestaStage(0), makeFestaStage(1), makeFestaStage(2), makeFestaStage(2, 'off'), makeFestaStage(2, 'on')], bake: true,
    frame: (g) => {
      if (g.m.built.has('festaOn')) return 4;
      if (g.m.built.has('stageFull')) return 3;
      const st = g.jobs.get('j36')?.steps;
      return st?.[1]?.done ? 2 : st?.[0]?.done ? 1 : 0;
    } });
  registerArt('obj:plankA', { frames: [makeStagePlanks()] });
  registerArt('obj:plankB', { frames: [makeStagePlanks()] });
  registerArt('obj:van', { frames: [makeVan()], bake: true });
  registerArt('obj:newCrate', { frames: [makeCrate(5)] });
  // the store's crate: day 3's emptied one until the new one is in, then the risotto's things leave it one by one
  registerArt('obj:pantry', { frames: [0, 1, 2, 3, 4, 5].map(makeCrate), frame: (g) => {
    const f = g.features?.find(x => x.id === 'recipe7');
    return g.jobs.get('j37')?.steps[0]?.done && f ? Math.min(5, f.recipe.toAdd.length) : 0;
  } });
}

/** Registers the places' art (called once by the registry). */
export function register(registerArt) {
  for (const [kind, paint] of Object.entries(GROUND_PAINT)) {
    const def = groundArt(paint);
    if (kind === 'void') def.compose = composeMap;
    registerArt('ground:' + kind, def);
  }
  // 1 the gate
  registerArt('obj:sign', { frames: [makeSign(false), makeSign(true), makeSign(true, true), makeSign(true, true, true), makeSign(true, true, true, true),
    makeSign(true, true, true, false, true), makeSign(true, true, true, false, true, true), makeSign(true, true, true, 'e')],
    // the storm's four letters gone (4), the M, P, G back but not the E (7) until day 6's dusk hangs it (signE)
    bake: true, frame: (g) => (g.m.built.has('signLit') ? 6 : g.m.built.has('signR') ? 5 : g.m.built.has('signStorm') && !g.m.built.has('signMPG') ? 4
      : g.m.built.has('signMPG') && !g.m.built.has('signE') ? 7 : g.m.built.has('signMPG') ? 3 : g.m.built.has('signI') ? 3 : g.m.built.has('signA') ? 2 : g.m.built.has('signC') ? 1 : 0) });
  registerArt('obj:letterC', { frames: [LETTER_C] });
  registerArt('obj:postbox', { frames: [makePostbox()], bake: true });
  registerArt('obj:arch', { frames: [makeArch()], bake: true });
  // 2 reception (the building is in the ground; Duckie is the cast's)
  registerArt('obj:bell', { frames: [BELL], bake: true });
  registerArt('obj:peach', { frames: [makePeach()], bake: true });
  registerArt('obj:guestbook', { frames: [GUESTBOOK], bake: true });
  registerArt('obj:porch', { frames: [makeBench(30)], bake: true });
  registerArt('obj:lights', lightsDef());
  // 4 showers and the shed
  registerArt('obj:shed', { frames: [makeShed()], bake: true });
  registerArt('obj:ladder', { frames: [makeLadder()] });
  registerArt('obj:wrench', { frames: [WRENCH], keys: WRENCH_KEYS });
  registerArt('obj:shower', { frames: [makeShower(true), makeShower(false)], bake: true, frame: (g) => (g.m.built.has('showerFixed') ? 1 : 0) });
  registerArt('obj:demure', { frames: [makeDemure()], bake: true });
  // 3 the upper pitches
  registerArt('obj:pine', { frames: [pineFrame(true), pineFrame(false)], bake: true, frame: (g) => (g.m.done.has('j3') ? 1 : 0) });
  registerArt('obj:tent', { frames: makeTentFrames(TENT_COLOURS.terracotta), frame: tentFrame });
  registerArt('obj:chair', { frames: [CHAIR] });
  registerArt('obj:tap', { frames: [makeTap()], bake: true });
  // 6 the oleander path, 5 the bar, the cove
  registerArt('obj:bench', { frames: [makeBench(28)], bake: true });
  registerArt('obj:hedge', { frames: [makeHedge(60, 4)], bake: true });
  registerArt('obj:bar', { frames: [makeBar(false), makeBar(true)], bake: true, frame: (g) => (g.m.built.has('bar') ? 1 : 0) });
  registerArt('obj:umbrella', { frames: [makeUmbrella()], bake: true });
  registerArt('obj:boat', { frames: [makeBoat()], bake: true });
  registerArt('obj:flower', { frames: [TULIP] });
  // the day 1 layer: the pitches' markers (zones, baked by the scene like static places), the cyclist's tent on pitch 2
  registerArt('obj:pitch1', { frames: [makePitch(48, 32, 1, false)], bake: true });
  registerArt('obj:pitch2', { frames: [makePitch(48, 32, 2, false), makePitch(48, 32, 2, true)], bake: true,
    frame: (g) => (pitchTent(g, 'pitch2') >= 0 ? 1 : 0) });
  registerArt('obj:covePitch', { frames: [makePitch(48, 32, 0, false)], bake: true });
  // areas 7-10 (A2; no day 1 object uses these ids): the lower pitches, the beach and pier, the stream and pine wood, the cliff
  // the Dutch couple's camper parks on their pitch (day 2): drawn as a sprite, its spot set by the check-in
  registerArt('obj:camper', { frames: [makeCamper()] });
  registerArt('obj:tents', { frames: makeTents() });
  registerArt('obj:pines', { frames: makePines(), bake: true });
  registerArt('obj:boulder', { frames: [makeBoulder(false), makeBoulder(true)], bake: true });
  registerArt('obj:cairn', { frames: [makeCairn()], bake: true });
  registerArt('obj:pier', { frames: [makePier(false), makePier(true)], bake: true });
  registerArt('obj:bridge', { frames: [makeBridge(true), makeBridge(false)], bake: true, frame: (g) => (g.jobs.get('j15')?.steps[2]?.done || g.m.done.has('j15') ? 1 : 0) });
  registerArt('obj:lookout', { frames: [makeLookout()], bake: true });
  registerArt('obj:cliffSteps', { frames: [makeCliffSteps()], bake: true });
  registerArt('obj:bramble', { frames: [makeBramble()] });
  registerArt('obj:rocks', { frames: [makeRocks()] });
  registerArt('obj:reeds', { frames: [makeReeds(0), makeReeds(1)] });
  registerArt('obj:washing', { frames: [makeWashing(0), makeWashing(1)], bake: true });
  // the day layers of days 2-7 (A2; new ids, placed on the same map by the day that builds them)
  registerArt('obj:pitchPosts', { frames: [3, 4, 5, 6, 7, 8, 9].map(makePitchPost), bake: true });
  registerArt('obj:wordBoard', { frames: [makeWordBoard(false), makeWordBoard(true)], bake: true });
  registerArt('obj:flowerBox', { frames: [makeFlowerBox(false), makeFlowerBox(true)], bake: true });
  for (const ch of ['A', 'I', 'E', 'M', 'P', 'N', 'R']) registerArt('obj:letter' + ch, { frames: [makeLetter(ch)] });
  registerArt('obj:stools', { frames: [makeStools()] });
  registerArt('obj:menuBoard', { frames: [makeMenuBoard('her'), makeMenuBoard('his')], bake: true });
  registerArt('obj:oven', { frames: [makeOven(false), makeOven(true)], bake: true });
  registerArt('obj:smoke', { frames: [makeSmoke(0), makeSmoke(1)], outline: null });
  registerArt('obj:nameTag', { frames: [makeNameTag(false), makeNameTag(true)] });
  registerArt('obj:planks', { frames: [makePlanks()] });
  registerArt('obj:nest', { frames: [makeNest()] });
  registerArt('obj:flytrap', { frames: [makeFlytrap()] });
  registerArt('obj:roseVase', { frames: [makeRoseVase()], anchor: [5, 31] });
  // the vases stand on the bar's counter: their feet are in front of the bar (so they draw over it), the art 14 px up, on the counter's ledge
  registerArt('obj:tulipVase', { frames: [makeTulipVase()], anchor: [5, 31] });
  // the rent: the jar on the counter shows the flowers paid so far; the flower she holds; his pot on the porch grows
  registerArt('obj:jar', { frames: Array.from({ length: 8 }, (_, n) => makeJar(n)), frame: (g) => g.rent?.jarCount() ?? g.prev?.jar ?? 0 });
  registerArt('obj:rentFlower', { frames: RENT_FLOWERS.map((_, i) => makeHeldFlower(i)), frame: (g, o) => o?.flower || 0 });
  registerArt('obj:fmnPot', { frames: [0, 1, 2, 3].map(makeFmnPot), frame: (g) => (g.m.built.has('fmnPicked') ? 3 : { sprout: 0, bud: 1, bloom: 2, picked: 3 }[g.ledger?.pot] ?? 0) });
  registerArt('obj:driftwood', { frames: [makeDriftwood()] });
  registerArt('obj:stormMess', { frames: makeStormMess() });
  registerArt('obj:lanternPost', { frames: [makeLanternPost(false), makeLanternPost(true)], bake: true });
  registerArt('obj:hammock', { frames: [makeHammock()], bake: true });
  registerArt('obj:crates', { frames: [makeCrates()] });
  // day 7: the stash given back is an empty mat (blind d7-1d: "the stash is empty" over a full one)
  registerArt('obj:stash', { frames: [makeStash(false), makeStash(true), makeStash(false, true)], bake: true,
    frame: (g) => (g.m.built.has('stashBack') ? 2 : 0) });
  registerArt('obj:firstAid', { frames: [makeFirstAid(false), makeFirstAid(true)], bake: true });
  registerArt('obj:mannequin', { frames: [makeMannequin(false), makeMannequin(true)], bake: true });
  registerArt('obj:bin', { frames: [makeBin(false), makeBin(true)], bake: true });
  registerArt('obj:basket', { frames: [makeBasket(false), makeBasket(true)], bake: true });
  registerArt('obj:bunting', { frames: [makeBunting()], bake: true, overhead: true });
  // day 2's objects and pitches (after the layers above: the flower box's frame follows its job)
  registerDay2(registerArt);
  registerDay3(registerArt);
  registerDay4(registerArt);
  registerDay5(registerArt);
  registerDay6(registerArt);
  registerDay7(registerArt);
}
