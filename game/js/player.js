// player.js — ship movement and auto-fire.
// Mouse: the ship chases the cursor (max 520 px/s). Keys: 420 px/s.
// SHIFT slows to 40% for fine slips. Fire is automatic, 8 shots/s at
// the nearest living enemy.
import { W, H, PLAYER } from './config.js';
import { spawnPlayerShot } from './bullets.js';
import { addRipple } from './fx.js';

export function updatePlayer(s, dt, input) {
  const p = s.player;
  if (p.invuln > 0) p.invuln -= dt;
  const slow = input.keys.has('slow') ? PLAYER.slowMul : 1;

  let mx = 0;
  let my = 0;
  if (input.keys.has('left')) mx -= 1;
  if (input.keys.has('right')) mx += 1;
  if (input.keys.has('up')) my -= 1;
  if (input.keys.has('down')) my += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    p.x += (mx / len) * PLAYER.keySpeed * slow * dt;
    p.y += (my / len) * PLAYER.keySpeed * slow * dt;
  } else if (input.mouse.active) {
    const dx = input.mouse.x - p.x;
    const dy = input.mouse.y - p.y;
    const d = Math.hypot(dx, dy);
    const maxStep = PLAYER.mouseSpeed * slow * dt;
    if (d > 2) {
      const step = Math.min(d, maxStep);
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
    }
  }
  p.x = Math.max(14, Math.min(W - 14, p.x));
  p.y = Math.max(14, Math.min(H - 14, p.y));

  if (Math.random() < dt * 20) addRipple(s, p.x, p.y + 16);

  // Auto-fire at the nearest enemy.
  p.fireTimer -= dt;
  if (p.fireTimer <= 0 && s.enemies.length > 0) {
    let best = null;
    let bestD = 1e18;
    for (const e of s.enemies) {
      if (e.dead) continue;
      const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (best) {
      const dx = best.x - p.x;
      const dy = best.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      spawnPlayerShot(
        s, p.x, p.y - 12,
        (dx / d) * PLAYER.bulletSpeed, (dy / d) * PLAYER.bulletSpeed,
      );
      p.fireTimer = 1 / PLAYER.fireRate;
    }
  }
}

// A hit: lose a life, burn the bank, reset the streak, wash nearby
// bullets away ("tide wash"), 2.0s of invulnerability.
export function hitPlayer(s) {
  const p = s.player;
  if (p.invuln > 0 || s.mode !== 'playing') return;
  s.lives -= 1;
  s.burnedTotal += Math.floor(s.bank);
  s.bank = 0;
  s.streak.count = 0;
  s.streak.mult = 1;
  p.invuln = PLAYER.invulnTime;
  for (const b of s.bullets) {
    const dx = b.x - p.x;
    const dy = b.y - p.y;
    if (dx * dx + dy * dy <= 120 * 120) {
      b.dead = true;
      b.grazed = true;
    }
  }
  if (s.lives <= 0) {
    s.mode = 'gameover';
    s.newBest = s.score > s.hiScore;
    if (s.newBest) s.hiScore = s.score;
  }
}
