// bullets.js — enemy bullet and player shot pools (plain arrays, swap-remove).
import { W, H, BULLET } from './config.js';

// Enemy bullet kinds: 'orb' (plain), 'thread' (splits into two after 0.6s).
export function spawnEnemyBullet(s, x, y, vx, vy, kind = 'orb') {
  s.bullets.push({
    x, y, vx, vy, r: BULLET.radius, kind,
    age: 0, split: false, minGap: 1e9, prevGap: 1e9, grazed: false, dead: false,
  });
}

export function spawnPlayerShot(s, x, y, vx, vy) {
  s.shots.push({ x, y, vx, vy, r: 4, dead: false });
}

export function updateBullets(s, dt) {
  for (const b of s.bullets) {
    b.age += dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.kind === 'thread' && !b.split && b.age >= 0.6) {
      b.split = true;
      const sp = Math.hypot(b.vx, b.vy) || 140;
      const base = Math.atan2(b.vy, b.vx);
      for (const da of [-0.45, 0.45]) {
        spawnEnemyBullet(s, b.x, b.y, Math.cos(base + da) * sp, Math.sin(base + da) * sp);
      }
      b.dead = true;
    }
    if (b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) b.dead = true;
  }
  for (const sh of s.shots) {
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    if (sh.x < -20 || sh.x > W + 20 || sh.y < -20 || sh.y > H + 20) sh.dead = true;
  }
  sweepDead(s.bullets);
  sweepDead(s.shots);
}

export function sweepDead(arr) {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].dead) {
      arr[i] = arr[arr.length - 1];
      arr.pop();
    }
  }
}

// Remove every enemy bullet inside radius r of (x, y); returns how many.
// Pulse-cleared bullets never grant a graze.
export function clearBulletsInRadius(s, x, y, r) {
  let n = 0;
  for (const b of s.bullets) {
    const dx = b.x - x;
    const dy = b.y - y;
    if (dx * dx + dy * dy <= r * r) {
      b.dead = true;
      b.grazed = true; // mark so graze never awards for it
      n++;
    }
  }
  sweepDead(s.bullets);
  return n;
}
