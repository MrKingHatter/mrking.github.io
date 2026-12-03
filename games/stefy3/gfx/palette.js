/** palette.js - the frozen palette: every colour the signed style sample defines (97 colours), packed 0xrrggbb */
// Named sample constants first, then the character key colours, then the sample's inline colours. No colour twice:
// the key F is GOLD, f is GOLD_D, and the lilac plush on the reception shelf is CHAR_L.

export const PALETTE = Object.freeze({
  OUTLINE: 0x1e121a,
  G0: 0xbec45c, G1: 0x92b24a, G2: 0x6a963e, G3: 0x3e6e38, G4: 0x224630,
  S0: 0xeed8a6, S1: 0xe0c48e, S2: 0xccaa76, S3: 0xb28c60, SSH: 0x926e52,
  W0: 0xc6905c, W1: 0x9c6840, W2: 0x6c442e,
  T1: 0xce6242, T2: 0xe6865e, T3: 0xa44634, T4: 0x582624,
  OL_PINK: 0xec76a6, OL_LIGHT: 0xffb6d2, OL_DARK: 0xb84a7c,
  P0: 0xf2e6ce, P1: 0xdeceb2, P2: 0xc0ae94,
  ST0: 0xd6caac, ST1: 0xb2a48a, ST2: 0x847664,
  BULB: 0xfff0c8, LAMP: 0xffac54, MOON: 0xeeeed8, GLOW: 0xffb878,
  GOLD: 0xf6c440, GOLD_D: 0xc48c28,
  INTERIOR: 0x462e2a,
  WIRE: 0x3a2c2c,
  UI_TEXT: 0xfaf0de, UI_KEY: 0xffd26a, UI_PANEL: 0x1a1420,
  TARGET: 0xfff4d6,
  // character keys: an upper-case key is CHAR_<K>, a lower-case one CHAR_<K>_LC
  // Stefy's curls (H fill, h edge, j light): almost black, as in life, with a faint light so the curls still read
  CHAR_H: 0x1a1311, CHAR_H_LC: 0x2b201c, CHAR_J_LC: 0x54403a,
  CHAR_S_LC: 0xf2c098, CHAR_C_LC: 0xf09e92, CHAR_M_LC: 0xb25250, CHAR_E_LC: 0x24161c,
  CHAR_B: 0x3c70c8, CHAR_B_LC: 0x284e98,
  CHAR_W_LC: 0xf0e6ce, CHAR_W: 0xd2c4aa, CHAR_Z_LC: 0x784c32,
  CHAR_Y_LC: 0xf4d270, CHAR_Y: 0xcca24a, CHAR_G_LC: 0x302632, CHAR_L_LC: 0xcee8f2,
  CHAR_P_LC: 0x289284, CHAR_P: 0x1a6a62, CHAR_C: 0xe2f0e6, CHAR_N_LC: 0xfcfaf0,
  CHAR_K_LC: 0x9a825c, CHAR_K: 0x786244, CHAR_Z: 0x42322e,
  CHAR_R_LC: 0x704028, CHAR_R: 0x4e2a1c, CHAR_Q_LC: 0x9c623c,
  CHAR_X_LC: 0x282432, CHAR_X: 0x4a445a, CHAR_U_LC: 0xf8d4ba,
  CHAR_G: 0x467a54, CHAR_E: 0xc45c30, CHAR_L: 0xba9cdc, CHAR_O: 0xf08c32,
  CHAR_V_LC: 0xfaf8f0, CHAR_V: 0xcecac4, CHAR_D: 0x5aaae6, CHAR_D_LC: 0x326ebe,
  // the sample's inline colours
  PLUSH_PINK: 0xec8caa, PLUSH_TEAL: 0x50aaa0, PLUSH_YELLOW: 0xf0c85a,
  TAP_WATER: 0x508cbe, TAP_WATER_LIGHT: 0x8cc4e6,
  TEXT_SHADOW: 0x100a12,
  GRASS_MID: 0x7ea444, GRASS_LIGHT: 0xa0ba50,
  TENT2_1: 0xe2ac3e, TENT2_2: 0xf6cc68, TENT2_3: 0xb8822c,
  GUY_LINE: 0x786450, PEG: 0x5a5050,
  BULB_OFF: 0xc8c4b4, BULB_OFF_D: 0xb0aa9c,
  MOON_LIGHT: 0xc8d6ff, MOON_CRATER: 0xcecebc,
  ICON_BG: 0xfaf4e6, CHIP_BORDER: 0xf0e2c8,
  SHEET_BG: 0xe2d8c4, SHEET_FLOOR: 0xccc0aa,
});

export const PALETTE_COUNT = Object.keys(PALETTE).length;

/** The sample's case-sensitive character key map (CHAR_PAL): one grid character to one palette colour. */
export const CHAR_PAL = Object.freeze({
  H: PALETTE.CHAR_H, h: PALETTE.CHAR_H_LC, j: PALETTE.CHAR_J_LC,
  s: PALETTE.CHAR_S_LC, c: PALETTE.CHAR_C_LC, m: PALETTE.CHAR_M_LC, e: PALETTE.CHAR_E_LC,
  B: PALETTE.CHAR_B, b: PALETTE.CHAR_B_LC,
  w: PALETTE.CHAR_W_LC, W: PALETTE.CHAR_W, z: PALETTE.CHAR_Z_LC,
  y: PALETTE.CHAR_Y_LC, Y: PALETTE.CHAR_Y, g: PALETTE.CHAR_G_LC, l: PALETTE.CHAR_L_LC,
  p: PALETTE.CHAR_P_LC, P: PALETTE.CHAR_P, C: PALETTE.CHAR_C, n: PALETTE.CHAR_N_LC,
  k: PALETTE.CHAR_K_LC, K: PALETTE.CHAR_K, Z: PALETTE.CHAR_Z,
  r: PALETTE.CHAR_R_LC, R: PALETTE.CHAR_R, q: PALETTE.CHAR_Q_LC,
  x: PALETTE.CHAR_X_LC, X: PALETTE.CHAR_X, u: PALETTE.CHAR_U_LC,
  G: PALETTE.CHAR_G, E: PALETTE.CHAR_E, L: PALETTE.CHAR_L, O: PALETTE.CHAR_O,
  v: PALETTE.CHAR_V_LC, V: PALETTE.CHAR_V, D: PALETTE.CHAR_D, d: PALETTE.CHAR_D_LC, F: PALETTE.GOLD, f: PALETTE.GOLD_D,
});

const SET = new Set(Object.values(PALETTE));

/** Packs a colour given as 0xrrggbb, '#rrggbb' or [r, g, b] (null when it is none of them). */
export function packColor(c) {
  if (typeof c === 'number') return c >>> 0 & 0xffffff;
  if (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)) return parseInt(c.slice(1), 16);
  if (Array.isArray(c) && c.length >= 3) return ((c[0] & 255) << 16) | ((c[1] & 255) << 8) | (c[2] & 255);
  return null;
}

/** True when the colour (0xrrggbb, '#rrggbb' or [r, g, b]) is one of the palette's. */
export function isPaletteColor(c) {
  const n = packColor(c);
  return n !== null && SET.has(n);
}

/** A palette colour as [r, g, b]. */
export function rgbOf(n) {
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
