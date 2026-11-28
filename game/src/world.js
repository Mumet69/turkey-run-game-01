// world.js — stages, obstacle and pickup spawning for Turkey Run.
// The turkey runs right; the world scrolls left. Distances are in metres,
// 1 metre = 40 px of ground travelled. Escape at 1500 m.
import { intBetween, pick } from './seed.js';

export const ESCAPE_DISTANCE = 1500;
export const GROUND_Y = 600;

export const STAGES = [
  { name: 'Farmyard', from: 0, to: 500, sky: ['#ffd98a', '#ff9e5e'], hill: '#7fae4c', ground: '#b98a4a', accent: '#c96f2e' },
  { name: 'Cornfield', from: 500, to: 1000, sky: ['#ffe6a3', '#f7b733'], hill: '#5d8a3c', ground: '#a67c3d', accent: '#d9a521' },
  { name: 'Kitchen Yard', from: 1000, to: 1300, sky: ['#ffb36b', '#e2603f'], hill: '#6e7d46', ground: '#8f6b3f', accent: '#e25822' },
  { name: 'Forest Gate', from: 1300, to: 1500, sky: ['#cfe8a8', '#7fb069'], hill: '#3e6b34', ground: '#7a5c33', accent: '#2f6b2f' },
];

export function stageAt(distance) {
  for (const s of STAGES) if (distance < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// How hard the run is at a given distance: speed and spawn spacing.
export function difficultyAt(distance) {
  const t = Math.min(1, distance / ESCAPE_DISTANCE);
  return {
    speed: 340 + 280 * t,          // px/s
    gapMin: 300 - 70 * t,          // px between obstacle groups
    gapMax: 520 - 140 * t,
    knifeChance: 0.12 + 0.25 * t,  // falling knives appear from stage 2 on
  };
}

const OBSTACLES = [
  { kind: 'fence', w: 46, h: 64, jump: true },
  { kind: 'hay', w: 62, h: 56, jump: true },
  { kind: 'knife', w: 54, h: 26, jump: true },   // carving knife lying on the ground
  { kind: 'oven', w: 86, h: 92, jump: true },    // hot oven block, kitchen stage only
  { kind: 'pumpkin', w: 52, h: 44, jump: true },
];

const PICKUPS = [
  { kind: 'corn', score: 50, w: 26, h: 34, weight: 10 },
  { kind: 'feather', score: 150, w: 24, h: 30, weight: 2 },
  { kind: 'pie', score: 25, w: 30, h: 26, weight: 1, heals: 1 },
];

export function makeWorld(seed) {
  const rng = seed;
  let nextSpawnX = 900;      // px ahead of the turkey where the next group appears
  let knifeTimer = 0;        // falling-knife scheduling
  return {
    obstacles: [],   // {kind,x,y,w,h,passed,falling?,vy?,targetX?}
    pickups: [],     // {kind,x,y,w,h,score,heals?,taken}
    particles: [],   // {x,y,vx,vy,life,maxLife,color,size}
    leaves: [],      // ambient falling leaves {x,y,vy,sway,phase,size}
    distance: 0,
    update(dt, speed, distance, turkey, events) {
      this.distance = distance;
      const diff = difficultyAt(distance);
      const stage = stageAt(distance);

      // Ambient leaves drifting down.
      if (this.leaves.length < 26 && rng() < dt * 6) {
        this.leaves.push({ x: 1280 + rng() * 60, y: -10 + rng() * 120, vy: 24 + rng() * 30, sway: 20 + rng() * 30, phase: rng() * 6.28, size: 5 + rng() * 6 });
      }
      for (const l of this.leaves) {
        l.y += l.vy * dt; l.x += Math.sin(l.phase + distance * 0.002) * l.sway * dt; l.phase += dt * 2;
      }
      this.leaves = this.leaves.filter((l) => l.y < 740 && l.x > -20);

      // Move everything left with the scroll.
      const dx = speed * dt;
      for (const o of this.obstacles) o.x -= dx;
      for (const p of this.pickups) p.x -= dx;
      for (const pt of this.particles) { pt.x += pt.vx * dt - dx * 0.4; pt.y += pt.vy * dt; pt.vy += 900 * dt; pt.life -= dt; }
      this.particles = this.particles.filter((pt) => pt.life > 0);
      this.obstacles = this.obstacles.filter((o) => o.x + o.w > -40);
      this.pickups = this.pickups.filter((p) => p.x + p.w > -40 && !p.taken);

      // Falling knives: telegraphed by a shadow marker, then they drop.
      knifeTimer -= dt;
      if (distance > 420 && knifeTimer <= 0 && rng() < diff.knifeChance) {
        knifeTimer = 1.6 + rng() * 1.4;
        const tx = turkey.x + 260 + rng() * 160;
        this.obstacles.push({ kind: 'dropknife', x: tx, y: -70, w: 18, h: 64, vy: 0, targetX: tx, falling: true, passed: false });
        events.knifeWarn(tx);
      }
      for (const o of this.obstacles) {
        if (o.kind === 'dropknife' && o.falling) {
          o.vy += 2600 * dt; o.y += o.vy * dt;
          if (o.y + o.h >= GROUND_Y) { o.y = GROUND_Y - o.h; o.falling = false; o.kind = 'stuckknife'; }
        }
      }

      // Spawn the next obstacle group ahead of the screen.
      nextSpawnX -= dx;
      if (nextSpawnX <= 1280) {
        const pool = OBSTACLES.filter((o) => o.kind !== 'oven' || stage.name === 'Kitchen Yard');
        const group = pick(rng, pool);
        const gx = 1280 + 60 + rng() * 80;
        this.obstacles.push({ kind: group.kind, x: gx, y: GROUND_Y - group.h, w: group.w, h: group.h, passed: false });
        // Sometimes a second obstacle after a hop-sized gap, so the player
        // lands between the two and jumps again — a double-jump rhythm.
        if (rng() < 0.3 && distance > 250) {
          const g2 = pick(rng, pool.filter((o) => o.kind !== 'oven'));
          this.obstacles.push({ kind: g2.kind, x: gx + group.w + 150, y: GROUND_Y - g2.h, w: g2.w, h: g2.h, passed: false });
        }
        // A pickup arc over the obstacle, or a line of corn on the ground.
        if (rng() < 0.65) {
          const n = intBetween(rng, 2, 4);
          for (let i = 0; i < n; i++) {
            const pk = pick(rng, PICKUPS);
            const px = gx + 10 + i * 34;
            const py = rng() < 0.5 ? GROUND_Y - 150 - i * 8 : GROUND_Y - 44;
            this.pickups.push({ kind: pk.kind, x: px, y: py, w: pk.w, h: pk.h, score: pk.score, heals: pk.heals || 0, taken: false });
          }
        } else if (rng() < 0.5) {
          const pk = pick(rng, PICKUPS);
          this.pickups.push({ kind: pk.kind, x: gx + 140, y: GROUND_Y - 120, w: pk.w, h: pk.h, score: pk.score, heals: pk.heals || 0, taken: false });
        }
        nextSpawnX = gx + intBetween(rng, diff.gapMin, diff.gapMax);
      }
    },
    burst(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283;
        const sp = 60 + Math.random() * 180;
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 0.5 + Math.random() * 0.4, maxLife: 0.9, color, size: 3 + Math.random() * 4 });
      }
    },
    reset() {
      this.obstacles = []; this.pickups = []; this.particles = []; this.leaves = [];
      this.distance = 0; nextSpawnX = 900; knifeTimer = 1.2;
    },
  };
}
