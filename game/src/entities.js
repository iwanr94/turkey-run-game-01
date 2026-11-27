// Tom's Great Escape — the moving things: Tom, the farmer, hazards, corn.
import {
  GRAVITY, GROUND_Y, HIDE_TIME, INVULN_TIME, JUMP_V, SLIDE_TIME, TURKEY_X,
} from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y; // feet on the ground
    this.vy = 0;
    this.airborne = false;
    this.sliding = false;
    this.slideTimer = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.invulnTimer = 0;
    this.frame = 0;
    this.stumbleTimer = 0;
  }

  // Height of Tom's hitbox: full when running, half when sliding.
  get height() { return this.sliding ? 30 : 74; }
  get width() { return 56; }
  get top() { return this.y - this.height; }

  update(dt, input, wantsJump) {
    this.frame += dt * 14;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;
    if (this.slideTimer > 0) { this.slideTimer -= dt; if (this.slideTimer <= 0) this.sliding = false; }
    if (this.hideTimer > 0) { this.hideTimer -= dt; if (this.hideTimer <= 0) this.hidden = false; }

    if (wantsJump && !this.airborne && !this.sliding) {
      this.vy = JUMP_V;
      this.airborne = true;
    }
    if (input.sliding() && !this.airborne && !this.sliding) {
      this.sliding = true;
      this.slideTimer = SLIDE_TIME;
    }
    if (this.airborne) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) { this.y = GROUND_Y; this.vy = 0; this.airborne = false; }
    }
  }

  hide() { this.hidden = true; this.hideTimer = HIDE_TIME; }
  stumble() { this.stumbleTimer = 0.5; this.invulnTimer = INVULN_TIME; }
  get invulnerable() { return this.invulnTimer > 0; }
  get flashing() { return this.invulnTimer > 0; }
}

export class Farmer {
  constructor() { this.frame = 0; }
  update(dt) { this.frame += dt * 14; }
}

// One hazard on the course. x is its world x in px; w/h are its hitbox.
export class Obstacle {
  constructor(type, worldX) {
    this.type = type;
    this.x = worldX;
    this.passed = false;
    this.hit = false;
    this.roll = 0;
    switch (type) {
      case 'fence': this.w = 70; this.h = 46; break;
      case 'pumpkin': this.w = 46; this.h = 46; this.r = 23; break;
      case 'oven': this.w = 96; this.h = 84; break;
      case 'knife': this.w = 16; this.h = 118; break;
      case 'hay': this.w = 92; this.h = 66; break;
      default: this.w = 60; this.h = 40;
    }
  }

  get top() { return GROUND_Y - this.h; }
  update(dt, speed) { if (this.type === 'pumpkin') this.roll += dt * speed * 0.02; }
}

export class Corn {
  constructor(worldX, heightAboveGround) {
    this.x = worldX;
    this.y = GROUND_Y - heightAboveGround;
    this.taken = false;
    this.phase = Math.random() * Math.PI * 2;
  }
}
