/** clock.js - the one time source for Stefy 3 logic, and stepWorld for simulated time */
import { System } from '../../engine/index.js';

export const MAX_DT = 0.05;
export const SIM_DT = 1 / 60;

/** Game clock: the World's dt clamped to 50 ms; `now` is seconds of game time since start. */
export class ClockSystem extends System {
  constructor() {
    super(-1000);
    this.now = 0;
    this.dt = 0;
    this.frame = 0;
  }

  init(world) {
    world.globals.clock = this;
  }

  update(dt) {
    this.dt = Math.min(Math.max(dt, 0), MAX_DT);
    this.now += this.dt;
    this.frame++;
  }
}

/** Calls scheduled in game time: `at(time, fn)`; `update(now)` runs every call that is due, in order. */
export class Timers {
  constructor() {
    this._list = [];
  }

  at(time, fn) {
    this._list.push({ time, fn });
    this._list.sort((a, b) => a.time - b.time);
  }

  clear() {
    this._list = [];
  }

  update(now) {
    while (this._list.length && this._list[0].time <= now) this._list.shift().fn();
  }
}

/**
 * Steps a World that was never started: drops dead entities, then calls every enabled system's update(dt),
 * and render(dt) only when asked (observation points). Uses the World's own fields; core.js is unchanged.
 */
export function stepWorld(world, dt = SIM_DT, { render = false } = {}) {
  for (const [id, entity] of world.entities) {
    if (!entity.alive) world.entities.delete(id);
  }
  for (const system of world.systems) {
    if (system.enabled) system.update(dt);
  }
  if (!render) return;
  for (const system of world.systems) {
    if (system.enabled) system.render(dt);
  }
}
