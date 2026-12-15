/** zones.js - target zones (a pitch, the sea) and the locked areas with the job that opens each (`opensBy`, plan 3.2) */

// tent: [dx, dy, w, h] px in the pitch's box where its tent's dome is drawn once a guest has it (solid: core/pitches.js)
const TENT = [8, 3, 38, 25];

export const ZONES = [
  { id: 'covePitch', name: 'cove pitch', rect: [38, 27, 3, 2], kind: 'pitch', area: 'cove' },
  { id: 'sea', name: 'the sea', rect: [34, 30, 14, 4], kind: 'sea', area: 'cove' },
  { id: 'pitch1', name: 'pitch 1', rect: [15, 14, 3, 2], kind: 'pitch', area: 'upper', tent: [8, 3, 38, 25] },
  { id: 'pitch2', name: 'pitch 2', rect: [22, 15, 3, 2], kind: 'pitch', area: 'upper', tent: [3, 3, 38, 25] },
  // pitch 11 by the gate: the cyclist's on day 1 ("on the road at six")
  { id: 'pitch11', name: 'pitch 11', rect: [22.6, 7.6, 3, 2], kind: 'pitch', area: 'upper', tent: [8, 3, 38, 25] },
];

// Day 2's pitches (the check-ins pick them on the picture map) and the beach's sea; only day 2 on loads them (boot.js)
export const ZONES_D2 = [
  // pitch 3's east corner is where the main path turns down past it, pitch 6's east side the lane into the lower pitches (D9 C9)
  // camper: [dx, dy] of the Dutch camper (64 px, wider than the pitch) off the pitch's middle, clear of the cyclist's tent;
  // its guests stand in front of their camper's west end, off the corner where the main path meets the oleander path
  // (playtest 2) and clear of the gap down past it, which day 7's stage narrows (the festa stands on that lawn)
  // stageGuest: where they stand once the festa stage is up (day 7), beside the camper's east end, not under the stage (playtest 5, 7.6)
  { id: 'pitch3', name: 'pitch 3', rect: [25, 15.2, 3, 2], kind: 'pitch', area: 'upper', tent: TENT, guest: [0, 57], stageGuest: [64, 26], camper: [6, -2] },
  { id: 'pitch4', name: 'pitch 4', rect: [12.4, 23.4, 3, 2], kind: 'pitch', area: 'lower', tent: TENT },
  { id: 'pitch5', name: 'pitch 5', rect: [11.6, 26.6, 3, 2], kind: 'pitch', area: 'lower', tent: TENT },
  { id: 'pitch6', name: 'pitch 6', rect: [20.4, 23.2, 3, 2], kind: 'pitch', area: 'lower', tent: TENT, guest: [-8, 30] },
  { id: 'pitch7', name: 'pitch 7', rect: [24.6, 26.2, 3, 2], kind: 'pitch', area: 'lower', tent: TENT },
  { id: 'beachSea', name: 'the sea', rect: [1, 36, 29, 3], kind: 'sea', area: 'beach' },
  // the fisherman's spot on the flat rocks at the sea (day 2, his heart): his rod (core/day2.js), and the tent of whoever
  // she put there (`tent`: its base, solid like a pitch's dome)
  { id: 'fisherRocks', name: 'the rocks at the sea', rect: [25.6, 33.8, 2.4, 1.4], kind: 'spot', area: 'beach', guest: [10, 14], tent: [8, 8, 22, 12] },
];

// Day 4's two new pitches on the lower lawn (job 18: Liiv's, and one more for Charmie); only day 4 on loads them (boot.js)
export const ZONES_D4 = [
  // the guests (Liiv first, brambuska and Charmie on her right: core/day4.js) stand off the tent, never on it or at the
  // spots he holds it from (audit d4): pitch 8's above it, pitch 9's right of it, toward its pine
  { id: 'pitch8', name: 'pitch 8', rect: [15.6, 25.2, 3, 2], kind: 'pitch', area: 'lower', tent: TENT, guest: [8, -16] },
  // pitch 9's guests stand clear of the lane under pitch 7's tent, so whoever comes to Charmie has room by the passage (D9 C9)
  { id: 'pitch9', name: 'pitch 9', rect: [19.6, 26.3, 3, 2], kind: 'pitch', area: 'lower', tent: TENT, guest: [46, 30] },
];

// Day 5's two new pitches (job 26: the French guest's, and one more): on the lower lawn's south-east corner, nearest
// the sea (its card says so; audit d5: it stood farthest from it), and the lawn by the sign; only day 5 on loads them
// (boot.js). Pitch 10's guests stand above its tent, off pitch 7's
export const ZONES_D5 = [
  // (playtest 5, 5.4: its sign stood on pitch 7's tent; now it starts where that tent ends, its own tent at its left)
  { id: 'pitch10', name: 'pitch 10', rect: [27.4, 26.9, 3, 2], kind: 'pitch', area: 'lower', tent: [2, 3, 38, 25], guest: [22, -6] },
];

export const LOCKED = [
  { id: 'longBeach', opensBy: 'j8' },
  { id: 'lowerPitches', opensBy: 'j8' },
  { id: 'rocks', opensBy: 'j8' },
  { id: 'stream', opensBy: 'j15' },
  { id: 'pineWood', opensBy: 'j15' },
  { id: 'pier', opensBy: 'j24' },
  { id: 'firstAidShed', opensBy: 'j31' },
];
