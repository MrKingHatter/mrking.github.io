/** guests.js - the week's guests: the day each arrives, the spot their ask fits (their heart), where they wait unplaced */
// spot: the pitch (zone) or place their ask names; a guest put anywhere else is accepted with no heart. with: who came
// with them (no heart of their own; present with them). bench: [x, y] tiles on the reception bench, where a guest she never
// checked in waits with their bags (core/checkin.js Guests). The fisherman's rocks and Tom's basket are their day's to build.
export const GUESTS = {
  emma: { day: 1, spot: 'covePitch', wish: 'by the sea', bench: [34.4, 8.9] },
  cyclist: { day: 1, spot: 'pitch11', wish: 'by the road, off at six', bench: [35.15, 8.9] },
  joel: { day: 2, spot: 'pitch7', wish: 'by the beach path', bench: [35.9, 8.9] },
  ollie: { day: 2, with: 'joel', bench: [36.65, 8.9] },
  fisherman: { day: 2, spot: 'fisherRocks', wish: 'at the sea, on the rocks', bench: [34.4, 9.7] },
  andri: { day: 2, spot: 'pitch2', wish: 'where the wifi reaches', bench: [35.15, 9.7] },
  ricky: { day: 3, spot: 'pitch6', wish: 'by the bar path', bench: [35.9, 9.7] },
  dutchWoman: { day: 3, spot: 'pitch3', wish: 'the camper pitch, sun all day', bench: [36.65, 9.7] },
  dutchMan: { day: 3, with: 'dutchWoman', bench: [34.4, 10.5] },
  liiv: { day: 4, spot: 'pitch9', wish: 'sheltered by the trees', bench: [35.15, 10.5] },
  brambuska: { day: 4, with: 'liiv', bench: [35.9, 10.5] },
  charmie: { day: 4, with: 'liiv', bench: [36.65, 10.5] },
  frenchGuest: { day: 5, spot: 'pitch10', wish: 'nearest the sea', bench: [33.9, 9.7] },
  ju: { day: 5, spot: 'pitch1', wish: 'quiet, for streaming', bench: [33.9, 10.5] },
  tom: { day: 6, spot: 'tomBasket', wish: 'his basket by the bins', bench: [37.4, 8.9] },
};

/**
 * The week's other tent pitches, in the order a check-in map offers them when the day's own cards have too few free for the
 * guests the day still brings (playtest 4, 5.7: the cyclist on pitch 1 and Andri on pitch 2 left the French guest none).
 */
export const SPARE_PITCHES = [
  { id: 'pitch5', n: 5, pic: 'sun', word: 'free' },
  { id: 'pitch4', n: 4, pic: 'pine', word: 'free' },
  { id: 'pitch8', n: 8, pic: 'flower', word: 'free' },
  { id: 'pitch3', n: 3, pic: 'sun', word: 'free' },
  { id: 'pitch6', n: 6, pic: 'flower', word: 'free' },
  { id: 'pitch9', n: 9, pic: 'pine', word: 'free' },
  { id: 'pitch7', n: 7, pic: 'wave', word: 'free' },
  { id: 'pitch10', n: 10, pic: 'wave', word: 'free' },
  { id: 'pitch2', n: 2, pic: 'flower', word: 'free' },
  { id: 'pitch1', n: 1, pic: 'pine', word: 'free' },
  { id: 'pitch11', n: 11, pic: 'sign', word: 'free' },
].map(p => ({ ...p, say: 'ci_spare' }));

/** The guests who arrive on day n. */
export function guestsOf(n) {
  return Object.keys(GUESTS).filter(id => GUESTS[id].day === n);
}
