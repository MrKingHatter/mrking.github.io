/**
 * input.js - Input System
 * Keyboard + mouse input with action mapping.
 */

import { System } from './core.js';

export class InputSystem extends System {
  constructor() {
    super(-100); // very early priority
    this._keys = new Set();
    this._keysJustPressed = new Set();
    this._prevKeys = new Set();
    this._pressedBuffer = new Set(); // buffer keydowns between frames
    this._actions = new Map(); // action name -> array of key codes
    this._bound = false;
  }

  init(world) {
    world.globals.input = this;
    this._bindEvents();
  }

  /** Map an action name to one or more key codes */
  mapAction(name, ...keyCodes) {
    this._actions.set(name, keyCodes);
    return this;
  }

  /** Is key currently held? */
  isDown(code) {
    return this._keys.has(code);
  }

  /** Was key just pressed this frame? */
  isPressed(code) {
    return this._keysJustPressed.has(code);
  }

  /** Is action currently held? */
  actionDown(name) {
    const codes = this._actions.get(name);
    return codes ? codes.some(c => this._keys.has(c)) : false;
  }

  /** Was action just pressed this frame? */
  actionPressed(name) {
    const codes = this._actions.get(name);
    return codes ? codes.some(c => this._keysJustPressed.has(c)) : false;
  }

  update(dt) {
    // Compute just-pressed: keys pressed since last frame (from buffer)
    this._keysJustPressed.clear();

    // Include buffered presses (handles rapid press+release between frames)
    for (const key of this._pressedBuffer) {
      if (!this._prevKeys.has(key)) this._keysJustPressed.add(key);
    }
    // Also include currently held keys not in prevKeys
    for (const key of this._keys) {
      if (!this._prevKeys.has(key)) this._keysJustPressed.add(key);
    }

    this._prevKeys = new Set(this._keys);
    this._pressedBuffer.clear();
  }

  _bindEvents() {
    if (this._bound) return;
    this._bound = true;

    window.addEventListener('keydown', (e) => {
      this._keys.add(e.code);
      this._pressedBuffer.add(e.code);
      // Prevent scrolling for game keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
    });

    // Prevent context menu on canvas
    document.getElementById('game-canvas')?.addEventListener('contextmenu', e => e.preventDefault());
  }

  destroy() {
    // In a full implementation, we'd remove event listeners
  }
}
