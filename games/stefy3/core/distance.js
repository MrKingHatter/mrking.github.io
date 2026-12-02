/** distance.js - the km badge value: 1500 in doors 1-4; door 5 drops with the train; door 6 shows 0 */

export const KM_HOME = 1500;
export const KM_TUNNEL = 120;

/** The km a door shows; `k` 0..1 is door 5's train progress (ignored elsewhere). */
export function kmFor(door, k = 0) {
  if (door >= 1 && door <= 4) return KM_HOME;
  if (door === 5) return Math.round(KM_HOME - (KM_HOME - KM_TUNNEL) * Math.min(1, Math.max(0, k)));
  return 0;
}
