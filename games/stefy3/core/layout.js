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
  wheelSize: 18,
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
  sunflower: { x: 1215, y: 676 },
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

// Door 1 (Bake-off): the two kitchens. Items stand on the counters (bottom centre at y 470); `rect` = hit target.
const COUNTER = 470;
const item = (x, w, h, y = COUNTER) => ({ x, y, rect: { x: x - w / 2 - 6, y: y - h - 6, w: w + 12, h: h + 12 } });

export const DOOR1 = {
  moonDK: { x: 220, y: 172, r: 22 },
  moonIT: { x: 1050, y: 162, r: 22 },
  mikkel: { x: 300, y: 652 },
  stefy: { x: 980, y: 652 },
  answer: { x: 760, y: 330, w: 150, h: 50 },
  ring: { x: 722, y: 404 },
  phone: { x: 1240, y: COUNTER },
  phoneNote: { x: 1000, y: 16 },
  laptopDK: { x: 560, y: 440 },
  laptopIT: { x: 720, y: 440 },
  ask: { x: 1100, y: 664, w: 160, h: 46 },
  godnat: { x: 430, y: 262, w: 150, h: 50 },
  godnatText: { x: 175, y: 270, w: 210 },
  // Needed lines per half, asides (ambient) per half, hints in the active half.
  lineL: box(330, 64, 290),
  lineR: box(660, 64, 300),
  asideL: box(16, 200, 290),
  asideR: box(990, 196, 280),
  hintL: box(330, 190, 290),
  hintR: box(970, 300, 290),
  badgeL: { x: 470, y: 120 },
  badgeR: { x: 810, y: 120 },
  camL: { x: 170, y: 250, w: 330, h: 170 },
  card: { x: 760, y: 300, w: 160, h: 120 },
  wheelL: { x: 320, y: 290 },
  wheelR: { x: 960, y: 290 },
  rating: { x: 390, y: 180, w: 500, h: 270 },
  duetL: { x: 190, y: 420 },
  duetR: { x: 1090, y: 420 },
  items: {
    flourDK: item(50, 34, 48),
    bowlDK: item(190, 80, 50),
    sugarDK: item(380, 32, 42),
    butterDK: item(440, 44, 16),
    nutsDK: item(505, 40, 52),
    oven: { x: 465, y: 640, rect: { x: 393, y: 490, w: 144, h: 150 } },
    parcel: item(400, 68, 48),
    trayDK: item(190, 120, 22),
    flourIT: item(800, 34, 48),
    sugarIT: item(850, 32, 42),
    eggsIT: item(895, 36, 22),
    bowlIT: item(1090, 80, 50),
    nutsIT: item(1160, 44, 18),
    cupboard: { x: 1180, y: 640, rect: { x: 1076, y: 490, w: 174, h: 150 } },
    trayIT: item(1090, 120, 22),
  },
};

// Door 2 (Haunted delivery): the mansion fills the top (1280 x 500), his flat and her desk sit below it. Needed
// lines go at the top of each half (two lines); asides and hints in the strips. Interrupt items only exist while open.
export const DOOR2 = {
  moon: { x: 1170, y: 70, r: 26 },
  km: { x: 640, y: 500 },
  answer: { x: 1100, y: 548, w: 150, h: 50 },
  ring: { x: 1100, y: 540 },
  ask: { x: 1110, y: 668, w: 160, h: 46 },
  godnat: { x: 1100, y: 548, w: 150, h: 50 },
  godnatText: { x: 1010, y: 80, w: 210 },
  lineL: box(16, 4, 420, 2),
  lineR: box(800, 4, 440, 2),
  asideL: box(16, 520, 400, 2),
  asideR: box(700, 520, 400, 2),
  hintL: box(16, 520, 400, 2),
  hintR: box(700, 520, 400, 2),
  badgeL: { x: 478, y: 110 },
  badgeR: { x: 744, y: 110 },
  wheelL: { x: 330, y: 250 },
  wheelR: { x: 960, y: 250 },
  rating: { x: 390, y: 150, w: 500, h: 270 },
  duetL: { x: 320, y: 600 },
  duetR: { x: 960, y: 600 },
  duetLabel: { x: 560, y: 70, w: 160, h: 40 },
  phone: { x: 948, y: 650 },
  phoneNote: { x: 680, y: 520 },
  // The carry: the pointer's x in a half sets how far that end has gone along the route (see core/carry.js).
  carryX: { L: { x0: 40, w: 552 }, R: { x0: 688, w: 552 } },
  carryRect: { y: 300, w: 80, h: 60 },
  scale: 0.4,
  items: {
    doorbell: { rect: { x: 470, y: 612, w: 100, h: 90 }, half: 'L' },
    keyboard: { rect: { x: 230, y: 620, w: 160, h: 80 }, half: 'L' },
    dad: { rect: { x: 672, y: 612, w: 80, h: 90 }, half: 'R' },
    dog: { rect: { x: 1000, y: 630, w: 100, h: 70 }, half: 'R' },
  },
};

// Door 4 (The summit): the mountain fills the top (1280 x 500), his cold flat and her living room sit below it. Needed
// lines go at the top of each half, clear of the moon (left) and the tree's star (right); asides and hints in the
// strips, clear of the two of them. Interrupt items only exist while open.
export const DOOR4 = {
  moon: { x: 170, y: 80, r: 28 },
  km: { x: 640, y: 500 },
  answer: { x: 1100, y: 548, w: 150, h: 50 },
  ring: { x: 1100, y: 540 },
  ask: { x: 1110, y: 668, w: 160, h: 46 },
  godnat: { x: 1100, y: 548, w: 150, h: 50 },
  godnatText: { x: 340, y: 92, w: 260 },
  lineL: box(236, 4, 390, 2),
  lineR: box(656, 4, 380, 2),
  asideL: box(16, 516, 400, 2),
  asideR: box(866, 516, 400, 2),
  hintL: box(16, 516, 400, 2),
  hintR: box(866, 516, 400, 2),
  badgeL: { x: 478, y: 150 },
  badgeR: { x: 700, y: 110 },
  wheelL: { x: 330, y: 250 },
  wheelR: { x: 960, y: 250 },
  rating: { x: 390, y: 150, w: 500, h: 270 },
  duetL: { x: 330, y: 600 },
  duetR: { x: 960, y: 600 },
  duetLabel: { x: 560, y: 120, w: 160, h: 40 },
  subtitle: { x: 340, y: 436, w: 600, h: 40, size: 18 },
  phone: { x: 1000, y: 664 },
  phoneNote: { x: 700, y: 516 },
  mikkel: { x: 570, y: 694 },
  stefy: { x: 780, y: 694 },
  brother: { x: 1070, y: 694 },
  dogAt: { x: 696, y: 694 },
  fireworks: [{ x: 100, y: 584 }, { x: 440, y: 552 }, { x: 930, y: 540 }, { x: 1180, y: 590 }],
  // The climb: the pointer's x in a half sets where that climber heads along the route (see core/rope.js).
  ropeX: { L: { x0: 40, w: 552 }, R: { x0: 688, w: 552 } },
  climbRect: { y: 300, w: 80, h: 60 },
  scale: 0.5,
  items: {
    radiator: { rect: { x: 262, y: 570, w: 136, h: 124 }, half: 'L' },
    tv: { rect: { x: 842, y: 566, w: 132, h: 128 }, half: 'R' },
    dog: { rect: { x: 652, y: 644, w: 88, h: 52 }, half: 'R' },
  },
};

// His asides and hints share one box, so a hint replaces an aside instead of drawing over it.
const DOOR5_ASIDE_L = box(16, 184, 300);

// Door 5 (The moving flat): his first-class compartment on the night train, her dad's living room. `camL` is his
// webcam's view (what she sees). Needed lines sit at the top of each half, asides and hints clear of the train
// window's moon, the station sign's track and every face; the conductor stops out of the frame at `conductorStop`.
export const DOOR5 = {
  moonDK: { x: 300, y: 160, r: 20 },
  moonIT: { x: 1148, y: 160, r: 18 },
  mikkel: { x: 500, y: 652 },
  stefy: { x: 1180, y: 652 },
  conductorFrom: -90,
  conductorStop: 150,
  conductorIn: 370,
  answer: { x: 760, y: 400, w: 150, h: 50 },
  ring: { x: 796, y: 528 },
  laptopDK: { x: 384, y: 470 },
  laptopIT: { x: 800, y: 540 },
  laptopAt: { L: { x: 390, y: 520 }, R: { x: 800, y: 590 } },
  phone: { x: 705, y: 470 },
  phoneNote: { x: 1000, y: 16 },
  ask: { x: 1100, y: 664, w: 160, h: 46 },
  godnat: { x: 90, y: 556, w: 150, h: 50 },
  godnatText: { x: 175, y: 92, w: 260 },
  lineL: box(16, 14, 300),
  lineR: box(660, 64, 300),
  asideL: DOOR5_ASIDE_L,
  asideR: box(990, 196, 280),
  hintL: DOOR5_ASIDE_L,
  hintR: box(680, 220, 290),
  badgeL: { x: 600, y: 470 },
  badgeR: { x: 810, y: 120 },
  camL: { x: 332, y: 10, w: 294, h: 510 },
  window: { x: 50, y: 110, w: 330, h: 230 },
  curtain: { x: 322, y: 100, w: 70, h: 252 },
  sign: { from: 40, to: 300, gone: 540, y: 322 },
  poster: { x: 505, y: 196, w: 196, h: 190 },
  bag: { x: 540, y: 84, scale: 0.8 },
  wheelL: { x: 316, y: 300 },
  wheelR: { x: 960, y: 290 },
  rating: { x: 390, y: 180, w: 500, h: 270 },
  items: {
    bag: { x: 540, y: 84, rect: { x: 490, y: 14, w: 100, h: 76 } },
    window: { x: 356, y: 340, rect: { x: 300, y: 104, w: 96, h: 244 } },
    poster: { x: 505, y: 386, rect: { x: 407, y: 196, w: 196, h: 150 } },
    champagne: item(300, 52, 72, 520),
    gift1: item(900, 50, 40, 590),
    gift2: item(990, 50, 40, 590),
    dog: { x: 740, y: 652, rect: { x: 672, y: 556, w: 156, h: 100 } },
  },
};

// Door 3 (Lights and hearts): his living room in the dark, her windowsill. Shares door 1's bubble boxes, buttons and
// wheel spots. `card` is her camera picture on his half (bottom centre); `sheep` is where the sheep is on screen.
export const DOOR3 = {
  ...DOOR1,
  moonDK: { x: 240, y: 150, r: 20 },
  moonIT: { x: 1010, y: 146, r: 20 },
  candleLight: { x: 240, y: 520, r: 330 },
  card: { x: 470, y: 440, w: 220, h: 160 },
  sheep: { x: 472, y: 372, w: 50, h: 42 },
  godnatText: { x: 175, y: 270, w: 260 },
  phone: { x: 922, y: 326 },
  duetL: { x: 200, y: 380 },
  duetR: { x: 1080, y: 420 },
  lightsL: { x0: 30, y0: 44, x1: 610, y1: 44 },
  lightsR: { x0: 670, y0: 44, x1: 1250, y1: 44 },
  star: { x: 1070, y: 176 },
  items: {
    candle: item(165, 40, 126, 500),
    candleNear: item(300, 40, 126, 500),
    strips: item(235, 76, 30, 500),
    weave: item(360, 50, 50, 500),
    presepe: item(1040, 190, 124, 326),
    peach: item(1190, 30, 40, 326),
    dogBed: item(1010, 124, 24, 668),
    parcel: item(790, 68, 44, 656),
    post: item(1180, 68, 44, 650),
  },
};


// Door 6 (Christmas Eve). Split first: his snowy street (her dad's front door at the right edge) and her dad's dining
// room, 0 km. After the merge one room fills the screen: `merged` holds that phase's people, boxes and things; the
// needed lines sit in one row along the top (his, hers, her family's), asides below the ends of that row. Stefy and her
// dad stand behind the table, so the bowls and the things on it stay in sight in front of them.
const MERGED_ITEM = (x, w, h) => ({ x, y: 500, rect: { x: x - w / 2 - 6, y: 500 - h - 6, w: w + 12, h: h + 12 } });

export const DOOR6 = {
  moonDK: { x: 150, y: 110, r: 30 },
  moonIT: { x: 1178, y: 152, r: 18 },
  mikkel: { x: 360, y: 640 },
  nonna: { x: 150, y: 640 },
  lamp: { x: 60, y: 640 },
  doorDK: { x: 510, y: 612 },
  stefy: { x: 880, y: 652 },
  dad: { x: 1000, y: 652 },
  brother: { x: 1110, y: 652 },
  doorIT: { x: 730, y: 652 },
  tree: { x: 1205, y: 652 },
  phone: { x: 1110, y: 300 },
  phoneNote: { x: 1000, y: 16 },
  bell: { x: 452, y: 400, w: 150, h: 212 },
  door: { x: 678, y: 460, w: 104, h: 192 },
  ask: { x: 1100, y: 664, w: 160, h: 46 },
  lineL: box(240, 14, 300),
  lineR: box(698, 14, 262),  // right of the km badge (590..690)
  family: box(968, 14, 300),
  asideL: box(16, 200, 300),
  asideR: box(660, 140, 290),
  hintL: box(16, 200, 300),
  hintR: box(660, 140, 290),
  badgeL: { x: 580, y: 330 },
  badgeR: { x: 700, y: 330 },
  mergeS: 1.6,
  merged: {
    moon: { x: 300, y: 160, r: 24 },
    window: { x: 80, y: 110, w: 300, h: 230 },
    mikkel: { x: 300, y: 652 },
    // Stefy and her dad stand back behind the table (feet hidden by the cloth), so more than a head shows above it.
    stefy: { x: 560, y: 600 },
    dad: { x: 880, y: 620 },  // fully behind the table (cloth ends at 954); his head clear of the wheel and duet spot
    brother: { x: 1030, y: 652 },
    nonna: { x: 330, y: 420 },
    tree: { x: 1215, y: 652 },
    lineL: box(390, 10, 290),
    lineR: box(690, 10, 290),
    family: box(990, 10, 280),
    asideL: box(16, 10, 360),
    asideR: box(990, 130, 280),
    hintL: box(16, 10, 360),
    hintR: box(990, 130, 280),
    wheel: { x: 620, y: 286 },
    duetL: { x: 470, y: 300 },
    duetR: { x: 810, y: 300 },
    duetLabel: { x: 560, y: 134, w: 160, h: 40 },
    hands: { x: 304, y: 548, rect: { x: 258, y: 500, w: 92, h: 56 } },
    items: {
      risalamande: MERGED_ITEM(600, 70, 40),
      bowlM: MERGED_ITEM(425, 54, 26),
      bowlS: MERGED_ITEM(524, 54, 26),
      bowlD: MERGED_ITEM(862, 54, 26),
      bowlB: MERGED_ITEM(926, 54, 26),
      dog: { x: 720, y: 652, rect: { x: 650, y: 590, w: 140, h: 66 } },
      tree: { x: 1215, y: 652, rect: { x: 1120, y: 400, w: 150, h: 190 } },
    },
    // The things each passed duet bar brings back (door 1's cookies ... door 5's presents).
    recall: {
      cookies: { x: 700, y: 500 },
      angel: { x: 815, y: 500 },
      candle: { x: 478, y: 500 },
      presents: [{ x: 1110, y: 652 }, { x: 1170, y: 652 }],
      sunflower: { x: 780, y: 500 },
    },
  },
};

// The ending: the same room; her recall card in the middle, the end card over it (clear of the moon), the Godnat button on it.
export const ENDING = {
  moon: { x: 300, y: 160, r: 24 },
  mikkel: { x: 300, y: 652 },
  stefy: { x: 560, y: 600 },
  dad: { x: 880, y: 600 },
  brother: { x: 1060, y: 652 },  // clear of the end card's right edge
  sunflower: { x: 780, y: 500 },
  lineL: box(390, 10, 290),
  lineR: box(690, 10, 290),
  hint: box(990, 130, 280),
  recall: { x: 440, y: 170, w: 400, h: 150 },
  card: { x: 400, y: 140, w: 600, h: 320 },
  godnat: { x: 625, y: 380, w: 150, h: 50 },
  godnatText: { x: 700, y: 92, w: 420 },
  phone: { x: 1060, y: 330, scale: 1.2 },  // her phone with his last text, right of the card, over the brother's head
  ask: { x: 1100, y: 664, w: 160, h: 46 },
};