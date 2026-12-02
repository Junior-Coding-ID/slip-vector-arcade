// graze.js — the heart of SLIP VECTOR: slip close, bank the risk.
// gap = centre distance - ship radius (6) - bullet radius (5).
// Tier G3 gap <= 8, G2 <= 16, G1 <= 24. One award per bullet, at its
// closest approach: when the gap starts growing again, or the bullet
// leaves. B = 100 * G * M, M = min(8, 1 + floor(count / 3)) taken
// BEFORE the count increments. No graze while invulnerable.
import { GRAZE, PLAYER, BULLET } from './config.js';
import { addSparks, addFloatText } from './fx.js';

function tierForGap(gap) {
  if (gap <= GRAZE.g3) return 3;
  if (gap <= GRAZE.g2) return 2;
  return 1;
}

export function awardGraze(s, bullet) {
  if (bullet.grazed) return;
  bullet.grazed = true;
  const tier = tierForGap(bullet.minGap);
  const m = s.streak.mult;
  const pts = GRAZE.base * tier * m;
  s.bank += pts;
  s.streak.count += 1;
  s.streak.mult = Math.min(GRAZE.maxMult, 1 + Math.floor(s.streak.count / GRAZE.streakStep));
  s.streak.lastGrazeAt = s.time;
  s.grazeTotal += 1;
  if (tier > s.bestGraze) s.bestGraze = tier;
  if (s.streak.count > s.bestStreak) s.bestStreak = s.streak.count;
  addSparks(s, bullet.x, bullet.y, tier);
  addFloatText(s, s.player.x, s.player.y - 34, `+${pts} GRAZE x${m}`, tier);
}

export function updateGraze(s) {
  const p = s.player;
  for (const b of s.bullets) {
    if (b.grazed || b.dead) continue;
    const dx = b.x - p.x;
    const dy = b.y - p.y;
    const gap = Math.hypot(dx, dy) - PLAYER.radius - BULLET.radius;
    if (gap < b.minGap) b.minGap = gap;
    // Closest approach passed: the gap is opening again.
    if (b.minGap <= GRAZE.zone && gap > b.minGap + 0.5) {
      if (p.invuln <= 0) awardGraze(s, b);
      else b.grazed = true;
    }
    b.prevGap = gap;
  }
}

// A bullet that leaves the screen un-grazed still pays if it came close.
export function settleLeavingBullets(s) {
  for (const b of s.bullets) {
    if (!b.grazed && b.dead && b.minGap <= GRAZE.zone && s.player.invuln <= 0) {
      awardGraze(s, b);
    }
  }
}

// Anti-turtling: one rule only, DECAY. No graze for 2.0s -> bank melts
// 8%/s and the streak count falls 3/s.
export function updateDecay(s, dt) {
  const idle = s.time - s.streak.lastGrazeAt;
  const decaying = s.mode === 'playing' && idle >= GRAZE.decayDelay && (s.bank > 0 || s.streak.count > 0);
  s.decaying = decaying;
  if (!decaying) return;
  if (s.bank > 0) {
    s.bank *= Math.pow(1 - GRAZE.decayRate, dt);
    if (s.bank < 1) s.bank = 0;
  }
  if (s.streak.count > 0) {
    s.streak.count = Math.max(0, s.streak.count - GRAZE.countDecay * dt);
    s.streak.mult = Math.min(GRAZE.maxMult, 1 + Math.floor(s.streak.count / GRAZE.streakStep));
  }
}
