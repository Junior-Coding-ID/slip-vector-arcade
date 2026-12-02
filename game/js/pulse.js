// pulse.js — the Vault Pulse. SPACE cashes the bank out: score += bank,
// bank = 0, streak resets to x1 (that is the cost). The pulse clears
// coral bullets inside its radius and hurts enemies inside it.
import { PULSE } from './config.js';
import { clearBulletsInRadius } from './bullets.js';
import { addFloatText, addPulseRing } from './fx.js';

export function pulseRadius(bank) {
  return PULSE.baseRadius + PULSE.radiusPerBank * Math.min(1, bank / PULSE.radiusDivisor);
}

export function pulseReady(s) {
  return s.bank >= PULSE.minBank && s.pulse.cooldown <= 0;
}

export function tryPulse(s) {
  if (s.mode !== 'playing' || !pulseReady(s)) return false;
  const bank = Math.floor(s.bank);
  const r = pulseRadius(s.bank);
  s.score += bank;
  s.bankedTotal += bank;
  s.bank = 0;
  s.streak.count = 0;
  s.streak.mult = 1;
  s.pulse.active = true;
  s.pulse.t = 0;
  s.pulse.r = 0;
  s.pulse.maxR = r;
  s.pulse.cooldown = PULSE.cooldown;
  clearBulletsInRadius(s, s.player.x, s.player.y, r);
  for (const e of s.enemies) {
    const dx = e.x - s.player.x;
    const dy = e.y - s.player.y;
    if (Math.hypot(dx, dy) <= r + e.r) damageEnemy(s, e, PULSE.damage);
  }
  addPulseRing(s, s.player.x, s.player.y, r);
  addFloatText(s, s.player.x, s.player.y - 60, `+${bank} BANKED`, 3, true);
  return true;
}

// Shared by player shots and the pulse; returns true if the enemy died.
export function damageEnemy(s, e, dmg) {
  if (e.dead) return false;
  e.hp -= dmg;
  e.flash = 0.08;
  if (e.hp <= 0) {
    e.dead = true;
    return true;
  }
  return false;
}

export function updatePulse(s, dt) {
  if (s.pulse.cooldown > 0) s.pulse.cooldown -= dt;
  if (!s.pulse.active) return;
  s.pulse.t += dt;
  const k = Math.min(1, s.pulse.t / PULSE.expandTime);
  s.pulse.r = s.pulse.maxR * k;
  if (k >= 1) s.pulse.active = false;
}
