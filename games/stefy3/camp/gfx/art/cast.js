/** cast.js - art group "cast": the people and animals (proof: Stefy front and walk, Duckie); registered by gfx/art.js */
// Grids port the signed style sample exactly (16 wide; '.' is transparent; keys from CHAR_PAL; outline added by code).

const STEFY_FRONT = [
  '................',
  '....hh.hhh.hh...',
  '...hHjhHjHhHjh..',
  '..hHjHHHjHHHjHh.',
  '.hHjHHssssjHjHh.',
  '.hHHHsessesHHjh.',
  '.jHHHcsssscHHHh.',
  '.hHjHHsmmsHHjHh.',
  '.hHjHHHssHHHjHh.',
  '.hjHBBBBBBBBHjh.',
  '.hHBBBBBBBBBBHh.',
  '..hsBBBBBBBBsh..',
  '...s.BBBBBB.s...',
  '...s.bBBBBb.s...',
  '...s.bbbbbb.s...',
  '...swwwwwwwws...',
  '....wwwWWwww....',
  '....www..www....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....ss..ss.....',
  '.....zz..zz.....',
  '................',
];

const STEFY_WALK_L = [
  '................',
  '.....hh.hhh.hh..',
  '....hHjhHjHhHjh.',
  '...hHHjHHHjHHjh.',
  '..hjHHHHjHHjHHh.',
  '..hHssHHjHHHjHh.',
  '..hsessHHjHHHjh.',
  '..hsscsHjHHHjHh.',
  '..hsmsHHHjHHHh..',
  '..hHssHHjHHHjh..',
  '...hBBBBBBHjHh..',
  '....BBBBBBBHjh..',
  '....BBBBbBBhh...',
  '.....BBBbB......',
  '.....bbbsb......',
  '....wwwwww......',
  '....wwwwww......',
  '....ww..ww......',
  '....ss...ss.....',
  '....ss...ss.....',
  '...ss.....ss....',
  '...ss.....ss....',
  '...ss.....ss....',
  '..zzz.....zz....',
  '................',
];

// Duckie: the white crocheted duck plush with a small orange beak and a crooked yellow crown
const DUCK = [
  '..........',
  '......F.F.',
  '....FFFF..',
  '...vvvvv..',
  '..vevvevV.',
  '..vvOOvvV.',
  '..vvvvvvV.',
  '...vvvvV..',
  '...VVVVV..',
  '..........',
];

/** Registers the cast's art (called once by the registry). */
export function register(registerArt) {
  registerArt('actor:stefy', {
    anchor: [8, 24],
    actions: {
      idle: { front: [STEFY_FRONT] },
      walk: { left: [STEFY_WALK_L] },
    },
  });
  registerArt('obj:duckie', { frames: [DUCK], bake: true });
}
