/** zones.js - target zones (a pitch, the sea) and the locked areas with the job that opens each (`opensBy`, plan 3.2) */

export const ZONES = [
  { id: 'covePitch', name: 'cove pitch', rect: [38, 27, 3, 2], kind: 'pitch', area: 'cove' },
  { id: 'sea', name: 'the sea', rect: [34, 30, 14, 4], kind: 'sea', area: 'cove' },
  { id: 'pitch1', name: 'pitch 1', rect: [15, 14, 3, 2], kind: 'pitch', area: 'upper' },
  { id: 'pitch2', name: 'pitch 2', rect: [22, 15, 3, 2], kind: 'pitch', area: 'upper' },
];

export const LOCKED = [
  { id: 'longBeach', opensBy: 'j8' },
  { id: 'lowerPitches', opensBy: 'j8' },
  { id: 'rocks', opensBy: 'j8' },
  { id: 'stream', opensBy: 'j15' },
  { id: 'pineWood', opensBy: 'j15' },
  { id: 'pier', opensBy: 'j24' },
  { id: 'cliffSteps', opensBy: 'q5-cliff' },
  { id: 'firstAidShed', opensBy: 'j31' },
];
