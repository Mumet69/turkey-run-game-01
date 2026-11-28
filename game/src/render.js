// render.js — every pixel of Turkey Run: farm, cornfield, kitchen, forest,
// the turkey, the farmer, the HUD and all the screens. Canvas 2D only.
import { GROUND_Y, STAGES } from './world.js';

const W = 1280;
const H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- background ------------------------------------------------------------
function drawSky(ctx, stage, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(0.62, stage.sky[1]);
  g.addColorStop(1, '#f7e8c8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Sun (kept clear of the HUD's top-right box).
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1150, 185, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(1150, 185, 34, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * 12) % 1500) - 110;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 52, 18); ellipse(ctx, cx + 34, cy + 6, 40, 15); ellipse(ctx, cx - 36, cy + 8, 36, 13);
  }
}

function drawHills(ctx, stage, distance) {
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 40);
  for (let x = 0; x <= W; x += 40) {
    const y = GROUND_Y - 40 - Math.sin((x + distance * 0.6) * 0.006) * 26 - Math.sin((x + distance * 0.6) * 0.017) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.closePath(); ctx.fill();
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, W, 6);
  // Dirt speckles scrolling by.
  ctx.fillStyle = 'rgba(60,35,10,0.25)';
  for (let i = 0; i < 40; i++) {
    const x = ((i * 173 + distance * 1.0) % 1400) - 60;
    const y = GROUND_Y + 14 + ((i * 47) % 96);
    ctx.fillRect(x, y, 5, 3);
  }
}

function drawStageProps(ctx, stage, distance, t) {
  if (stage.name === 'Farmyard') {
    // Red barn on the horizon, scrolling slowly.
    const bx = 900 - ((distance * 0.35) % 1600);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 110);
    ctx.fillStyle = '#7d241c';
    ctx.beginPath(); ctx.moveTo(bx - 8, GROUND_Y - 148); ctx.lineTo(bx + 75, GROUND_Y - 196); ctx.lineTo(bx + 158, GROUND_Y - 148); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(bx + 58, GROUND_Y - 84, 34, 44);
    ctx.strokeStyle = '#f3e2c7'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx + 58, GROUND_Y - 84); ctx.lineTo(bx + 92, GROUND_Y - 40); ctx.moveTo(bx + 92, GROUND_Y - 84); ctx.lineTo(bx + 58, GROUND_Y - 40); ctx.stroke();
    // Fence posts along the back.
    ctx.fillStyle = '#8a6a3f';
    for (let x = -((distance * 0.9) % 90); x < W; x += 90) {
      ctx.fillRect(x, GROUND_Y - 52, 8, 52);
      ctx.fillRect(x + 8, GROUND_Y - 46, 82, 5);
      ctx.fillRect(x + 8, GROUND_Y - 30, 82, 5);
    }
  } else if (stage.name === 'Cornfield') {
    // Rows of corn stalks.
    for (let x = -((distance * 1.0) % 64); x < W; x += 64) {
      const sway = Math.sin(t * 2 + x * 0.05) * 4;
      ctx.strokeStyle = '#4e7d2e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 30); ctx.lineTo(x + sway, GROUND_Y - 120); ctx.stroke();
      ctx.fillStyle = '#e8b93b';
      ellipse(ctx, x + sway - 8, GROUND_Y - 96, 7, 14);
      ctx.fillStyle = '#6aa84f';
      ellipse(ctx, x + sway + 10, GROUND_Y - 80, 12, 5);
    }
  } else if (stage.name === 'Kitchen Yard') {
    // Warm oven glow from the right edge + a clothesline.
    const glow = ctx.createRadialGradient(1240, GROUND_Y - 60, 10, 1240, GROUND_Y - 60, 260);
    glow.addColorStop(0, 'rgba(255,120,30,0.55)');
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(980, GROUND_Y - 320, 300, 320);
    ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(60, GROUND_Y - 130); ctx.lineTo(300, GROUND_Y - 130); ctx.stroke();
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(110, GROUND_Y - 128, 34, 26);
    ctx.fillStyle = '#c96f2e';
    ctx.fillRect(190, GROUND_Y - 128, 30, 24);
  } else {
    // Forest Gate: pine trees.
    for (let x = -((distance * 0.8) % 150); x < W; x += 150) {
      ctx.fillStyle = '#2f5d2a';
      ctx.beginPath(); ctx.moveTo(x - 34, GROUND_Y - 40); ctx.lineTo(x, GROUND_Y - 190); ctx.lineTo(x + 34, GROUND_Y - 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#26491f';
      ctx.beginPath(); ctx.moveTo(x - 26, GROUND_Y - 100); ctx.lineTo(x, GROUND_Y - 210); ctx.lineTo(x + 26, GROUND_Y - 100); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d4030';
      ctx.fillRect(x - 6, GROUND_Y - 44, 12, 44);
    }
  }
}

// --- the turkey ------------------------------------------------------------
export function drawTurkey(ctx, tk, t) {
  if (tk.invulnerable > 0 && Math.floor(t * 14) % 2 === 0) return; // blink while protected
  const x = tk.x + tk.w / 2;
  const y = tk.y + tk.h;
  const duck = tk.ducking && tk.grounded;
  const tilt = tk.stumble > 0 ? Math.sin(t * 30) * 0.12 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const legSwing = tk.grounded ? Math.sin(tk.runPhase) * 12 : 4;
  // Legs.
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-6 + legSwing, 0); ctx.moveTo(6, -14); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Tail fan.
  const fan = duck ? 0.5 : 1;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.fillStyle = i === 0 ? '#8a5a2b' : '#6e4520';
    ctx.beginPath(); ctx.ellipse(-26, -34 * fan, 9, 30 * fan, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath(); ctx.ellipse(-26, -52 * fan, 4, 10 * fan, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, 0, -30, 30, 26);
  ctx.fillStyle = '#8d5a2e';
  ellipse(ctx, 2, -34, 24, 20);
  // Wing.
  ctx.fillStyle = '#5d3817';
  ctx.beginPath(); ctx.ellipse(-2, -30, 16, 11, -0.5 + Math.sin(tk.runPhase) * 0.08, 0, Math.PI * 2); ctx.fill();
  // Head + beak + wattle.
  const hy = duck ? -44 : -58;
  ctx.fillStyle = '#a86a35';
  ctx.beginPath(); ctx.arc(24, hy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.moveTo(34, hy - 2); ctx.lineTo(48, hy + 3); ctx.lineTo(34, hy + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath(); ctx.ellipse(30, hy + 10, 4, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(27, hy - 4, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- the farmer ------------------------------------------------------------
export function drawFarmer(ctx, f, turkeyX, t) {
  const x = turkeyX - f.gap + f.w / 2;
  const y = GROUND_Y;
  const stride = Math.sin(f.stride) * 10;
  ctx.save();
  ctx.translate(x, y);
  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(-8 + stride, 0); ctx.moveTo(8, -46); ctx.lineTo(8 - stride, 0); ctx.stroke();
  // Body: plaid shirt + overalls.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -20, -84, 40, 42, 8); ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  roundRect(ctx, -20, -58, 40, 20, 6); ctx.fill();
  // Arms reaching forward, one holding a pitchfork.
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(12, -76); ctx.lineTo(30, -62); ctx.stroke();
  ctx.strokeStyle = '#8a6a3f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(30, -96); ctx.lineTo(30, -44); ctx.stroke();
  ctx.strokeStyle = '#c0c0c0'; ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(30 + dx, -96); ctx.lineTo(30 + dx, -110); ctx.stroke(); }
  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -94, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a521';
  ctx.beginPath(); ctx.ellipse(0, -102, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11, -118, 22, 16);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(5, -96, 2.5, 0, Math.PI * 2); ctx.fill();
  // Shout bubble.
  if (f.shouting > 0) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -74, -168, 150, 34, 10); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COME BACK HERE!', 1, -146);
  }
  ctx.restore();
}

// --- obstacles & pickups ----------------------------------------------------
function drawObstacle(ctx, o) {
  const x = o.x, y = o.y, w = o.w, h = o.h;
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6a3f';
    ctx.fillRect(x, y, 7, h); ctx.fillRect(x + w - 7, y, 7, h);
    ctx.fillRect(x, y + 8, w, 7); ctx.fillRect(x, y + 30, w, 7);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#d9a521';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8892a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (o.kind === 'knife' || o.kind === 'stuckknife') {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    if (o.kind === 'stuckknife') ctx.rotate(0.5);
    ctx.fillStyle = '#d7dde3';
    ctx.beginPath(); ctx.moveTo(-w / 2, -4); ctx.lineTo(w / 2 - 10, -8); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 10, 8); ctx.lineTo(-w / 2, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d4030';
    ctx.fillRect(-w / 2 - 8, -5, 12, 10);
    ctx.restore();
  } else if (o.kind === 'dropknife') {
    ctx.fillStyle = '#d7dde3';
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x + 8, y + h - 12); ctx.lineTo(x, y + h); ctx.lineTo(x - 8, y + h - 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d4030';
    ctx.fillRect(x - 7, y - 14, 14, 14);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#3d3d3d';
    roundRect(ctx, x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    roundRect(ctx, x + 10, y + 34, w - 20, h - 46, 6); ctx.fill();
    ctx.fillStyle = '#ffd23c';
    roundRect(ctx, x + 18, y + 42, w - 36, h - 58, 4); ctx.fill();
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(x + 12, y + 12, w - 24, 8);
    ctx.fillStyle = '#ff5a1a';
    ctx.beginPath(); ctx.arc(x + w / 2, y - 6, 8 + Math.sin(Date.now() * 0.01) * 2, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'pumpkin') {
    ctx.fillStyle = '#e07830';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b85a1e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 4, h / 2 - 2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4e7d2e';
    ctx.fillRect(x + w / 2 - 3, y - 6, 6, 10);
  }
}

function drawPickup(ctx, p, t) {
  const bob = Math.sin(t * 4 + p.x * 0.02) * 4;
  const x = p.x + p.w / 2, y = p.y + p.h / 2 + bob;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#e8b93b';
    ctx.beginPath(); ctx.ellipse(x, y, 9, 15, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c99a2a'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - 5, y + i * 7); ctx.lineTo(x + 5, y + i * 7 - 3); ctx.stroke(); }
    ctx.fillStyle = '#6aa84f';
    ctx.beginPath(); ctx.moveTo(x - 8, y + 8); ctx.lineTo(x - 14, y + 18); ctx.lineTo(x - 2, y + 12); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.ellipse(x, y, 7, 13, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x + 8, y + 20); ctx.stroke();
  } else {
    ctx.fillStyle = '#c96f2e';
    ctx.beginPath(); ctx.moveTo(x - 13, y + 8); ctx.lineTo(x + 13, y + 8); ctx.lineTo(x + 8, y - 8); ctx.lineTo(x - 8, y - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath(); ctx.moveTo(x - 13, y + 8); ctx.lineTo(x + 13, y + 8); ctx.lineTo(x + 8, y + 2); ctx.lineTo(x - 8, y + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a2f23';
    ctx.beginPath(); ctx.arc(x, y - 2, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

// --- HUD & screens ----------------------------------------------------------
function drawHUD(ctx, s) {
  ctx.textAlign = 'left';
  // Score.
  ctx.fillStyle = 'rgba(30,20,8,0.55)';
  roundRect(ctx, 18, 16, 250, 54, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('SCORE ' + s.score, 32, 50);
  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 296 + i * 36, hy = 43;
    ctx.fillStyle = i < s.hearts ? '#e23c2e' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 6, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Distance to freedom, centre.
  ctx.fillStyle = 'rgba(30,20,8,0.55)';
  roundRect(ctx, 470, 16, 340, 54, 12); ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Math.max(0, Math.ceil(s.escapeLeft)) + ' m to freedom', 640, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(490, 58, 300, 5);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(490, 58, 300 * (1 - s.escapeLeft / 1500), 5);
  // Stage + farmer meter, right.
  ctx.fillStyle = 'rgba(30,20,8,0.55)';
  roundRect(ctx, 1010, 16, 252, 54, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(typeof s.stage === 'string' ? s.stage : s.stage.name, 1024, 40);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = s.gap < 130 ? '#ff6b5e' : '#ffd23c';
  ctx.fillText('FARMER ' + Math.round(s.gap) + ' px', 1024, 62);
  ctx.textAlign = 'left';
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 260);
  ctx.fillStyle = '#fff';
  ctx.font = '26px sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, 320 + i * 40));
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('Press R or Enter to play again', W / 2, 320 + lines.length * 40 + 30);
  ctx.textAlign = 'left';
}

export function render(ctx, s, t) {
  const stage = s.stage;
  drawSky(ctx, stage, t);
  drawStageProps(ctx, stage, s.distance, t);
  drawHills(ctx, stage, s.distance);
  // Falling-knife warning markers.
  for (const o of s.world.obstacles) {
    if (o.kind === 'dropknife') {
      ctx.fillStyle = 'rgba(210,40,30,0.75)';
      ctx.beginPath(); ctx.ellipse(o.targetX, GROUND_Y + 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', o.targetX, GROUND_Y - 40 - Math.sin(t * 10) * 6);
      ctx.textAlign = 'left';
    }
  }
  // Ambient leaves behind the actors.
  for (const l of s.world.leaves) {
    ctx.fillStyle = 'rgba(200,120,40,0.8)';
    ctx.beginPath(); ctx.ellipse(l.x, l.y, l.size, l.size * 0.6, l.phase, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of s.world.pickups) drawPickup(ctx, p, t);
  for (const o of s.world.obstacles) drawObstacle(ctx, o);
  drawFarmer(ctx, s.farmer, s.turkey.x, t);
  drawTurkey(ctx, s.turkey, t);
  // Particles on top.
  for (const pt of s.world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (s.phase === 'playing' || s.phase === 'paused') drawHUD(ctx, s);
  if (s.phase === 'title') {
    ctx.fillStyle = 'rgba(20,12,4,0.35)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText('TURKEY RUN', W / 2, 200);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Thanksgiving Escape', W / 2, 250);
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer is coming. The oven is hot. Run, turkey, run!', W / 2, 300);
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('ENTER or CLICK to start  ·  SPACE jump  ·  ↓ duck  ·  P pause  ·  M sound', W / 2, 420);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Dodge fences, hay and carving knives. Grab corn, feathers and pie.', W / 2, 460);
    ctx.fillText('Reach the forest gate 1500 m away before the farmer catches you.', W / 2, 490);
    if (s.best > 0) {
      ctx.fillStyle = '#ffe27a';
      ctx.fillText('Best score: ' + s.best, W / 2, 540);
    }
    ctx.textAlign = 'left';
  } else if (s.phase === 'paused') {
    overlay(ctx, 'PAUSED', ['Take a breath. The farmer waits for no turkey.'], '#ffd23c');
  } else if (s.phase === 'caught') {
    overlay(ctx, 'CAUGHT!', ['Score ' + s.score + '  ·  ' + Math.floor(s.distance) + ' m run', 'The farmer serves you for dinner.'], '#ff6b5e');
  } else if (s.phase === 'escaped') {
    overlay(ctx, 'ESCAPED!', ['Score ' + s.score + '  ·  1500 m run', 'You made it to the forest. Happy Thanksgiving, turkey!'], '#7fb069');
  }
}

export { STAGES };
