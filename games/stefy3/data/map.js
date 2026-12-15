/** map.js - the camp's layout in 16 px tiles (gate 4a): areas, walkable ground by state, locked parts, beat barriers */
// Rects are [x, y, w, h] in tiles. North (y 0) is the road and the gate; south is the sea. Day 1 opens areas 1-6 and
// the cove by the bar; the rest is drawn but locked until the job its zone names (data/zones.js, `opensBy`).

export const TILE = 16;
export const MAP_W = 60;
export const MAP_H = 40;

export const AREAS = [
  { id: 'gate', n: 1, name: 'the gate', rect: [24, 0, 12, 7] },
  { id: 'reception', n: 2, name: 'reception', rect: [34, 0, 14, 11] },
  { id: 'upper', n: 3, name: 'the upper pitches', rect: [12, 7, 16, 11] },
  { id: 'showers', n: 4, name: 'the showers', rect: [44, 9, 14, 8] },
  { id: 'bar', n: 5, name: 'the bar', rect: [36, 17, 12, 9] },
  { id: 'oleander', n: 6, name: 'the oleander path', rect: [24, 17, 12, 6] },
  { id: 'cove', n: 11, name: 'the cove', rect: [34, 26, 14, 8] },
  { id: 'path', n: 0, name: 'the main path', rect: [28, 7, 4, 10] },
];

// Walkable ground on day 1 (kind = how the greybox paints it).
export const WALK = [
  // the lawn west of the main path above the upper pitches, pitch 11's (the cyclist's, by the road) from day 1
  { rect: [14, 7, 14, 4], kind: 'grass' },
  { rect: [26, 2, 10, 5], kind: 'path' },
  { rect: [34, 6, 14, 5], kind: 'path' },
  { rect: [28, 6, 4, 13], kind: 'path' },
  { rect: [44, 10, 12, 6], kind: 'grass' },
  { rect: [14, 11, 14, 7], kind: 'grass' },
  { rect: [24, 18, 14, 4], kind: 'path' },
  { rect: [36, 18, 10, 8], kind: 'path' },
  { rect: [37, 26, 8, 4], kind: 'sand' },
];

// Drawn but not walkable on day 1. `zone` names the locked zone in zones.js.
export const SCENERY = [
  { rect: [20, 0, 40, 1], kind: 'road' },
  // the gate's top row: path under the arch, but she stops a tile short of the road so the camera frames heads there
  { rect: [26, 1, 10, 1], kind: 'path' },
  { rect: [0, 6, 6, 22], kind: 'wood', zone: 'pineWood' },
  { rect: [6, 6, 3, 22], kind: 'water', zone: 'stream' },
  { rect: [10, 22, 20, 7], kind: 'locked', zone: 'lowerPitches' },
  { rect: [0, 30, 34, 10], kind: 'sand', zone: 'longBeach' },
  // the beach's west end and its east end below the rocks: a low rock rim, so her stop reads as one (P3 M12: flat sand)
  { rect: [0, 30, 1, 6], kind: 'rock' },
  { rect: [30, 34, 1, 2], kind: 'rock' },
  { rect: [30, 22, 6, 12], kind: 'rock' },
  { rect: [34, 30, 26, 10], kind: 'water' },
  { rect: [0, 36, 34, 4], kind: 'water' },
  { rect: [46, 18, 14, 12], kind: 'hedge' },
  { rect: [9, 6, 5, 16], kind: 'hedge' },
];

// Edges of the walkable ground that look open but are not, from day 1 (the days add theirs): pushing into one says
// "no way through" (blind D9-full-01: 20 s pushed down-left into the lawn below reception read as a frozen game)
export const OPEN_EDGES = [
  // the lawn below reception's sand, and (day 1, before day 2 opens it) the lawn strip west of it with the lights pole
  [32, 10.5, 11.5, 0.6],
  [33.9, 7, 0.6, 4],
  // the grey rock below the oleander path, its north edge and its east edge by the bar path (blind P2-full-12: a flat
  // grey slab that refused her silently; its west edge has its chip from day 2)
  [30, 21.4, 6, 0.8, 'no way: rocks'],
  [35.6, 22, 1, 4, 'no way: rocks'],
];

// Day 2 on (boot.js mapFor): the lower pitches are open grass from the morning; the boulder (objects-later.js) stands on
// the only way down to the long beach until job 8 breaks it.
export const DAY2_ADDS = {
  AREAS: [
    { id: 'lower', n: 7, name: 'the lower pitches', rect: [10, 22, 20, 8] },
    { id: 'beach', n: 8, name: 'the beach', rect: [0, 30, 30, 10] },
  ],
  WALK: [
    { rect: [10, 22, 20, 7], kind: 'grass' },
    { rect: [17, 29, 2, 1], kind: 'sand' },
    { rect: [1, 30, 29, 6], kind: 'sand' },
    // reception's sand reaches the main path: the lights pole stands on its edge and the way round the word board's
    // left leg is open; the lawn strip between was a dead-end nook (blind d2-2 and d2-3: stuck behind the board and the pole)
    // (drawn as the lawn it was on day 1, so the bush round the pole stays: playtest 4, 2.1)
    { rect: [32, 7, 2, 4], kind: 'grass' },
  ],
  // where an edge of the walkable ground looks open but is not (grass that reads as lawn): only here does pushing into it
  // say "no way through" (blind d2-2: the chip on every hedge, sea and rock edge was noise)
  OPEN_EDGES: [
    // the shower yard's west edge (its way out is up, by reception: blind D9-full-03 pushed west for a whole batch), and
    // its east edge (blind d4-2b: it read as the way east to the cove; the hedge wall is solid)
    [43.5, 9.6, 1.4, 6.6, 'no way through'],
    [54.6, 9.6, 1.4, 6.6],
    // the beach's north edge east of the gap down from the lower pitches (blind D9-full-04: pushed up into it twice)
    [19, 30, 11, 0.6, 'no way up'],
    // the rocks east of the lower pitches (blind D9-full-08: read as the way to the cove, a third time)
    [30, 22, 0.6, 7, 'no way: rocks'],
    // the same rocks at the beach's east end, down to the rim below them, and the rim at its west end
    [29.6, 30, 0.8, 6, 'no way: rocks'],
    [0.6, 30, 0.8, 6, 'no way: rocks'],
  ],
  SPOTS: {
    // by the bell, clear of the way in from the gate (the gap left of the bell, above the string lights)
    start: [38.0, 6.4],
    joelFrom: [30, 2.6], ollieFrom: [29, 2.4], andriFrom: [30, 2.6], fishermanFrom: [30, 2.6],
    // the twist's two arrivals stand apart at the gate: the German kid ahead (he checks in first), the Dutch man on
    // his own side of her
    germanKidFrom: [32.6, 2.6], dutchWomanFrom: [29.4, 2.8], dutchManFrom: [30.8, 2.9],
    // the desk spots wait below the gap in, off the ways to the bell, the porch and the showers; the Dutch couple north
    // of the porch bench (the bench's south side is the only way to the showers)
    joel: [38.4, 9.9], ollie: [37, 10.2], andri: [38.4, 9.9], fisherman: [43.8, 7.2], germanKid: [38.4, 9.9], dutchWoman: [43.8, 7.2], dutchMan: [45.2, 7.4],
    // Joel comes back to reception to say the seagull took Pingu: in the corner left of the desk
    joelAsk: [36.0, 10.6],
  },
};

// Day 3 on (boot.js mapFor): the stream and the pine wood stay closed by the hedge all week (the bridge job is cut).
export const DAY3_ADDS = {
  WALK: [],
  OPEN_EDGES: [
    // the lawn beside the camp sign, north of that strip: thick hedge growth, so the chip says what stops her
    [25.4, 2, 1.4, 5, 'no way: thick hedge'],
  ],
  SPOTS: {
    // Ricky waits at the gate's side of the bar
    rickyFrom: [30, 2.6], ricky: [42.3, 24.3], tom: [48.4, 13.2],
    // the cyclist stands one tile further south than on day 2: her way to the planks passes his old spot
    cyclistPitch: [21.4, 18.2],
  },
};

// Day 4 on (boot.js mapFor): Liiv, brambuska and Charmie walk in from the gate to the desk.
export const DAY4_ADDS = {
  SPOTS: {
    liivFrom: [30.4, 2.6], brambuskaFrom: [29.2, 2.4], charmieFrom: [28.4, 2.8],
    liiv: [38.4, 9.9], brambuska: [37.0, 10.2], charmie: [35.9, 10.4],
  },
};

// Day 5 on (boot.js mapFor): the French guest and Ju walk in; the pine wood's clearing beyond the stream;
// the pier's planks out over the water, walkable once its job is done (BARRIERS)
export const DAY5_ADDS = {
  WALK: [
    { rect: [1, 12, 5, 6], kind: 'grass' },
    { rect: [6, 14, 3, 2], kind: 'water' },
    { rect: [22, 36, 2, 2], kind: 'water' },
  ],
  BARRIERS: [
    // (open: a build that lifts it before its job is done: the pier is walkable once nailed, before the hammer goes home, playtest 5 5.6)
    { id: 'pierPlanks', rect: [22, 36, 2, 2], until: 'j24', open: 'pierNailed', name: 'the pier', unseen: true },
  ],
  SPOTS: {
    frenchGuestFrom: [30.4, 2.6], juFrom: [29.2, 2.4],
    frenchGuest: [38.4, 9.9], ju: [37.0, 10.2],
  },
};

// Beat barriers: bushes on the path that clear when the job is done ("only the path to reception is open").
export const BARRIERS = [
  { id: 'bushes', rect: [28, 11, 4, 1], until: 'j1', name: 'the bushes' },
];

// Buildings drawn in the ground (gfx/art/places/ports.js RECEPTION): solid down to the walk in front of the counter
// (blind D8 C9: the gate path's last column ran into the reception's left wall)
export const SOLID = [
  { id: 'reception', rect: [35.125, 0.75, 12.5, 5.25] },
];

// A low fence round a yard's open ground (gfx/ground.js draws it where the ground beyond is blocked, gate posts at the way
// in): the shower yard (blind D8 C16: its lawn edges read as open)
export const FENCES = [
  { id: 'showerYard', rect: [44, 10, 12, 6] },
];

// Where people stand at each beat (tile coords of the feet).
export const SPOTS = {
  start: [30, 3],
  mikkelGate: [31, 3.2],
  emmaPine: [21, 15],
  // Emma walks in from the gate with her tent bag and chair (core/day1.js sets them down by the pine)
  emmaFrom: [30, 2.6],
  // the cyclist waits at the desk to check in (core/checkin.js isWaiting)
  cyclist: [39, 9],
  cyclistDesk: [39, 9],
  // the guests stand beside their pitched tents, never on them (each tent is 40 px wide on its pitch's centre)
  cyclistPitch: [21.4, 16.8],
  // in front of her tent's door on the sand (playtest 2: at y 490 she stood in the sea), right of the middle; on days 4
  // and 7 she keeps behind her tent (`emmaBack`): the strip in front of it is Mikkel's way along the cove, and the
  // gap between her tent and the boat the cove's way down (D9 C9)
  covePitch: [40.4, 29.75],
  emmaBack: [39.5, 26.75],
  // day 7: the cove's east corner between the bar's bins and the boat, off the way down (behind her tent she stood
  // in it: Stefy and Mikkel squeezed through her, d7 gate overlaps)
  emmaFesta: [44.2, 27.1],
  porch: [44.5, 9.6],
};
