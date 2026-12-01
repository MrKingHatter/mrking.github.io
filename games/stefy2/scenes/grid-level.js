/** grid-level.js - Shared base for the Stefy 2 tile levels: map setup, grid movement, NPC and tile talk, level end */

import {
  Scene, Position, Sprite, Camera, CameraFollow, TileMap, DialogData, parseTileMap,
} from '../../engine/index.js';
import { sheet } from '../assets.js';

export const TILE_SIZE = 32;
export const TILE_LEGEND = { g: 0, w: 1, p: 2, t: 3, W: 4, f: 5, s: 6, h: 7, b: 8, r: 9, B: 10, d: 11 };
export const SOLID_TILES = [1, 3, 4, 7, 9, 10]; // water, tree, wall, house, rock, bush

/** Sprite component fields for a named sheet region (top-left of the sheet if unknown). */
export function spriteOf(key) {
  return { sheetKey: 'main', srcX: 0, srcY: 0, ...sheet.src(key), srcW: 16, srcH: 16 };
}

export class GridLevelScene extends Scene {
  constructor(name, moveSpeed) {
    super(name);
    this.entities = [];
    this.player = null;
    this.npcDialogIdx = {};
    this._pCol = 0; this._pRow = 0;
    this._visualX = 0; this._visualY = 0;
    this._moving = false; this._facing = 'down';
    this._moveSpeed = moveSpeed;
    this._mapData = null;
    this._solid = SOLID_TILES;
  }

  /**
   * Create tilemap, camera, player and NPC entities for a level.
   * @param {object} level - { map, start: {col,row}, npcs }
   * @param {object} opts - { legend, solid, tileRegions, facing }
   */
  _spawnLevel(level, { legend = TILE_LEGEND, solid = SOLID_TILES, tileRegions, facing = 'down' }) {
    const world = this.world;
    this.entities = [];
    this._solid = solid;
    this._mapData = parseTileMap(level.map, legend);

    const tm = world.createEntity();
    tm.add(TileMap, {
      data: this._mapData, cols: this._mapData[0].length, rows: this._mapData.length,
      tileSize: TILE_SIZE, sheetKey: 'main', tileRegions, solidTiles: solid,
    });
    tm.add(Position, { x: 0, y: 0 });
    tm.tag('tilemap'); this.entities.push(tm);

    const cam = world.createEntity();
    cam.add(Camera, {}); cam.add(Position, { x: 0, y: 0 });
    cam.add(CameraFollow, { targetTag: 'player' });
    cam.tag('camera'); this.entities.push(cam);

    this._pCol = level.start.col; this._pRow = level.start.row;
    this._visualX = this._pCol * TILE_SIZE; this._visualY = this._pRow * TILE_SIZE;
    this._moving = false; this._facing = facing;
    this.player = world.createEntity();
    this.player.add(Position, { x: this._visualX, y: this._visualY });
    this.player.add(Sprite, { ...spriteOf('mikkel_' + facing), bobAmount: 0, bobSpeed: 6 });
    this.player.tag('player'); this.entities.push(this.player);
  }

  /** Create an NPC entity with cycling dialog lines. */
  _spawnNpc(npc) {
    const e = this.world.createEntity();
    e.add(Position, { x: npc.col * TILE_SIZE, y: npc.row * TILE_SIZE });
    e.add(Sprite, spriteOf(npc.sprite));
    e.add(DialogData, { lines: npc.dialog });
    e.tag('npc'); e.tag('npc_' + npc.id);
    this.entities.push(e);
    return e;
  }

  /** Direction from input: up beats down, left beats right; diagonals allowed. Null when idle. */
  _readDir(input, pressed = false) {
    const key = pressed ? 'actionPressed' : 'actionDown';
    let dx = 0, dy = 0;
    if (input[key]('up')) dy = -1;
    else if (input[key]('down')) dy = 1;
    if (input[key]('left')) dx = -1;
    else if (input[key]('right')) dx = 1;
    return dx === 0 && dy === 0 ? null : { dx, dy };
  }

  /** Turn the player towards (dx, dy); happens even when the step is then blocked. */
  _face(dx, dy) {
    this._facing = dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right';
    const sprite = this.player.get('Sprite');
    const r = sheet.src('mikkel_' + this._facing);
    if (r) { sprite.srcX = r.srcX; sprite.srcY = r.srcY; }
  }

  /** Tile at the destination if it exists, is not solid and no diagonal corner is cut; else undefined. */
  _canEnter(dx, dy) {
    const destCol = this._pCol + dx, destRow = this._pRow + dy;
    const tile = this._mapData[destRow]?.[destCol];
    if (tile === undefined || this._solid.includes(tile)) return undefined;
    if (dx !== 0 && dy !== 0) {
      if (this._solid.includes(this._mapData[this._pRow]?.[destCol]) || this._solid.includes(this._mapData[destRow]?.[this._pCol])) return undefined;
    }
    return tile;
  }

  _npcAt(col, row) {
    return this.world.queryTag('npc').find(npc => {
      const p = npc.get('Position');
      return Math.round(p.x / TILE_SIZE) === col && Math.round(p.y / TILE_SIZE) === row;
    });
  }

  /** Move the logical position; the visual position follows in _interpolateMovement. */
  _commitStep(col, row) {
    this._pCol = col; this._pRow = row;
    this._moving = true;
    this.player.get('Sprite').bobAmount = 2;
    this.world?.globals?.audio?.playStep();
  }

  _interpolateMovement(dt) {
    const tx = this._pCol * TILE_SIZE, ty = this._pRow * TILE_SIZE;
    const dx = tx - this._visualX, dy = ty - this._visualY;
    const step = this._moveSpeed * dt * ((Math.abs(dx) > 0.5 && Math.abs(dy) > 0.5) ? 0.7071 : 1);
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      this._visualX += Math.abs(dx) <= step ? dx : Math.sign(dx) * step;
      this._visualY += Math.abs(dy) <= step ? dy : Math.sign(dy) * step;
    } else {
      this._visualX = tx; this._visualY = ty;
      if (this._moving) { this._moving = false; this.player.get('Sprite').bobAmount = 0; }
    }
    const pos = this.player.get('Position');
    pos.x = this._visualX; pos.y = this._visualY;
  }

  /** First NPC within one tile (including diagonals) of the player. */
  _npcNear() {
    return this.world.queryTag('npc').find(npc => {
      const p = npc.get('Position');
      return Math.abs(this._pCol - Math.round(p.x / TILE_SIZE)) <= 1 && Math.abs(this._pRow - Math.round(p.y / TILE_SIZE)) <= 1;
    });
  }

  _npcId(npc) {
    return [...npc.tags].find(t => t.startsWith('npc_'));
  }

  /** Show the NPC's next dialog line, cycling through its lines. */
  _talkCycle(npc, dialog) {
    const dd = npc.get('DialogData');
    if (dd?.lines.length) {
      const id = this._npcId(npc) || 'npc';
      const idx = this.npcDialogIdx[id] || 0;
      dialog.show([dd.lines[idx % dd.lines.length]]);
      this.npcDialogIdx[id] = idx + 1;
    }
  }

  /** Talk about an environment spot within one tile; returns true if one was found. */
  _envTalk(envInteractions, dialog) {
    for (const env of envInteractions) {
      if (Math.abs(this._pCol - env.col) <= 1 && Math.abs(this._pRow - env.row) <= 1) {
        dialog.show([{ speaker: 'Mikkel', text: env.text }]);
        return true;
      }
    }
    return false;
  }

  /** Random self-talk line about the tile the player faces. */
  _facingTileTalk(tileDialog, dialog) {
    const dx = this._facing === 'right' ? 1 : this._facing === 'left' ? -1 : 0;
    const dy = this._facing === 'down' ? 1 : this._facing === 'up' ? -1 : 0;
    const tile = this._mapData[this._pRow + dy]?.[this._pCol + dx];
    if (tile !== undefined && tileDialog[tile]) {
      const lines = tileDialog[tile];
      dialog.show([{ speaker: 'Mikkel', text: lines[Math.floor(Math.random() * lines.length)] }]);
    }
  }

  _showObjective(text) {
    const el = document.getElementById('objective-display');
    el.textContent = text;
    el.classList.remove('hidden');
  }

  /** Count the memory, then fade to the level's vignette. */
  _finishLevel(levelIdx, memories) {
    const memEl = document.getElementById('memories-collected');
    memEl.textContent = memories ?? (parseInt(memEl.textContent) || 0) + 1;
    this.world?.globals?.audio?.playTransition();
    this.manager.transitionTo('vignette', { levelIdx });
  }

  exit() {
    for (const e of this.entities) e.destroy();
    this.entities = [];
    this.player = null;
  }
}
