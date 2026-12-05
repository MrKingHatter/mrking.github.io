/** cast.js - art group "cast": the people and animals (day 1's from A1; the friends, strangers and lead poses of A2); see gfx/art.js */
// The grids live under gfx/art/cast/ and port the signed style sample (16 wide; '.' transparent; outline added by code).
// Actors anchor at their bottom-centre pixel, so taller (lifted) or wider (knocked down) frames sit right on the feet.
import { STEFY } from './cast/stefy.js';
import { MIKKEL } from './cast/mikkel.js';
import { EMMA } from './cast/emma.js';
import { CYCLIST_DEF, TOM, DUCK } from './cast/guests.js';
import { STEFY_A2, MIKKEL_A2 } from './cast/leads2.js';
import { FRIENDS } from './cast/friends.js';
import { STRANGERS } from './cast/strangers.js';
import { CHARMIE, SEAGULL, BOAR, CRAB_DEF, LIZARD, FROG, BUTTERFLIES, FIREFLIES } from './cast/animals.js';

/** Registers the cast's art (called once by the registry). */
export function register(registerArt) {
  registerArt('actor:stefy', { ...STEFY, actions: { ...STEFY.actions, ...STEFY_A2 } });
  registerArt('actor:mikkel', { ...MIKKEL, actions: { ...MIKKEL.actions, ...MIKKEL_A2 } });
  registerArt('actor:emma', EMMA);
  registerArt('actor:cyclist', CYCLIST_DEF);
  registerArt('actor:tom', TOM);
  registerArt('obj:duckie', { frames: [DUCK], bake: true });
  for (const [id, def] of Object.entries(FRIENDS)) registerArt('actor:' + id, def);
  for (const [id, def] of Object.entries(STRANGERS)) registerArt('actor:' + id, def);
  registerArt('actor:charmie', CHARMIE);
  registerArt('actor:seagull', SEAGULL);
  registerArt('actor:boar', BOAR);
  registerArt('actor:crab', CRAB_DEF);
  registerArt('actor:lizard', LIZARD);
  registerArt('actor:frog', FROG);
  registerArt('obj:butterflies', BUTTERFLIES);
  registerArt('obj:fireflies', FIREFLIES);
}
