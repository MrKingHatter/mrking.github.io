/** props.js - the things in the six doors, drawn from shapes; each stands with its bottom centre at (x, y) */
import { PROPS, SHARED, ROOM_IT, SKIN } from './palette.js';
import {
  fillRoundRect, fillEllipse, fillCircle, fillShape, fillStar, glow, hexAlpha, roundRect, strokeCurve,
  fillTextCentered,
} from './shapes.js';
import { drawDuckie } from './rooms.js';
import { font } from '../core/layout.js';

/** Runs `draw` with the origin at (x, y), scaled and optionally mirrored or rotated. */
function placed(ctx, x, y, opts, draw) {
  const { scale = 1, facing = 1, rotation = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (rotation) ctx.rotate(rotation);
  ctx.scale(scale * facing, scale);
  draw();
  ctx.restore();
}

// ---------- door 1: bake-off ----------

/** A paper bag of flour with a wheat label. */
export function drawFlour(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-17, 0], [17, 0], [16, -40], [-16, -40]], PROPS.paper);
    fillShape(ctx, [[-16, -40], [16, -40], [12, -48], [-12, -48]], PROPS.paperShade);
    fillRoundRect(ctx, -13, -30, 26, 18, 4, PROPS.labelBlue);
    for (const dx of [-4, 0, 4]) fillEllipse(ctx, dx, -21, 2, 5, PROPS.wheat, dx * 0.08);
  });
}

/** A block of butter in its paper. */
export function drawButter(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -22, -16, 44, 16, 3, PROPS.butter);
    fillRoundRect(ctx, -22, -16, 30, 16, 3, PROPS.paper);
    ctx.fillStyle = PROPS.labelBlue;
    ctx.fillRect(-18, -10, 22, 4);
  });
}

/** A glass jar of sugar. */
export function drawSugar(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -14, -36, 28, 36, 7, PROPS.glass);
    fillRoundRect(ctx, -11, -24, 22, 21, 5, PROPS.sugar);
    fillRoundRect(ctx, -16, -42, 32, 8, 3, PROPS.lid);
    fillRoundRect(ctx, -10, -32, 4, 8, 2, hexAlpha('#ffffff', 0.7));
  });
}

/** Two eggs. */
export function drawEggs(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, -8, -11, 9, 11, PROPS.eggShade);
    fillEllipse(ctx, 8, -11, 9, 11, PROPS.egg);
  });
}

/** One hazelnut: round, a pointed tip, a pale base. */
export function drawHazelnut(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => nutIcon(ctx, 0, -7, 7));
}

function nutIcon(ctx, cx, cy, r) {
  fillShape(ctx, [[cx - r * 0.35, cy - r * 0.8], [cx, cy - r * 1.35], [cx + r * 0.35, cy - r * 0.8]], PROPS.nutShade);
  fillCircle(ctx, cx, cy, r, PROPS.nut);
  fillEllipse(ctx, cx, cy + r * 0.55, r * 0.75, r * 0.4, PROPS.nutBase);
  fillCircle(ctx, cx - r * 0.35, cy - r * 0.3, r * 0.22, hexAlpha('#ffffff', 0.35));
}

/**
 * The hazelnut bag (the same brand in both kitchens). opts.empty = a flat, folded empty bag (hers, at first).
 */
export function drawHazelnutBag(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    if (opts.empty) {
      fillShape(ctx, [[-22, 0], [22, 0], [20, -12], [8, -16], [-6, -12], [-20, -14]], PROPS.nutBagShade, true);
      fillRoundRect(ctx, -14, -11, 22, 6, 2, PROPS.nutBand);
      return;
    }
    fillShape(ctx, [[-20, 0], [20, 0], [19, -44], [-19, -44]], PROPS.nutBag);
    fillShape(ctx, [[-19, -44], [19, -44], [15, -52], [-15, -52]], PROPS.nutBagShade);
    ctx.fillStyle = PROPS.nutBand;
    ctx.fillRect(-19, -36, 38, 8);
    fillEllipse(ctx, 6, -20, 7, 3.2, PROPS.leaf, -0.5);
    nutIcon(ctx, -4, -15, 7);
    nutIcon(ctx, 5, -12, 6);
  });
}

/** The mixing bowl with dough; opts.duckie = Duckie has fallen in (door 1, Mikkel unattended). */
export function drawBowl(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, 0, -32, 40, 9, PROPS.bowlShade);
    fillEllipse(ctx, 0, -33, 34, 6, PROPS.dough);
    if (opts.duckie) {
      ctx.save();
      roundRect(ctx, -40, -80, 80, 49, 0);
      ctx.clip();
      drawDuckie(ctx, 2, -18, 0.9, { tilt: 0.35 });
      ctx.restore();
      fillEllipse(ctx, -6, -32, 9, 3.5, PROPS.doughShade);
      fillEllipse(ctx, 12, -42, 5, 3, PROPS.dough);
      fillCircle(ctx, -8, -44, 2.5, PROPS.dough);
    }
    fillShape(ctx, [[-40, -32], [40, -32], [30, -4], [18, 0], [-18, 0], [-30, -4]], PROPS.bowl, true);
    ctx.fillStyle = PROPS.bowlBand;
    ctx.fillRect(-36, -22, 72, 5);
  });
}

/** A dough ball (opts.r, default 7). */
export function drawDoughBall(ctx, x, y, opts = {}) {
  const r = opts.r || 7;
  placed(ctx, x, y, opts, () => {
    fillCircle(ctx, 0, -r, r, PROPS.doughShade);
    fillCircle(ctx, -r * 0.15, -r * 1.1, r * 0.82, PROPS.dough);
  });
}

/** A baking tray of cookies: opts.kind 'pebernodder' (his, small and brown) or 'baci' (hers, chocolate-filled). */
export function drawTray(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -60, -8, 120, 8, 3, PROPS.trayShade);
    fillRoundRect(ctx, -56, -10, 112, 4, 2, PROPS.tray);
    for (let i = 0; i < 5; i++) {
      const cx = -44 + i * 22;
      if (opts.kind === 'baci') {
        fillEllipse(ctx, cx, -12, 9, 4, PROPS.baciShade);
        fillEllipse(ctx, cx, -15, 9, 2, PROPS.choc);
        fillEllipse(ctx, cx, -18, 9, 4.5, PROPS.baci);
      } else {
        fillEllipse(ctx, cx, -14, 7, 5.5, PROPS.pebernodShade);
        fillEllipse(ctx, cx - 1, -15, 5.5, 4.2, PROPS.pebernod);
      }
    }
  });
}

/** A soft smoke puff of radius r. */
export function drawSmokePuff(ctx, x, y, r, alpha = 0.85) {
  fillCircle(ctx, x - r * 0.5, y + r * 0.15, r * 0.7, hexAlpha(PROPS.smoke, alpha));
  fillCircle(ctx, x + r * 0.5, y + r * 0.2, r * 0.65, hexAlpha(PROPS.smoke, alpha));
  fillCircle(ctx, x, y - r * 0.2, r * 0.8, hexAlpha(PROPS.smokeLight, alpha));
}

/**
 * The expensive oven he can't use (rich): steel, gold trim, far too many dials and a display.
 * opts.smoke = smoking (door 1, unattended), opts.t = seconds (smoke drift).
 */
export function drawFancyOven(ctx, x, y, opts = {}) {
  const t = opts.t || 0;
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -72, -150, 144, 150, 10, PROPS.steelShade);
    fillRoundRect(ctx, -68, -146, 136, 140, 8, PROPS.steel);
    fillRoundRect(ctx, -64, -142, 128, 30, 6, PROPS.steelDark);
    for (let i = 0; i < 6; i++) {
      fillCircle(ctx, -52 + i * 13, -127, 4.5, PROPS.steel);
      fillCircle(ctx, -52 + i * 13, -127, 1.5, PROPS.steelDark);
    }
    fillRoundRect(ctx, 26, -134, 32, 14, 3, PROPS.ovenGlass);
    fillTextCentered(ctx, '250', 42, -127, 10, PROPS.display, 800);
    fillRoundRect(ctx, -60, -98, 120, 8, 4, PROPS.gold);
    fillRoundRect(ctx, -58, -84, 116, 70, 8, PROPS.ovenGlass);
    if (opts.smoke) {
      fillRoundRect(ctx, -54, -80, 108, 62, 6, hexAlpha(PROPS.smoke, 0.75));
      glow(ctx, 0, -48, 50, PROPS.ovenGlow, 0.45);
    } else {
      glow(ctx, 0, -40, 44, PROPS.ovenGlow, 0.3);
    }
    ctx.fillStyle = PROPS.gold;
    ctx.fillRect(-68, -10, 136, 4);
  });
  if (opts.smoke) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      drawSmokePuff(ctx, x - 20 + i * 18 + Math.sin(t * 2 + i) * 6, y - 150 - k * 70, 12 + k * 10, 0.85 * (1 - k));
    }
  }
}

/** Her dad's cupboard, open: shelves with jars, and the same hazelnut bag at the very back. */
export function drawCupboard(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -70, -150, 140, 150, 6, ROOM_IT.cabinetShade);
    fillRoundRect(ctx, -62, -142, 124, 134, 4, PROPS.woodDark);
    ctx.fillStyle = PROPS.wood;
    ctx.fillRect(-62, -78, 124, 6);
    if (opts.nuts !== false) drawHazelnutBag(ctx, 36, -78, { scale: 0.7 });
    fillRoundRect(ctx, -54, -116, 22, 38, 5, PROPS.labelRed);
    fillRoundRect(ctx, -28, -110, 20, 32, 5, PROPS.wheat);
    fillRoundRect(ctx, -2, -112, 20, 34, 5, PROPS.glass);
    fillRoundRect(ctx, -54, -40, 40, 32, 5, PROPS.paper);
    fillRoundRect(ctx, -8, -44, 20, 36, 5, PROPS.labelBlue);
    if (opts.open !== false) {
      fillShape(ctx, [[-70, -150], [-104, -140], [-104, -10], [-70, 0]], ROOM_IT.cabinet);
      fillCircle(ctx, -96, -78, 4, ROOM_IT.knob);
    }
  });
}

/**
 * Her phone with his message (Godmorgen at each door's start). Text is passed in by the scene.
 * opts.text, opts.ringing.
 */
export function drawPhone(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -30, -112, 60, 112, 10, PROPS.phone);
    fillRoundRect(ctx, -26, -104, 52, 96, 6, PROPS.phoneScreen);
    if (opts.text) {
      fillRoundRect(ctx, -23, -72, 46, 30, 8, PROPS.msgBlue);
      const words = opts.text.split(' ');
      const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words;
      ctx.font = font(9, 700);
      const fit = Math.min(9, 9 * 38 / Math.max(...lines.map(l => ctx.measureText(l).width)));
      lines.forEach((l, i) => fillTextCentered(ctx, l, 0, -57 - (lines.length - 1) * 5 + i * 10, fit, PROPS.msgText));
    }
    fillRoundRect(ctx, -8, -109, 16, 3, 1.5, PROPS.steelDark);
  });
  if (opts.ringing) {
    for (const r of [44, 56]) {
      for (const s of [-1, 1]) {
        strokeCurve(ctx, [[x + s * r, y - 76], [x + s * (r + 6), y - 56], [x + s * r, y - 36]],
          hexAlpha(PROPS.phoneScreen, 0.8), 3);
      }
    }
  }
}

/**
 * His Godmorgen text as a large phone notification (top-left at x, y; 260 x 64), so it can be read at a door's start;
 * `alpha` fades it. The small phone in the room keeps the same text.
 */
export function drawPhoneNote(ctx, x, y, text, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  fillRoundRect(ctx, x + 2, y + 4, 260, 64, 14, hexAlpha(SHARED.ink, 0.25));
  fillRoundRect(ctx, x, y, 260, 64, 14, hexAlpha(SHARED.bubble, 0.98));
  fillRoundRect(ctx, x + 10, y + 12, 40, 40, 10, PROPS.msgBlue);
  fillRoundRect(ctx, x + 20, y + 21, 20, 14, 4, PROPS.msgText);
  ctx.fillStyle = PROPS.msgText;
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 34);
  ctx.lineTo(x + 22, y + 41);
  ctx.lineTo(x + 30, y + 34);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(13, 800);
  ctx.fillStyle = PROPS.msgBlue;
  ctx.fillText('Mikkel', x + 62, y + 25);
  ctx.font = font(20, 800);
  ctx.fillStyle = SHARED.bubbleText;
  let size = 20;
  while (size > 12 && ctx.measureText(text).width > 186) ctx.font = font(--size, 800);
  ctx.fillText(text, x + 62, y + 50);
  ctx.restore();
}

/**
 * A parcel with string and stamps. opts.open: lid off; opts.contents: 'crumbs' (pebernødder, door 3) or
 * 'peach' (the Peach cutting, door 3).
 */
export function drawParcel(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    if (opts.open) {
      fillRoundRect(ctx, -34, -34, 68, 34, 3, PROPS.parcelShade);
      if (opts.contents === 'crumbs') {
        for (let i = 0; i < 9; i++) {
          const cx = -24 + (i * 13) % 48;
          fillEllipse(ctx, cx, -36 + (i % 3) * 3, 5 - (i % 2) * 2, 3.5, i % 2 ? PROPS.pebernodShade : PROPS.pebernod);
        }
        fillEllipse(ctx, 10, -40, 6, 5, PROPS.pebernod);
      } else if (opts.contents === 'peach') {
        drawPeachCutting(ctx, 0, -28);
      }
      fillShape(ctx, [[-34, -34], [-48, -46], [-40, -20]], PROPS.parcel);
      fillShape(ctx, [[34, -34], [48, -46], [40, -20]], PROPS.parcel);
      fillRoundRect(ctx, -34, -30, 68, 30, 3, PROPS.parcel);
      return;
    }
    fillRoundRect(ctx, -34, -44, 68, 44, 3, PROPS.parcel);
    ctx.fillStyle = PROPS.parcelShade;
    ctx.fillRect(-34, -44, 68, 6);
    ctx.fillStyle = PROPS.string;
    ctx.fillRect(-2, -44, 4, 44);
    ctx.fillRect(-34, -24, 68, 4);
    fillEllipse(ctx, -6, -48, 6, 4, PROPS.string, -0.4);
    fillEllipse(ctx, 6, -48, 6, 4, PROPS.string, 0.4);
    fillRoundRect(ctx, 12, -38, 14, 12, 2, PROPS.stamp);
    fillRoundRect(ctx, 14, -36, 10, 8, 1, PROPS.card);
  });
}

/** Peach's cutting: a tiny sprig in a tiny pot. */
export function drawPeachCutting(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-7, -12], [7, -12], [5, 0], [-5, 0]], ROOM_IT.pot);
    fillRoundRect(ctx, -8, -14, 16, 4, 1.5, PROPS.parcelShade);
    strokeCurve(ctx, [[0, -13], [1, -20], [0, -26]], PROPS.stem, 2);
    fillEllipse(ctx, -4, -22, 4.5, 2.6, ROOM_IT.leaf, -0.6);
    fillEllipse(ctx, 4, -25, 4.5, 2.6, ROOM_IT.leafShade, 0.6);
  });
}

/**
 * The picture card: what the other half's camera shows, as a small framed photo. `inner(ctx, w, h)` draws
 * the picture with its origin at the photo's top-left.
 */
export function drawPictureCard(ctx, x, y, w, h, inner) {
  ctx.save();
  ctx.translate(x - w / 2, y - h);
  fillRoundRect(ctx, -2, 2, w + 4, h + 4, 8, hexAlpha('#000000', 0.25));
  fillRoundRect(ctx, -2, -2, w + 4, h + 4, 8, PROPS.card);
  ctx.save();
  roundRect(ctx, 6, 6, w - 12, h - 24, 4);
  ctx.clip();
  ctx.translate(6, 6);
  inner(ctx, w - 12, h - 24);
  ctx.restore();
  fillCircle(ctx, w - 14, h - 9, 4, '#e5484d');
  ctx.restore();
}

// ---------- door 2: haunted delivery ----------

/**
 * The huge, fragile crystal angel, centred at (x, y). opts.angle tilts it (two-end carry), opts.head = false for
 * the ending ("The angel has no head").
 */
export function drawAngel(ctx, x, y, opts = {}) {
  const { angle = 0, head = true, scale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  for (const s of [-1, 1]) {
    fillShape(ctx, [[s * 8, -22], [s * 56, -52], [s * 70, -24], [s * 52, 6], [s * 14, 4]], PROPS.crystalShade, true);
    fillShape(ctx, [[s * 10, -18], [s * 50, -42], [s * 58, -22], [s * 44, 0], [s * 14, 0]], PROPS.crystal, true);
  }
  fillShape(ctx, [[0, -34], [26, 46], [-26, 46]], PROPS.crystalShade);
  fillShape(ctx, [[0, -30], [20, 42], [-20, 42]], PROPS.crystal);
  fillShape(ctx, [[-4, -10], [2, -10], [-8, 34], [-12, 34]], hexAlpha(PROPS.crystalShine, 0.8));
  if (head) {
    fillCircle(ctx, 0, -44, 13, PROPS.crystal);
    fillCircle(ctx, -4, -48, 3.5, hexAlpha(PROPS.crystalShine, 0.9));
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PROPS.halo;
    ctx.beginPath();
    ctx.ellipse(0, -64, 13, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    fillShape(ctx, [[-7, -34], [-3, -40], [1, -35], [5, -41], [8, -34]], PROPS.crystalShade);
  }
  ctx.restore();
}

/** The angel's price tag, counting down with every bump. */
export function drawPriceTag(ctx, x, y, value) {
  ctx.save();
  ctx.translate(x, y);
  fillShape(ctx, [[-36, -14], [28, -14], [40, 0], [28, 14], [-36, 14]], PROPS.tag);
  fillCircle(ctx, 28, 0, 3, PROPS.tagText);
  fillCircle(ctx, -24, 0, 7, PROPS.coin);
  fillTextCentered(ctx, String(value), 4, 1, 13, PROPS.tagText, 800);
  ctx.restore();
}

/** The delivery van, back doors open toward the house (facing 1 = doors on the left). */
export function drawVan(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -120, -118, 200, 100, 12, PROPS.van);
    fillShape(ctx, [[80, -96], [116, -70], [124, -18], [80, -18]], PROPS.vanShade);
    fillShape(ctx, [[86, -90], [110, -70], [112, -54], [86, -54]], PROPS.vanWindow);
    ctx.fillStyle = PROPS.vanStripe;
    ctx.fillRect(-120, -70, 244, 10);
    fillRoundRect(ctx, -134, -116, 16, 96, 4, PROPS.vanShade);
    fillRoundRect(ctx, -120, -112, 34, 90, 4, PROPS.vanWindow);
    fillTextCentered(ctx, 'D.E.L.I.V.E.R.', -12, -92, 15, PROPS.vanStripe, 900);
    fillCircle(ctx, 118, -34, 5, PROPS.lamp);
    for (const wx of [-74, 66]) {
      fillCircle(ctx, wx, -18, 18, PROPS.tyre);
      fillCircle(ctx, wx, -18, 8, PROPS.hubcap);
    }
  });
}

/**
 * The ghost: a soft, round sheet ghost with a wavy hem, floating (opts.t bobs it). opts.near = eyes wide.
 * (x, y) = the hem's centre.
 */
export function drawGhost(ctx, x, y, opts = {}) {
  const t = opts.t || 0;
  const by = Math.sin(t * 2.4) * 5;
  placed(ctx, x, y + by, opts, () => {
    if (!opts.silhouette) glow(ctx, 0, -50, 80, PROPS.ghost, 0.25);
    const c = opts.silhouette || PROPS.ghost;
    const hem = [];
    for (let i = 0; i <= 6; i++) hem.push([34 - i * (68 / 6), (i % 2 ? -8 : 0) + Math.sin(t * 5 + i) * 2]);
    fillShape(ctx, [[-34, -50], [-30, -86], [0, -104], [30, -86], [34, -50], ...hem], c, true);
    fillEllipse(ctx, -26, -46, 9, 6, opts.silhouette || PROPS.ghostShade, -0.6);
    if (opts.silhouette) return;
    const er = opts.near ? 7.5 : 6;
    fillEllipse(ctx, -2, -72, er * 0.8, er, PROPS.ghostEye);
    fillEllipse(ctx, 18, -72, er * 0.8, er, PROPS.ghostEye);
    fillEllipse(ctx, 8, -55, opts.near ? 6 : 4, opts.near ? 7 : 3, PROPS.ghostEye);
  });
}

/** The bonus loot she pockets (filur): a small sack with a gem. */
export function drawLoot(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-16, 0], [16, 0], [18, -16], [8, -26], [-8, -26], [-18, -16]], PROPS.sack, true);
    fillRoundRect(ctx, -8, -30, 16, 6, 3, PROPS.sackShade);
    fillShape(ctx, [[0, -16], [7, -10], [0, -3], [-7, -10]], PROPS.gem);
    fillCircle(ctx, -11, -6, 3.5, PROPS.coin);
  });
}

/** The pizza he forgot. */
export function drawPizzaBox(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -36, -12, 72, 12, 3, PROPS.pizzaShade);
    fillRoundRect(ctx, -36, -14, 72, 6, 3, PROPS.pizza);
    fillCircle(ctx, 0, -8, 4, PROPS.pizzaLogo);
  });
}

/** His game-night desk: monitor, keyboard, headset. opts.duckie = Duckie fallen on the keyboard. */
export function drawGameDesk(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    ctx.fillStyle = PROPS.woodShade;
    ctx.fillRect(-90, -4, 180, 8);
    fillRoundRect(ctx, -90, -10, 180, 8, 3, PROPS.wood);
    fillRoundRect(ctx, -8, -30, 16, 22, 3, PROPS.monitor);
    fillRoundRect(ctx, -56, -96, 112, 68, 6, PROPS.monitor);
    fillRoundRect(ctx, -50, -90, 100, 56, 4, PROPS.screenGame);
    fillCircle(ctx, 20, -70, 7, PROPS.ghost);
    fillRoundRect(ctx, -44, -16, 76, 7, 2, PROPS.keyboard);
    for (let i = 0; i < 8; i++) fillRoundRect(ctx, -41 + i * 9, -15, 7, 3, 1, PROPS.key);
    ctx.lineWidth = 4;
    ctx.strokeStyle = PROPS.headset;
    ctx.beginPath();
    ctx.arc(66, -22, 12, Math.PI, 0);
    ctx.stroke();
    fillRoundRect(ctx, 52, -24, 8, 14, 3, PROPS.headset);
    fillRoundRect(ctx, 72, -24, 8, 14, 3, PROPS.headset);
    if (opts.duckie) drawDuckie(ctx, -6, -12, 0.75, { tilt: 1.35 });
  });
}

/** A front door. opts.style 'dk' (his flat) or 'it' (her dad's house, with a wreath); opts.ringing. */
export function drawFrontDoor(ctx, x, y, opts = {}) {
  const it = opts.style === 'it';
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -52, -196, 104, 196, 6, it ? PROPS.doorITShade : PROPS.doorDKShade);
    fillRoundRect(ctx, -46, -190, 92, 190, 4, it ? PROPS.doorIT : PROPS.doorDK);
    fillRoundRect(ctx, -34, -176, 68, 70, 4, it ? PROPS.doorITShade : PROPS.doorDKShade);
    fillRoundRect(ctx, -34, -94, 68, 80, 4, it ? PROPS.doorITShade : PROPS.doorDKShade);
    fillCircle(ctx, 32, -98, 5, PROPS.gold);
    if (it) {
      ctx.lineWidth = 11;
      ctx.strokeStyle = PROPS.wreath;
      ctx.beginPath();
      ctx.arc(0, -142, 22, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        fillCircle(ctx, Math.cos(a) * 22, -142 + Math.sin(a) * 22, 3.2, PROPS.berry);
      }
      fillShape(ctx, [[-8, -118], [0, -124], [8, -118], [4, -110], [0, -116], [-4, -110]], PROPS.berry);
    } else {
      fillRoundRect(ctx, -10, -150, 20, 8, 2, PROPS.gold);
    }
  });
  fillRoundRect(ctx, x + 60, y - 112, 12, 18, 3, PROPS.bell);
  fillCircle(ctx, x + 66, y - 103, 3, PROPS.steelDark);
  if (opts.ringing) {
    for (const r of [14, 24]) {
      strokeCurve(ctx, [[x + 66 + r, y - 118], [x + 72 + r, y - 103], [x + 66 + r, y - 88]],
        hexAlpha(PROPS.lamp, 0.9), 3);
    }
  }
}

// ---------- door 3: lights and hearts ----------

/**
 * Two folded paper strips for weaving a heart. opts.dark = in the dark both draw the same grey (the point of
 * the step: he can't tell red from white).
 */
export function drawHeartStrips(ctx, x, y, opts = {}) {
  const a = opts.dark ? PROPS.stripDark : SHARED.heartRed;
  const b = opts.dark ? PROPS.stripDark : SHARED.heartWhite;
  const cut = hexAlpha('#000000', opts.dark ? 0.3 : 0.16);
  placed(ctx, x, y, opts, () => {
    // Two folded strips lying on the table, each cut from its open end toward the fold.
    for (const [dx, dy, c] of [[-6, -2, b], [6, -16, a]]) {
      fillRoundRect(ctx, dx - 32, dy - 12, 64, 12, 6, c);
      ctx.fillStyle = c;
      ctx.fillRect(dx - 32, dy - 12, 20, 12);
      ctx.fillStyle = cut;
      ctx.fillRect(dx - 32, dy - 6.8, 46, 1.6);
    }
  });
}

/** A half-woven heart (progress 0..1 fills the weave from the top). */
export function drawWeaving(ctx, x, y, progress = 0.5, opts = {}) {
  placed(ctx, x, y, opts, () => {
    const s = 34;
    ctx.save();
    ctx.translate(0, -s);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = SHARED.heartWhite;
    ctx.beginPath();
    ctx.arc(-s / 2, 0, s / 2, Math.PI / 2, Math.PI * 1.5);
    ctx.lineTo(0, -s / 2);
    ctx.lineTo(0, s / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = SHARED.heartRed;
    ctx.beginPath();
    ctx.arc(0, -s / 2, s / 2, Math.PI, Math.PI * 2);
    ctx.lineTo(s / 2, 0);
    ctx.lineTo(-s / 2, 0);
    ctx.closePath();
    ctx.fill();
    const n = Math.round(progress * 4);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? SHARED.heartRed : SHARED.heartWhite;
        ctx.fillRect(-s / 2 + j * s / 4, -s / 2 + i * s / 8, s / 4, s / 8);
      }
    }
    ctx.restore();
  });
}

/** Scissors. */
export function drawScissors(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-2, -6], [30, -12], [30, -9], [0, -2]], PROPS.scissors);
    fillShape(ctx, [[-2, -2], [30, -4], [29, -1], [0, 2]], PROPS.scissors);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PROPS.scissorsGrip;
    for (const [cx, cy] of [[-10, -8], [-10, 1]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

/**
 * The one Advent candle (a Danish kalenderlys: white, with the days marked in red), in a holder with greenery.
 * opts.lit, opts.t (flicker), opts.burned 0..1 (how far down it has burned).
 */
export function drawCandle(ctx, x, y, opts = {}) {
  const { lit = true, t = 0, burned = 0.05 } = opts;
  const h = 96 * (1 - burned * 0.8);
  placed(ctx, x, y, opts, () => {
    if (lit && !opts.silhouette) glow(ctx, 0, -h - 22, 120, PROPS.flameGlow, 0.35);
    fillEllipse(ctx, -14, -8, 14, 6, PROPS.wreathShade, -0.3);
    fillEllipse(ctx, 14, -8, 14, 6, PROPS.wreath, 0.3);
    fillCircle(ctx, -6, -12, 3, PROPS.berry);
    fillRoundRect(ctx, -20, -12, 40, 12, 4, PROPS.gold);
    fillRoundRect(ctx, -11, -h - 10, 22, h, 4, PROPS.candle);
    ctx.fillStyle = PROPS.candleShade;
    ctx.fillRect(5, -h - 8, 4, h - 2);
    ctx.fillStyle = PROPS.candleMark;
    for (let my = -h; my < -14; my += 9) ctx.fillRect(-7, my, 9, 2);
    ctx.fillStyle = PROPS.candleMark;
    ctx.fillRect(-1, -h - 16, 2, 6);
    if (lit) {
      const f = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.05;
      fillEllipse(ctx, 0, -h - 26, 6 * f, 12 * f, PROPS.flame);
      fillEllipse(ctx, 0, -h - 22, 3, 6, PROPS.flameCore);
    }
  });
}

/**
 * Her presepe on the windowsill: a little stable with a star, Mary, Joseph, the manger, and the sheep (opts.sheep
 * = false when the dog has stolen it).
 */
export function drawPresepe(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, 0, -4, 92, 9, PROPS.moss);
    fillRoundRect(ctx, -56, -80, 112, 76, 3, PROPS.stableBack);
    fillRoundRect(ctx, -60, -82, 8, 78, 2, PROPS.stable);
    fillRoundRect(ctx, 52, -82, 8, 78, 2, PROPS.stable);
    fillShape(ctx, [[-72, -78], [0, -112], [72, -78], [72, -70], [0, -102], [-72, -70]], PROPS.stableRoof);
    ctx.fillStyle = hexAlpha(PROPS.stableRoof, 0.55);
    ctx.fillRect(-52, -80, 104, 4);
    fillStar(ctx, 0, -122, 10, 4.5, 5, PROPS.starGold);
    // Mary (blue robe), Joseph (brown robe), the manger with straw between them.
    fillShape(ctx, [[-36, -4], [-20, -4], [-24, -36], [-32, -36]], PROPS.robeBlue);
    fillCircle(ctx, -28, -42, 7, SHARED.duck);
    fillShape(ctx, [[-28, -50], [-21, -43], [-22, -32], [-34, -32], [-35, -43]], PROPS.robeBlue, true);
    fillCircle(ctx, -28, -41, 5, SKIN.stefy);
    fillShape(ctx, [[22, -4], [38, -4], [34, -42], [26, -42]], PROPS.robeBrown);
    fillCircle(ctx, 30, -47, 6, SKIN.stefy);
    fillRoundRect(ctx, 24, -54, 12, 5, 2, PROPS.robeBrown);
    fillShape(ctx, [[-12, -4], [12, -4], [14, -18], [-14, -18]], PROPS.stable);
    fillEllipse(ctx, 0, -19, 13, 4, PROPS.straw);
    fillCircle(ctx, 0, -22, 4, SKIN.stefy);
    if (opts.sheep !== false) drawSheep(ctx, 60, -4, { scale: 0.55 });
  });
}

/** A presepe sheep: a fluffy white cloud on four legs with a dark face, facing right. */
export function drawSheep(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    const s = opts.silhouette;
    ctx.fillStyle = s || PROPS.sheepFace;
    for (const lx of [-12, -4, 6, 14]) ctx.fillRect(lx - 2, -14, 4, 14);
    for (const [cx, cy, r] of [[-12, -22, 9], [-2, -26, 10], [8, -22, 9], [-4, -16, 9], [6, -17, 8]]) {
      fillCircle(ctx, cx, cy, r, s || PROPS.sheep);
    }
    fillEllipse(ctx, 18, -26, 6, 7.5, s || PROPS.sheepFace);
    fillCircle(ctx, 14, -32, 5, s || PROPS.sheepShade);
    if (!s) fillCircle(ctx, 20, -27, 1.4, PROPS.sheep);
  });
}

/** The dog's bed (a round cushion); opts.sheep = the stolen sheep half hidden in it. */
export function drawDogBed(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, 0, -14, 62, 16, PROPS.cushionShade);
    fillEllipse(ctx, 0, -12, 50, 10, PROPS.cushion);
    if (opts.sheep) drawSheep(ctx, 20, -10, { scale: 0.6, rotation: 0.3 });
    fillShape(ctx, [[-62, -14], [62, -14], [56, 0], [-56, 0]], PROPS.cushionShade, true);
  });
}

/**
 * Fairy lights hanging from (x0, y0) to (x1, y1) with a soft sag. opts.on (lights duet), opts.count, opts.t.
 */
export function drawFairyLights(ctx, x0, y0, x1, y1, opts = {}) {
  const { on = true, count = 9, sag = 26, t = 0 } = opts;
  const at = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag];
  ctx.lineWidth = 2;
  ctx.strokeStyle = PROPS.wire;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const [px, py] = at(i / 20);
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const [px, py] = at(i / count);
    const c = PROPS.bulbs[i % PROPS.bulbs.length];
    if (on) glow(ctx, px, py + 6, 16, c, 0.45 + Math.sin(t * 3 + i) * 0.1);
    fillEllipse(ctx, px, py + 6, 3.5, 5, on ? c : PROPS.bulbOff);
  }
}

/** A Danish paper Advent star lamp for the window; opts.on. */
export function drawAdventStar(ctx, x, y, opts = {}) {
  const on = opts.on !== false;
  ctx.fillStyle = PROPS.wire;
  ctx.fillRect(x - 1, y - 60, 2, 34);
  if (on) glow(ctx, x, y, 70, PROPS.flameGlow, 0.4);
  fillStar(ctx, x, y, 28, 12, 7, on ? PROPS.starPaper : PROPS.stripDark);
  fillCircle(ctx, x, y, 7, on ? PROPS.lamp : PROPS.bulbOff);
}

// ---------- door 4: the summit (props in the strips; the world is in worlds.js) ----------

/** The most expensive radiator (rich): chrome and gold; opts.on = false shows frost and a snowflake. */
export function drawRadiator(ctx, x, y, opts = {}) {
  const on = !!opts.on;
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -60, -84, 120, 74, 8, PROPS.radiatorShade);
    for (let i = 0; i < 7; i++) fillRoundRect(ctx, -54 + i * 16, -80, 12, 66, 5, PROPS.radiator);
    ctx.fillStyle = PROPS.gold;
    ctx.fillRect(-60, -88, 120, 5);
    fillRoundRect(ctx, -52, -10, 10, 10, 2, PROPS.goldShade);
    fillRoundRect(ctx, 42, -10, 10, 10, 2, PROPS.goldShade);
    fillRoundRect(ctx, 22, -112, 34, 20, 4, PROPS.ovenGlass);
    if (on) {
      fillTextCentered(ctx, '22', 39, -102, 11, PROPS.display, 800);
      glow(ctx, 0, -48, 70, PROPS.flameGlow, 0.25);
    } else {
      fillStar(ctx, 39, -102, 7, 2.4, 6, PROPS.frost);
      for (let i = 0; i < 5; i++) fillShape(ctx, [[-50 + i * 24, -84], [-44 + i * 24, -84], [-47 + i * 24, -72 + (i % 2) * 5]], PROPS.frost);
    }
  });
}

/** The TV her brother wants (opts.on), on a low cabinet, with the remote. */
export function drawTV(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -80, -36, 160, 36, 5, PROPS.wood);
    fillRoundRect(ctx, -74, -28, 70, 22, 3, PROPS.woodShade);
    fillRoundRect(ctx, 4, -28, 70, 22, 3, PROPS.woodShade);
    fillRoundRect(ctx, -8, -52, 16, 16, 3, PROPS.tv);
    fillRoundRect(ctx, -78, -146, 156, 96, 6, PROPS.tv);
    fillRoundRect(ctx, -72, -140, 144, 84, 3, opts.on ? PROPS.tvScreen : PROPS.tvOff);
    if (opts.on) fillCircle(ctx, -30, -108, 14, PROPS.lamp);
    fillRoundRect(ctx, 52, -44, 22, 7, 3, PROPS.remote);
  });
}

/** A crate of supplies (Pumpkin keeps eating them). */
export function drawSupplies(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -28, -30, 56, 30, 3, PROPS.crate);
    ctx.fillStyle = PROPS.crateShade;
    ctx.fillRect(-28, -18, 56, 4);
    ctx.fillRect(-4, -30, 8, 30);
    drawSandwich(ctx, -12, -30, {});
    fillRoundRect(ctx, 8, -42, 12, 14, 3, PROPS.labelRed);
  });
}

/** A sandwich (supplies). */
export function drawSandwich(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-12, 0], [12, 0], [0, -14]], PROPS.bread);
    fillShape(ctx, [[-10, -3], [10, -3], [9, -1], [-9, -1]], PROPS.filling);
  });
}

/** A firework burst at (x, y), opts.t 0..1 through its life, opts.color. */
export function drawFirework(ctx, x, y, opts = {}) {
  const k = Math.min(1, Math.max(0, opts.t ?? 0.5));
  const c = opts.color || PROPS.fireworks[0];
  const r = 14 + k * 46;
  const a = 1 - k * 0.8;
  glow(ctx, x, y, r * 1.3, c, 0.3 * a);
  for (let i = 0; i < 12; i++) {
    const ang = i * Math.PI / 6;
    fillCircle(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r + k * 8, 3.2 - k, hexAlpha(c, a));
    fillCircle(ctx, x + Math.cos(ang) * r * 0.62, y + Math.sin(ang) * r * 0.62 + k * 5, 2.2, hexAlpha(c, a * 0.8));
  }
}

/** A five-pointed gold star (the summit tree's star); opts.glow. */
export function drawGoldStar(ctx, x, y, r = 20, opts = {}) {
  if (opts.glow !== false) glow(ctx, x, y, r * 3, PROPS.starGold, 0.35);
  fillStar(ctx, x, y, r, r * 0.45, 5, PROPS.starGold);
  fillStar(ctx, x - r * 0.1, y - r * 0.08, r * 0.45, r * 0.2, 5, PROPS.lamp);
}

// ---------- door 5: the moving flat ----------

/**
 * The poster of his kitchen wall, taped behind his head. opts.slide 0..1 = it slips down and its corner curls.
 * `inner(ctx, w, h)` draws the wall picture.
 */
export function drawPoster(ctx, x, y, w, h, opts = {}, inner = null) {
  const slide = opts.slide || 0;
  ctx.save();
  ctx.translate(x, y + slide * 40);
  ctx.rotate(slide * 0.12);
  fillRoundRect(ctx, -w / 2 - 4, -4, w + 8, h + 8, 3, PROPS.posterEdge);
  ctx.save();
  roundRect(ctx, -w / 2, 0, w, h, 2);
  ctx.clip();
  ctx.translate(-w / 2, 0);
  if (inner) inner(ctx, w, h);
  ctx.restore();
  if (slide > 0) fillShape(ctx, [[w / 2 + 4, h + 4], [w / 2 - 26 * slide, h + 4], [w / 2 + 4, h - 26 * slide]], PROPS.cardShade);
  for (const [tx, ty] of [[-w / 2, 0], [w / 2, 0], [-w / 2, h]]) fillRoundRect(ctx, tx - 12, ty - 5, 24, 10, 2, hexAlpha(PROPS.tape, 0.9));
  if (slide === 0) fillRoundRect(ctx, w / 2 - 12, h - 5, 24, 10, 2, hexAlpha(PROPS.tape, 0.9));
  ctx.restore();
}

/** A station sign going past the train window. */
export function drawStationSign(ctx, x, y, name) {
  fillRoundRect(ctx, x - 70, y - 18, 140, 36, 4, PROPS.signBlue);
  fillRoundRect(ctx, x - 66, y - 14, 132, 28, 3, hexAlpha(PROPS.signText, 0.12));
  fillTextCentered(ctx, name, x, y + 1, 17, PROPS.signText, 800);
  ctx.fillStyle = PROPS.steelDark;
  ctx.fillRect(x - 50, y + 18, 5, 40);
  ctx.fillRect(x + 45, y + 18, 5, 40);
}

/** Champagne in first class ("Rich man."): bottle and a glass. */
export function drawChampagne(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -26, -46, 18, 46, 6, PROPS.bottle);
    fillRoundRect(ctx, -21, -66, 8, 24, 3, PROPS.bottle);
    fillRoundRect(ctx, -22, -70, 10, 10, 3, PROPS.foil);
    fillRoundRect(ctx, -24, -32, 14, 14, 2, PROPS.card);
    ctx.fillStyle = hexAlpha(PROPS.bottleShade, 1);
    ctx.fillRect(-12, -42, 3, 38);
    fillShape(ctx, [[8, -44], [24, -44], [21, -26], [11, -26]], PROPS.glass);
    fillShape(ctx, [[10, -38], [22, -38], [20, -28], [12, -28]], PROPS.champagne);
    ctx.fillStyle = PROPS.glass;
    ctx.fillRect(15, -26, 2, 22);
    fillEllipse(ctx, 16, -3, 8, 3, PROPS.glass);
  });
}

/** His weekend bag; opts.duckie = Duckie peeking out of the top. */
export function drawBag(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    if (opts.duckie) drawDuckie(ctx, 4, -36, 0.85, { tilt: -0.15 });
    fillRoundRect(ctx, -50, -46, 100, 46, 14, PROPS.bag);
    ctx.fillStyle = PROPS.bagShade;
    ctx.fillRect(-50, -40, 100, 4);
    ctx.lineWidth = 5;
    ctx.strokeStyle = PROPS.bagShade;
    ctx.beginPath();
    ctx.arc(0, -46, 24, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    fillRoundRect(ctx, -10, -28, 20, 10, 3, PROPS.gold);
  });
}

/** A wrapped present; opts.color, opts.w, opts.h. */
export function drawPresent(ctx, x, y, opts = {}) {
  const { color = PROPS.giftRed, w = 50, h = 38 } = opts;
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -w / 2, -h, w, h, 3, color);
    fillRoundRect(ctx, -w / 2 - 3, -h - 2, w + 6, 10, 3, color);
    ctx.fillStyle = hexAlpha('#000000', 0.12);
    ctx.fillRect(-w / 2, -h + 8, w, 3);
    ctx.fillStyle = PROPS.ribbon;
    ctx.fillRect(-3, -h - 2, 6, h + 2);
    fillEllipse(ctx, -8, -h - 6, 8, 5, PROPS.ribbon, -0.4);
    fillEllipse(ctx, 8, -h - 6, 8, 5, PROPS.ribbon, 0.4);
  });
}

/** A present not wrapped yet: a plain cardboard box with its flaps up (door 5); opts.w, opts.h. */
export function drawGiftBox(ctx, x, y, opts = {}) {
  const { w = 50, h = 38 } = opts;
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -w / 2, -h, w, h, 3, PROPS.parcel);
    ctx.fillStyle = PROPS.parcelShade;
    ctx.fillRect(-w / 2, -h, w, 5);
    ctx.fillRect(-1.5, -h, 3, h * 0.45);
    fillShape(ctx, [[-w / 2, -h], [-w / 2 - 8, -h - 10], [-4, -h - 10], [0, -h]], PROPS.parcelShade);
    fillShape(ctx, [[w / 2, -h], [w / 2 + 8, -h - 10], [4, -h - 10], [0, -h]], PROPS.parcel);
  });
}

/** A roll of wrapping paper, partly unrolled, with tape (tonight's task in door 5). */
export function drawWrapping(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -70, -6, 120, 6, 1, PROPS.wrapRoll);
    for (let i = 0; i < 8; i++) fillCircle(ctx, -62 + i * 15, -3, 1.6, PROPS.wrapDots);
    fillRoundRect(ctx, 40, -20, 40, 20, 10, PROPS.wrapRoll);
    for (let i = 0; i < 3; i++) fillCircle(ctx, 50 + i * 10, -10, 1.6, PROPS.wrapDots);
    fillEllipse(ctx, 80, -10, 5, 10, PROPS.cardShade);
    fillRoundRect(ctx, -100, -16, 22, 16, 4, PROPS.steelDark);
    fillCircle(ctx, -92, -10, 6, PROPS.tape);
  });
}

// ---------- door 6: Christmas Eve ----------

/** Risalamande in a glass bowl, with a jug of cherry sauce beside it (opts.jug = false: the bowl alone). */
export function drawRisalamande(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-36, -30], [36, -30], [26, -4], [-26, -4]], PROPS.glass, true);
    fillEllipse(ctx, 0, -31, 36, 8, PROPS.pudding);
    fillEllipse(ctx, -8, -33, 14, 4, PROPS.puddingShade);
    fillRoundRect(ctx, -12, -6, 24, 6, 2, PROPS.glassShade);
    if (opts.jug === false) return;
    fillShape(ctx, [[46, 0], [64, 0], [62, -26], [48, -26]], PROPS.plate);
    fillShape(ctx, [[48, -26], [62, -26], [68, -30], [44, -30]], PROPS.plate);
    fillRoundRect(ctx, 48, -18, 14, 14, 3, PROPS.cherry);
  });
}

/** The whole almond. */
export function drawAlmond(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, 0, -6, 9, 6, PROPS.almondShade, 0.3);
    fillEllipse(ctx, -1, -7, 7, 4.5, PROPS.almond, 0.3);
  });
}

/** A serving plate with food (risalamande portion or dinner). */
export function drawPlate(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillEllipse(ctx, 0, -5, 30, 7, PROPS.plateShade);
    fillEllipse(ctx, 0, -6, 24, 5, PROPS.plate);
    if (opts.food === 'pudding') {
      fillEllipse(ctx, 0, -10, 14, 6, PROPS.pudding);
      fillEllipse(ctx, 3, -13, 7, 3, PROPS.cherry);
    } else if (opts.food) {
      fillEllipse(ctx, -6, -9, 10, 5, PROPS.bread);
      fillEllipse(ctx, 8, -9, 8, 4, PROPS.filling);
    }
  });
}

/** The sunflower, her flower, in December: in a pot with a ribbon (the almond present). */
export function drawSunflower(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    fillShape(ctx, [[-18, -26], [18, -26], [13, 0], [-13, 0]], ROOM_IT.pot);
    fillRoundRect(ctx, -21, -30, 42, 8, 3, '#b4532f');
    fillShape(ctx, [[-18, -16], [18, -16], [16, -10], [-16, -10]], PROPS.ribbon);
    fillRoundRect(ctx, -2, -96, 4, 68, 2, PROPS.stem);
    fillEllipse(ctx, -12, -56, 12, 5, ROOM_IT.leaf, -0.5);
    fillEllipse(ctx, 12, -70, 12, 5, ROOM_IT.leafShade, 0.5);
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      fillEllipse(ctx, Math.cos(a) * 17, -104 + Math.sin(a) * 17, 9, 4.5, i % 2 ? PROPS.petalShade : PROPS.petal, a);
    }
    fillCircle(ctx, 0, -104, 11, PROPS.seed);
    for (let i = 0; i < 5; i++) fillCircle(ctx, -4 + (i % 3) * 4, -108 + Math.floor(i / 3) * 6, 1.3, PROPS.woodDark);
  });
}

/** A decorated Christmas tree (her dad's), with a star (opts.star false: none yet); opts.lights (on). */
export function drawChristmasTree(ctx, x, y, opts = {}) {
  const h = opts.h || 220;
  placed(ctx, x, y, opts, () => {
    fillRoundRect(ctx, -10, -26, 20, 26, 3, PROPS.trunk);
    fillShape(ctx, [[-30, -26], [30, -26], [24, 0], [-24, 0]], PROPS.giftRed);
    for (let i = 0; i < 4; i++) {
      const w = (h * 0.42) * (1 - i * 0.2);
      const by = -26 - i * h * 0.2;
      fillShape(ctx, [[-w, by], [w, by], [0, by - h * 0.34]], i % 2 ? PROPS.treeShade : PROPS.treeGreen);
    }
    const top = -26 - 3 * h * 0.2 - h * 0.34;
    for (let i = 0; i < 9; i++) {
      const row = Math.floor(i / 3);
      const w = h * 0.3 * (1 - row * 0.25);
      fillCircle(ctx, -w + (i % 3) * w, -40 - row * h * 0.22, 5, PROPS.bauble[i % PROPS.bauble.length]);
    }
    if (opts.lights !== false) {
      for (let i = 0; i < 6; i++) fillCircle(ctx, -h * 0.22 + i * h * 0.09, -70 - (i % 2) * 40, 2.5, PROPS.lamp);
    }
    if (opts.star !== false) drawGoldStar(ctx, 0, top - 6, 14, { glow: opts.lights !== false });
  });
}

/** A street lamp (the snowy street, door 6). */
export function drawStreetLamp(ctx, x, y, opts = {}) {
  placed(ctx, x, y, opts, () => {
    if (!opts.silhouette) glow(ctx, 0, -220, 150, PROPS.lamp, 0.3);
    fillRoundRect(ctx, -4, -214, 8, 214, 3, PROPS.lampPost);
    fillRoundRect(ctx, -14, -10, 28, 10, 3, PROPS.lampPost);
    fillShape(ctx, [[-16, -214], [16, -214], [10, -236], [-10, -236]], PROPS.lampPost);
    fillRoundRect(ctx, -12, -214, 24, 10, 3, PROPS.lamp);
  });
}
