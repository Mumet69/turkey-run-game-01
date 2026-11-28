// farmer.js — the farmer who chases the turkey.
// He starts a gap behind. Every stumble closes the gap; clean running and
// pickups push him back. A gap of zero means caught.
import { GROUND_Y } from './world.js';

const START_GAP = 340;   // px behind the turkey
const MAX_GAP = 460;     // he never falls further back than this
const CATCH_GAP = 6;     // touching distance

export function makeFarmer() {
  return {
    gap: START_GAP,
    x: 0,
    y: GROUND_Y - 96,
    w: 56,
    h: 96,
    stride: 0,
    shouting: 0,   // seconds of "COME BACK HERE!" bubble

    update(dt, speed, cleanSeconds) {
      // Clean running slowly opens the gap again.
      if (cleanSeconds > 5) this.gap += 34 * dt;
      if (this.gap > MAX_GAP) this.gap = MAX_GAP;
      this.stride += dt * (speed / 30);
      if (this.shouting > 0) this.shouting -= dt;
    },
    closeBy(amount) {
      this.gap = Math.max(CATCH_GAP, this.gap - amount);
      this.shouting = 1.1;
    },
    pushBack(amount) {
      this.gap = Math.min(MAX_GAP, this.gap + amount);
    },
    caught() { return this.gap <= CATCH_GAP + 2; },
    reset() {
      this.gap = START_GAP; this.shouting = 0; this.stride = 0;
    },
  };
}
