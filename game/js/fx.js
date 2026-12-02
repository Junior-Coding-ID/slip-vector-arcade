// fx.js — particles, floating texts, ripple trail, pulse rings.
// Flat paper-cut shapes only: no shadowBlur, no additive blending.
import { COL } from './config.js';

export function addSparks(s, x, y, tier) {
  const n = tier === 3 ? 10 : tier === 2 ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 160;
    s.fx.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.45, maxLife: 0.45, size: 2 + Math.random() * 3, tier,
    });
  }
}

export function addFloatText(s, x, y, text, tier, big = false) {
  s.texts.push({ x, y, text, tier, life: 1.1, maxLife: 1.1, big });
}

export function addPulseRing(s, x, y, maxR) {
  s.fx.push({ kind: 'ring', x, y, life: 0.5, maxLife: 0.5, maxR });
}

export function addBurst(s, x, y, color, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 180;
    s.fx.push({
      kind: 'debris', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.6, maxLife: 0.6, size: 3 + Math.random() * 4, color,
    });
  }
}

export function addRipple(s, x, y) {
  s.trail.push({ x, y, life: 1.2, maxLife: 1.2 });
  if (s.trail.length > 40) s.trail.shift();
}

export function updateFx(s, dt) {
  for (const p of s.fx) {
    p.life -= dt;
    if (p.kind !== 'ring') {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
  }
  s.fx = s.fx.filter((p) => p.life > 0);
  for (const t of s.texts) {
    t.life -= dt;
    t.y -= 34 * dt;
  }
  s.texts = s.texts.filter((t) => t.life > 0);
  for (const r of s.trail) r.life -= dt;
  s.trail = s.trail.filter((r) => r.life > 0);
}

export function sparkColor(tier) {
  return tier === 3 ? COL.amber : COL.aqua;
}
