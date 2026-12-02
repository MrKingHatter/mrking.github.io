/** actor.js - a person in a half: walks to what the player uses, turns to face it, poses; drawn with the rig */
import { drawFigure } from '../gfx/figures.js';
import { turn } from '../gfx/tween.js';

const WALK_SPEED = 220;
const ARRIVE_PX = 2;

/**
 * One figure on the floor line. `goTo(x)` walks there (cosmetic: actions never wait for the walk); facing turns
 * with the 150 ms squash turn. `pose` and `expression` are set by the scene; walking overrides the pose.
 */
export class Actor {
  constructor(spec, x, y, { facing = 1, minX = 0, maxX = 1280 } = {}) {
    this.spec = spec;
    this.home = x;
    this.minX = minX;
    this.maxX = maxX;
    this.y = y;
    this.reset(x, facing);
  }

  reset(x = this.home, facing = 1) {
    this.x = x;
    this.targetX = x;
    this.facing = facing;
    this.pose = 'stand';
    this.expression = 'smile';
    this._turnAt = null;
    this._turnFrom = facing;
  }

  goTo(x) {
    this.targetX = Math.min(this.maxX, Math.max(this.minX, x));
  }

  /** Turns to face `dir` (1 right, -1 left) with the squash turn. */
  face(dir, now) {
    if (dir === this.facing || this._turnAt !== null) return;
    this._turnAt = now;
    this._turnFrom = this.facing;
    this.facing = dir;
  }

  get walking() {
    return Math.abs(this.targetX - this.x) > ARRIVE_PX;
  }

  update(dt, now) {
    const d = this.targetX - this.x;
    if (Math.abs(d) > ARRIVE_PX) {
      this.face(Math.sign(d), now);
      this.x += Math.sign(d) * Math.min(Math.abs(d), WALK_SPEED * dt);
    }
    if (this._turnAt !== null && turn(now, this._turnAt, this._turnFrom).done) this._turnAt = null;
  }

  draw(ctx, now, opts = {}) {
    let facing = this.facing;
    let scaleX = 1;
    if (this._turnAt !== null) {
      const tw = turn(now, this._turnAt, this._turnFrom);
      facing = tw.facing;
      scaleX = tw.scaleX;
    }
    ctx.save();
    ctx.translate(Math.round(this.x), this.y);
    ctx.scale(scaleX, 1);
    drawFigure(ctx, this.spec, 0, 0, {
      facing, expression: this.expression, pose: this.walking ? 'walk' : this.pose, t: now, ...opts,
    });
    ctx.restore();
  }
}
