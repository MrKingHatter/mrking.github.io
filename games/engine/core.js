/** core.js - Entity Component System and game loop: World, Entity, System, component registry */

const componentRegistry = new Map();

export function registerComponent(name, defaults = {}) {
  componentRegistry.set(name, defaults);
  return name;
}

let nextEntityId = 1;

export class Entity {
  constructor(world) {
    this.id = nextEntityId++;
    this.components = new Map();
    this.world = world;
    this.alive = true;
    this.tags = new Set();
  }

  add(componentName, data = {}) {
    const defaults = componentRegistry.get(componentName) || {};
    this.components.set(componentName, { ...defaults, ...data });
    return this;
  }

  get(componentName) {
    return this.components.get(componentName);
  }

  has(componentName) {
    return this.components.has(componentName);
  }

  remove(componentName) {
    this.components.delete(componentName);
    return this;
  }

  tag(name) {
    this.tags.add(name);
    return this;
  }

  hasTag(name) {
    return this.tags.has(name);
  }

  destroy() {
    this.alive = false;
  }
}

export class System {
  constructor(priority = 0) {
    this.priority = priority;
    this.world = null;
    this.enabled = true;
  }

  /** Called when the system is added to the world. */
  init(world) {}

  /** Called each frame. */
  update(dt) {}

  /** Called each frame after every system has updated. */
  render(dt) {}

  /** Entities that have all the given components. */
  query(...componentNames) {
    return this.world.query(...componentNames);
  }
}

/**
 * World owns entities and systems and runs the frame loop.
 * Systems publish themselves on `globals` (renderer, input, dialog, audio, scenes, physics).
 */
export class World {
  constructor() {
    this.entities = new Map();
    this.systems = [];
    this.globals = {};
    this._running = false;
    this._lastTime = 0;
  }

  createEntity() {
    const entity = new Entity(this);
    this.entities.set(entity.id, entity);
    return entity;
  }

  getEntity(id) {
    return this.entities.get(id);
  }

  addSystem(system) {
    system.world = this;
    this.systems.push(system);
    this.systems.sort((a, b) => a.priority - b.priority);
    system.init(this);
    return this;
  }

  getSystem(SystemClass) {
    return this.systems.find(s => s instanceof SystemClass);
  }

  query(...componentNames) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (!entity.alive) continue;
      if (componentNames.every(c => entity.has(c))) results.push(entity);
    }
    return results;
  }

  queryTag(tag) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (entity.alive && entity.hasTag(tag)) results.push(entity);
    }
    return results;
  }

  start() {
    this._running = true;
    this._lastTime = performance.now();
    this._tick();
  }

  _tick() {
    if (!this._running) return;
    const now = performance.now();
    const dt = (now - this._lastTime) / 1000;
    this._lastTime = now;

    for (const [id, entity] of this.entities) {
      if (!entity.alive) this.entities.delete(id);
    }
    for (const system of this.systems) {
      if (system.enabled) system.update(dt);
    }
    for (const system of this.systems) {
      if (system.enabled) system.render(dt);
    }
    requestAnimationFrame(() => this._tick());
  }
}