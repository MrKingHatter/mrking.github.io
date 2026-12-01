/**
 * sprites.js - Sprite Asset Pipeline
 * Palette-indexed sprite definitions rendered to offscreen canvases.
 */

export class SpriteSheet {
  constructor(width, height) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d');
    this.regions = new Map(); // name -> {x, y, w, h}
  }

  /** Name a rectangle on the sheet; the only place sheet coordinates are written. */
  add(name, x, y, w, h) {
    this.regions.set(name, { x, y, w, h });
    return this;
  }

  /** Region as {x, y, w, h} (tile maps), or undefined. */
  region(name) {
    return this.regions.get(name);
  }

  /** Region as Sprite source fields {srcX, srcY, srcW, srcH}, or undefined. */
  src(name) {
    const r = this.regions.get(name);
    return r && { srcX: r.x, srcY: r.y, srcW: r.w, srcH: r.h };
  }

  /** Raw pixel fill */
  fillPixel(x, y, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, 1, 1);
  }

  /** Fill rectangle */
  fillRect(x, y, w, h, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }
}

/**
 * PaletteSprite - renders pixel art from string arrays + palette
 */
export class PaletteSprite {
  /**
   * @param {string[]} rows - Array of strings, each char maps to palette
   * @param {string[]} palette - Array of CSS color strings (index 0 = transparent)
   * @param {object} charMap - Maps special chars to palette indices
   */
  constructor(rows, palette, charMap = {}) {
    this.palette = palette;
    this.charMap = charMap;
    this.width = Math.max(...rows.map(r => r.length));
    // Ragged rows are padded with transparent pixels so every sprite is a rectangle
    this.rows = rows.map(r => r.padEnd(this.width, '.'));
    this.height = rows.length;
  }

  /**
   * Render this sprite onto a SpriteSheet at given position
   * @param {SpriteSheet} sheet
   * @param {number} ox - x offset on sheet
   * @param {number} oy - y offset on sheet
   * @param {object} overrides - char -> palette index overrides for parameterized sprites
   */
  render(sheet, ox, oy, overrides = {}) {
    for (let y = 0; y < this.rows.length; y++) {
      const row = this.rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;

        let palIdx;
        if (overrides[ch] !== undefined) {
          palIdx = overrides[ch];
        } else if (this.charMap[ch] !== undefined) {
          palIdx = this.charMap[ch];
        } else {
          palIdx = parseInt(ch, 36);
          if (isNaN(palIdx)) continue;
        }

        if (palIdx === 0) continue;
        const color = this.palette[palIdx];
        if (!color || color === 'transparent') continue;

        sheet.fillPixel(ox + x, oy + y, color);
      }
    }
  }
}
