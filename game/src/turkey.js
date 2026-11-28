// turkey.js — the player: run, jump, duck, stumble and recover.
import { GROUND_Y } from './world.js';

const GRAVITY = 2200;
const JUMP_VELOCITY = -880;
const COYOTE_TIME = 0.1;
const JUMP_BUFFER = 0.12;

export function makeTurkey() {
  return {
    x: 220,
    y: GROUND_Y - 64,
    w: 58,
    h: 64,
    vy: 0,
    grounded: true,
    ducking: false,
    invulnerable: 0,   // seconds left of post-hit protection
    coyote: 0,
    jumpBuffer: 0,
    runPhase: 0,       // leg animation clock
    stumble: 0,        // seconds of stumble wobble after a hit

    height() { return this.ducking && this.grounded ? 40 : 64; },

    jump() {
      this.jumpBuffer = JUMP_BUFFER;
    },
    setDuck(down) {
      this.ducking = down;
    },
    hit() {
      if (this.invulnerable > 0) return false;
      this.invulnerable = 1.4;
      this.stumble = 0.5;
      return true;
    },
    update(dt, speed) {
      this.runPhase += dt * (this.grounded ? speed / 34 : 6);
      if (this.invulnerable > 0) this.invulnerable -= dt;
      if (this.stumble > 0) this.stumble -= dt;
      if (this.coyote > 0) this.coyote -= dt;
      if (this.jumpBuffer > 0) this.jumpBuffer -= dt;

      if (this.jumpBuffer > 0 && (this.grounded || this.coyote > 0)) {
        this.vy = JUMP_VELOCITY;
        this.grounded = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
      }
      // A duck in the air slams the turkey down fast.
      if (this.ducking && !this.grounded) this.vy += GRAVITY * 1.1 * dt;

      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      const floor = GROUND_Y - this.height();
      if (this.y >= floor) {
        if (!this.grounded && this.vy > 500) this.landedHard = true;
        this.y = floor;
        this.vy = 0;
        if (!this.grounded) this.coyote = COYOTE_TIME;
        this.grounded = true;
      } else if (this.grounded) {
        this.grounded = false;
        this.coyote = COYOTE_TIME;
      }
    },
    // Forgiving hitbox: shaved in from the drawn sprite.
    box() {
      const h = this.height();
      return { x: this.x + 10, y: this.y + 8, w: this.w - 20, h: h - 10 };
    },
    reset() {
      this.y = GROUND_Y - 64; this.vy = 0; this.grounded = true;
      this.ducking = false; this.invulnerable = 0; this.stumble = 0;
      this.runPhase = 0; this.coyote = 0; this.jumpBuffer = 0;
    },
  };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
