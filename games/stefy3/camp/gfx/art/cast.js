/** cast.js - art group "cast": day 1's people and animals (Stefy, Mikkel, Emma, the cyclist, Tom, Duckie); see gfx/art.js */
// The grids live under gfx/art/cast/ and port the signed style sample (16 wide; '.' transparent; outline added by code).
// Actors anchor at their bottom-centre pixel, so taller (lifted) or wider (knocked down) frames sit right on the feet.
import { STEFY } from './cast/stefy.js';
import { MIKKEL } from './cast/mikkel.js';
import { EMMA } from './cast/emma.js';
import { CYCLIST_DEF, TOM, DUCK } from './cast/guests.js';

/** Registers the cast's art (called once by the registry). */
export function register(registerArt) {
  registerArt('actor:stefy', STEFY);
  registerArt('actor:mikkel', MIKKEL);
  registerArt('actor:emma', EMMA);
  registerArt('actor:cyclist', CYCLIST_DEF);
  registerArt('actor:tom', TOM);
  registerArt('obj:duckie', { frames: [DUCK], bake: true });
}
