/** index.js - Engine public API (re-exports every module) */

export { World, Entity, System, registerComponent } from './core.js';
export { RendererSystem, Position, Sprite, Camera, CameraFollow, CameraFollowSystem } from './renderer.js';
export { InputSystem } from './input.js';
export { Scene, SceneManager } from './scene.js';
export { SpriteSheet, PaletteSprite } from './sprites.js';
export { TileMap, TileMapRenderer, GridPhysics, GridCollider, parseTileMap } from './tilemap.js';
export { DialogSystem, DialogData } from './dialog.js';
export { AudioSystem } from './audio.js';
