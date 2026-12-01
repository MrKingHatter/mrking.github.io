/** input.js - Keyboard input with per-frame pressed state and named actions */

import { System } from './core.js';

const SCROLL_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export class InputSystem extends System {
  /** @param {{ target?: EventTarget }} options - where key events are read from (default window) */
  constructor({ target = window } = {}) {
    super(-100);
    this._target = target;
    this._keys = new Set();
    this._keysJustPressed = new Set();
    this._prevKeys = new Set();
    this._pressedBuffer = new Set(); // keydowns between frames, so quick taps are not lost
    this._actions = new Map();
    this._onKeyDown = (e) => {
      this._keys.add(e.code);
      this._pressedBuffer.add(e.code);
      if (SCROLL_KEYS.includes(e.code)) e.preventDefault();
    };
    this._onKeyUp = (e) => {
      this._keys.delete(e.code);
    };
  }

  init(world) {
    world.globals.input = this;
    this._target.addEventListener('keydown', this._onKeyDown);
    this._target.addEventListener('keyup', this._onKeyUp);
  }

  /** Map an action name to one or more key codes. */
  mapAction(name, ...keyCodes) {
    this._actions.set(name, keyCodes);
    return this;
  }

  isDown(code) {
    return this._keys.has(code);
  }

  isPressed(code) {
    return this._keysJustPressed.has(code);
  }

  actionDown(name) {
    const codes = this._actions.get(name);
    return codes ? codes.some(c => this._keys.has(c)) : false;
  }

  actionPressed(name) {
    const codes = this._actions.get(name);
    return codes ? codes.some(c => this._keysJustPressed.has(c)) : false;
  }

  update(dt) {
    this._keysJustPressed.clear();
    for (const key of this._pressedBuffer) {
      if (!this._prevKeys.has(key)) this._keysJustPressed.add(key);
    }
    for (const key of this._keys) {
      if (!this._prevKeys.has(key)) this._keysJustPressed.add(key);
    }
    this._prevKeys = new Set(this._keys);
    this._pressedBuffer.clear();
  }

  destroy() {
    this._target.removeEventListener('keydown', this._onKeyDown);
    this._target.removeEventListener('keyup', this._onKeyUp);
  }
}