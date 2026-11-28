// main.js — Turkey Run game loop: title, run, pause, caught, escaped.
// Deterministic screenshot scenes via ?scene=title|play|kitchen|escaped|caught&seed=N.
import { makeAudio } from './audio.js';
import { makeFarmer } from './farmer.js';
import { makeInput } from './input.js';
import { render } from './render.js';
import { mulberry32 } from './seed.js';
import { boxesOverlap, makeTurkey } from './turkey.js';
import { ESCAPE_DISTANCE, GROUND_Y, difficultyAt, makeWorld, stageAt } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const audio = makeAudio();
const turkey = makeTurkey();
const farmer = makeFarmer();
let world = null;
let rng = mulberry32(7);

const state = {
  phase: 'title', // title | playing | paused | caught | escaped
  score: 0,
  distance: 0,
  hearts: 3,
  best: 0,
  time: 0,
  cleanSeconds: 0,
  muted: false,
  knifeWarns: [],
};

function resetRun(seed) {
  rng = mulberry32(seed);
  world = makeWorld(rng);
  turkey.reset();
  farmer.reset();
  state.score = 0;
  state.bonus = 0;
  state.distance = 0;
  state.hearts = 3;
  state.cleanSeconds = 0;
  state.knifeWarns = [];
}

function startRun() {
  resetRun((Math.random() * 1e9) | 0);
  state.phase = 'playing';
  audio.gobble();
}

function endRun(escaped) {
  state.phase = escaped ? 'escaped' : 'caught';
  if (state.score > state.best) state.best = state.score;
  try { localStorage.setItem('turkey-run-best', String(state.best)); } catch { /* private mode */ }
  if (escaped) audio.win(); else audio.caught();
}

try { state.best = Number(localStorage.getItem('turkey-run-best') || 0) || 0; } catch { state.best = 0; }

const events = {
  knifeWarn(x) {
    state.knifeWarns.push(x);
    audio.knife();
  },
};

function step(dt) {
  state.time += dt;
  if (state.phase !== 'playing') return;
  const diff = difficultyAt(state.distance);
  const speed = diff.speed;
  state.distance += (speed * dt) / 40; // 40 px = 1 m
  state.cleanSeconds += dt;
  state.score = Math.floor(state.distance) * 2 + (state.bonus || 0);

  turkey.update(dt, speed);
  farmer.update(dt, speed, state.cleanSeconds);
  world.update(dt, speed, state.distance, turkey, events);

  // Obstacle collisions.
  const tb = turkey.box();
  for (const o of world.obstacles) {
    if (o.passed) continue;
    const ob = { x: o.x + 6, y: o.y + 4, w: o.w - 12, h: o.h - 6 };
    if (o.kind === 'dropknife') continue; // harmless until it lands
    if (boxesOverlap(tb, ob)) {
      o.passed = true;
      if (turkey.hit()) {
        state.hearts -= 1;
        state.cleanSeconds = 0;
        farmer.closeBy(70);
        world.burst(turkey.x + 30, turkey.y + 20, '#c98a4b', 14);
        audio.thud();
        audio.stomp();
        if (state.hearts <= 0) { endRun(false); return; }
      }
    } else if (o.x + o.w < turkey.x && !o.passed) {
      o.passed = true;
      state.bonus = (state.bonus || 0) + 10; // cleared it
    }
  }
  // Pickups.
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (boxesOverlap(tb, { x: p.x, y: p.y, w: p.w, h: p.h })) {
      p.taken = true;
      state.bonus = (state.bonus || 0) + p.score;
      farmer.pushBack(8);
      world.burst(p.x + p.w / 2, p.y + p.h / 2, p.kind === 'feather' ? '#ffd23c' : '#e8b93b', 8);
      if (p.kind === 'pie') {
        if (state.hearts < 3) state.hearts += 1;
        audio.pie();
      } else if (p.kind === 'feather') audio.feather();
      else audio.corn();
    }
  }
  // Farmer catches up?
  if (farmer.caught()) { endRun(false); return; }
  // Escaped?
  if (state.distance >= ESCAPE_DISTANCE) { endRun(true); return; }
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  step(dt);
  render(ctx, {
    phase: state.phase,
    score: state.score,
    distance: state.distance,
    escapeLeft: ESCAPE_DISTANCE - state.distance,
    hearts: state.hearts,
    stage: stageAt(state.distance),
    gap: farmer.gap,
    best: state.best,
    turkey, farmer, world,
  }, state.time);
  requestAnimationFrame(frame);
}

// --- deterministic scenes for screenshots ----------------------------------
function applyScene(scene, seed) {
  const s = mulberry32(seed);
  resetRun(seed);
  if (scene === 'title') {
    state.phase = 'title';
  } else if (scene === 'play') {
    state.phase = 'playing';
    state.distance = 260;
    state.score = 520;
    // A farmyard moment: fence ahead, corn arc, farmer mid-gap.
    world.obstacles.push({ kind: 'fence', x: 640, y: GROUND_Y - 64, w: 46, h: 64, passed: false });
    world.obstacles.push({ kind: 'hay', x: 830, y: GROUND_Y - 56, w: 62, h: 56, passed: false });
    world.pickups.push({ kind: 'corn', x: 560, y: GROUND_Y - 150, w: 26, h: 34, score: 50, heals: 0, taken: false });
    world.pickups.push({ kind: 'corn', x: 594, y: GROUND_Y - 158, w: 26, h: 34, score: 50, heals: 0, taken: false });
    world.pickups.push({ kind: 'feather', x: 700, y: GROUND_Y - 120, w: 24, h: 30, score: 150, heals: 0, taken: false });
    farmer.gap = 190;
    turkey.y = GROUND_Y - 120; turkey.vy = 120; turkey.grounded = false;
  } else if (scene === 'kitchen') {
    state.phase = 'playing';
    state.distance = 1120;
    state.score = 2480;
    world.obstacles.push({ kind: 'oven', x: 700, y: GROUND_Y - 92, w: 86, h: 92, passed: false });
    world.obstacles.push({ kind: 'knife', x: 900, y: GROUND_Y - 26, w: 54, h: 26, passed: false });
    world.obstacles.push({ kind: 'dropknife', x: 520, y: GROUND_Y - 200, w: 18, h: 64, vy: 300, targetX: 520, falling: true, passed: false });
    world.pickups.push({ kind: 'corn', x: 620, y: GROUND_Y - 150, w: 26, h: 34, score: 50, heals: 0, taken: false });
    world.pickups.push({ kind: 'pie', x: 980, y: GROUND_Y - 44, w: 30, h: 26, score: 25, heals: 1, taken: false });
    farmer.gap = 120; farmer.shouting = 1.1;
    state.hearts = 2;
    turkey.y = GROUND_Y - 64; turkey.grounded = true;
  } else if (scene === 'escaped') {
    state.phase = 'escaped';
    state.distance = ESCAPE_DISTANCE;
    state.score = 3420;
    state.hearts = 2;
  } else if (scene === 'caught') {
    state.phase = 'caught';
    state.distance = 640;
    state.score = 1310;
    state.hearts = 0;
    farmer.gap = 8;
  }
  // One still frame, no animation loop.
  render(ctx, {
    phase: state.phase,
    score: state.score,
    distance: state.distance,
    escapeLeft: ESCAPE_DISTANCE - state.distance,
    hearts: state.hearts,
    stage: stageAt(state.distance),
    gap: farmer.gap,
    best: state.best,
    turkey, farmer, world,
  }, 1.7);
  document.title = 'scene:' + scene + ':ready';
  window.__sceneReady = true;
}

// --- input wiring ------------------------------------------------------------
const input = makeInput({
  jump() {
    if (state.phase === 'playing') { turkey.jump(); audio.jump(); }
  },
  duck(down) {
    if (state.phase === 'playing') turkey.setDuck(down);
  },
  confirm() {
    if (state.phase === 'title' || state.phase === 'caught' || state.phase === 'escaped') startRun();
  },
  pause() {
    if (state.phase === 'playing') state.phase = 'paused';
    else if (state.phase === 'paused') state.phase = 'playing';
  },
  mute() {
    state.muted = audio.toggleMute();
  },
  restart() {
    if (state.phase !== 'title') startRun();
  },
  unlockAudio() { audio.unlock(); },
  isPlaying() { return state.phase === 'playing'; },
});
input.attach();

// --- boot --------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
if (scene) {
  const seed = Number(params.get('seed') || 7);
  applyScene(scene, seed);
} else {
  resetRun(7);
  state.phase = 'title';
  requestAnimationFrame(frame);
}

// Exposed for play-tests.
window.__game = {
  get phase() { return state.phase; },
  get score() { return state.score; },
  get distance() { return state.distance; },
  get hearts() { return state.hearts; },
  get farmerGap() { return farmer.gap; },
  get speed() { return difficultyAt(state.distance).speed; },
  turkey, farmer, world: () => world,
  start: startRun,
  reset: () => { resetRun(7); state.phase = 'title'; },
};
