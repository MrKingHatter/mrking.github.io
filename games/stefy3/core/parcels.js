/** parcels.js - the fixed parcels: door 1 sends pebernødder (they arrive in door 3), door 3 sends the Peach cutting */

export const PARCELS = {
  pebernodder: { sentIn: 1, arrivesIn: 3 },
  peach: { sentIn: 3, mentionedIn: 5 },
};

/** Sends a parcel once; a replay does not send it again. Returns true when it was sent now. */
export function sendParcel(progress, id) {
  if (!PARCELS[id]) throw new Error('stefy3: unknown parcel ' + id);
  if (progress.data.parcels.includes(id)) return false;
  progress.data.parcels = [...progress.data.parcels, id];
  progress.save();
  return true;
}

export function parcelSent(progress, id) {
  return progress.data.parcels.includes(id);
}
