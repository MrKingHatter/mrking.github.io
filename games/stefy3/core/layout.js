/** layout.js - design size, the font, and every named anchor, hit target and declared text box per scene */

export const DESIGN_W = 1280;
export const DESIGN_H = 720;

export const BUNDLED_FONT = 'Nunito';
export const FALLBACK_FONT = 'system-ui, sans-serif';
export const FONT_WAIT_MS = 3000;

let family = FALLBACK_FONT;
let version = 0;

/** Switches every text holder to a font family; bubbles re-measure when the version changes. */
export function useFont(fontFamily) {
  if (fontFamily === family) return;
  family = fontFamily;
  version++;
}

/** The bundled font family string with its fallback. */
export function bundledFamily() {
  return `"${BUNDLED_FONT}", ${FALLBACK_FONT}`;
}

/** Canvas font string in the current family. */
export function font(size, weight = 600) {
  return `${weight} ${size}px ${family}`;
}

/** Changes whenever the font family changes. */
export function fontVersion() {
  return version;
}

// Text boxes: x, y = top-left of the bubble, w = bubble width, size = text px, lines = most lines it holds.
// Bubbles grow downward from y; the declared height is for `lines` lines.
export const TEXT = {
  line: { size: 19, lineH: 24, padX: 18, padTop: 34, padBottom: 14, nameSize: 15 },
  buttonSize: 20,
};

const box = (x, y, w, lines = 3) => ({ x, y, w, lines });

export const TITLE = {
  moon: { x: 640, y: 150, r: 46 },
  mikkel: { x: 430, y: 664 },
  stefy: { x: 895, y: 664 },
  houseDK: { x: 250, y: 664, w: 300, h: 230 },
  houseIT: { x: 730, y: 664, w: 330, h: 240 },
  subtitle: { x: 640, y: 262 },
  title: { x: 640, y: 330 },
  prompt: { x: 640, y: 700 },
  start: { x: 0, y: 0, w: DESIGN_W, h: DESIGN_H },
};

const DOOR_W = 172;
const DOOR_H = 196;
const DOOR_GAP = 34;
const DOOR_X0 = 640 - (DOOR_W * 3 + DOOR_GAP * 2) / 2;
const DOOR_Y0 = 156;

export const ADVENT = {
  board: { x: 310, y: 64, w: 660, h: 560 },
  heading: { x: 640, y: 116 },
  moon: { x: 1120, y: 96, r: 30 },
  window: { x: 1030, y: 40, w: 180, h: 140 },
  mikkel: { x: 170, y: 676 },
  stefy: { x: 1110, y: 676 },
  duckie: { x: 900, y: 64 },
  doors: [0, 1, 2, 3, 4, 5].map(i => ({
    x: DOOR_X0 + (i % 3) * (DOOR_W + DOOR_GAP),
    y: DOOR_Y0 + Math.floor(i / 3) * (DOOR_H + DOOR_GAP),
    w: DOOR_W,
    h: DOOR_H,
  })),
  ask: { x: 560, y: 646, w: 160, h: 46 },
  bubbleMikkel: box(24, 204, 280),
  bubbleStefy: box(980, 214, 290),
};

export const STUB = {
  moonDK: { x: 220, y: 172 },
  moonIT: { x: 1050, y: 162 },
  mikkel: { x: 300, y: 652 },
  stefy: { x: 980, y: 652 },
  answer: { x: 760, y: 330, w: 150, h: 50 },
  ring: { x: 722, y: 404 },
  godnat: { x: 430, y: 262, w: 150, h: 50 },
  ask: { x: 1100, y: 664, w: 160, h: 46 },
  bubbleMikkel: box(330, 64, 290),
  bubbleStefy: box(660, 64, 300),
  bubbleHint: box(970, 286, 290),
  godnatText: { x: 175, y: 270, w: 210 },
};
