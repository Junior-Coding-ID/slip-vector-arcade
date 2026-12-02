// enemies.js — the seven enemy kinds, each with its own silhouette,
// movement and coral telegraph before it fires.
// Drifter: slow sine jelly-bell, one aimed shot (tendrils swell 0.4s).
// Sprinter: dashed-line telegraph 0.6s, straight dash, 5-bullet fan.
// Bloom Caster: spinning 6-petal anemone, spiral bullet rings.
// Weaver: diamond spindle, thread bullet that splits in two after 0.6s.
// Sweeper: wide manta, a bullet wall with one 90px gap (ribbon 1.0s).
// Leech Orb: spiked hunter that chases, faster inside 200px.
// Aegis Core: 140px stone disc, HP 60, rotating 240-degree shield with
// a 120-degree gap — only the gap takes damage.
import { W, H, ENEMIES, COL, speedMul, intervalMul } from './config.js';
import { spawnEnemyBullet } from './bullets.js';
import { damageEnemy } from './pulse.js';
import { hitPlayer } from './player.js';
import { addKillScore } from './score.js';
import { addBurst } from './fx.js';

export function spawnEnemy(s, kind, x, y, rng) {
  const def = ENEMIES[kind];
  const e = {
    kind, x, y: y ?? -50, r: def.r, hp: def.hp,
    t: 0, fireT: 1 + (rng ? rng() : Math.random()) * 1.5,
    tele: 0, teleKind: '', state: 'enter',
    baseX: x ?? 120 + Math.random() * (W - 240),
    dir: Math.random() < 0.5 ? -1 : 1,
    angle: 0, gapAngle: Math.random() * Math.PI * 2,
    flash: 0, dead: false, retreating: false,
    dashVx: 0, dashVy: 0, wallDone: false,
    chased: false, splitDone: false,
  };
  if (kind === 'sweeper') {
    e.x = e.dir > 0 ? -80 : W + 80;
    e.y = 150 + Math.random() * 160;
  }
  if (kind === 'aegis') {
    e.x = W / 2;
    e.y = -90;
  }
  if (kind === 'bloom') e.y = -60;
  s.enemies.push(e);
  return e;
}

function aimAt(s, e, speed) {
  const dx = s.player.x - e.x;
  const dy = s.player.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  return { vx: (dx / d) * speed, vy: (dy / d) * speed };
}

function ringBurst(s, e, n, speed, offset = 0) {
  for (let i = 0; i < n; i++) {
    const a = offset + (i / n) * Math.PI * 2;
    spawnEnemyBullet(s, e.x, e.y, Math.cos(a) * speed, Math.sin(a) * speed);
  }
}

export function updateEnemies(s, dt) {
  const sm = speedMul(s.wave);
  const im = intervalMul(s.wave);
  for (const e of s.enemies) {
    e.t += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.retreating) {
      e.y -= 220 * dt;
      if (e.y < -90) e.dead = true;
      continue;
    }
    switch (e.kind) {
      case 'drifter': {
        e.y += 42 * sm * dt;
        e.x = e.baseX + Math.sin(e.t * 1.2) * 44;
        e.fireT -= dt;
        if (e.fireT <= 0.4 && e.tele <= 0 && e.fireT > 0) e.tele = 0.4;
        if (e.fireT <= 0) {
          const v = aimAt(s, e, 210 * sm);
          spawnEnemyBullet(s, e.x, e.y + 10, v.vx, v.vy);
          e.fireT = (1.8 + Math.random() * 0.8) * im;
          e.tele = 0;
        }
        if (e.y > H + 60) e.dead = true;
        break;
      }
      case 'sprinter': {
        if (e.state === 'enter') {
          e.y += 260 * dt;
          if (e.y >= 130) {
            e.state = 'aim';
            e.tele = 0.6;
            e.teleKind = 'dash';
            e.dashVx = e.dir * 560 * sm;
            e.dashVy = 60;
          }
        } else if (e.state === 'aim') {
          e.tele -= dt;
          if (e.tele <= 0) {
            e.state = 'dash';
            e.teleKind = '';
          }
        } else if (e.state === 'dash') {
          e.x += e.dashVx * dt;
          e.y += e.dashVy * dt;
          if (e.x < 30 || e.x > W - 30 || e.y > H - 30) {
            // fan of 5 at the end of the run
            const base = Math.atan2(s.player.y - e.y, s.player.x - e.x);
            for (let i = -2; i <= 2; i++) {
              const a = base + i * 0.28;
              spawnEnemyBullet(s, e.x, e.y, Math.cos(a) * 230 * sm, Math.sin(a) * 230 * sm);
            }
            e.dead = true;
          }
        }
        break;
      }
      case 'bloom': {
        if (e.y < 170) e.y += 90 * dt;
        else e.y = 170 + Math.sin(e.t * 0.7) * 18;
        e.angle += dt * 1.4;
        e.fireT -= dt;
        if (e.fireT <= 0.7 && e.tele <= 0 && e.fireT > 0) e.tele = 0.7;
        if (e.fireT <= 0) {
          ringBurst(s, e, 10, 150 * sm, e.angle);
          e.fireT = 1.15 * im;
          e.tele = 0;
        }
        break;
      }
      case 'weaver': {
        e.y += 55 * sm * dt;
        e.x = e.baseX + Math.sin(e.t * 1.6) * 60;
        e.fireT -= dt;
        if (e.fireT <= 0.5 && e.tele <= 0 && e.fireT > 0) e.tele = 0.5;
        if (e.fireT <= 0) {
          const v = aimAt(s, e, 150 * sm);
          spawnEnemyBullet(s, e.x, e.y, v.vx, v.vy, 'thread');
          e.fireT = (2.0 + Math.random() * 0.6) * im;
          e.tele = 0;
        }
        if (e.y > H + 60) e.dead = true;
        break;
      }
      case 'sweeper': {
        e.x += e.dir * 95 * sm * dt;
        if (!e.wallDone && ((e.dir > 0 && e.x > W * 0.4) || (e.dir < 0 && e.x < W * 0.6))) {
          if (e.tele <= 0) e.tele = 1.0;
          e.tele -= dt;
          if (e.tele <= 0) {
            e.wallDone = true;
            const gapX = 120 + Math.random() * (W - 240);
            for (let x = 30; x < W - 20; x += 46) {
              if (Math.abs(x - gapX) < 45) continue;
              spawnEnemyBullet(s, x, e.y + 24, 0, 175 * sm);
            }
          }
        } else if (e.tele > 0) {
          e.tele -= dt;
        }
        if (e.x < -120 || e.x > W + 120) e.dead = true;
        break;
      }
      case 'leech': {
        const dx = s.player.x - e.x;
        const dy = s.player.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        const close = d < 200;
        if (close && !e.chased) {
          e.chased = true;
          e.tele = 0.5;
        }
        if (e.tele > 0) e.tele -= dt;
        const sp = (close ? 260 : 140) * sm;
        e.x += (dx / d) * sp * dt;
        e.y += (dy / d) * sp * dt;
        break;
      }
      case 'aegis': {
        if (e.y < 170) {
          e.y += 70 * dt;
        } else {
          e.y = 170 + Math.sin(e.t * 0.5) * 12;
          e.gapAngle += dt * 0.5;
          e.fireT -= dt;
          if (e.fireT <= 0.8 && e.tele <= 0 && e.fireT > 0) e.tele = 0.8;
          if (e.fireT <= 0) {
            ringBurst(s, e, 14, 165 * sm, e.t);
            const v = aimAt(s, e, 250 * sm);
            for (const da of [-0.22, 0, 0.22]) {
              const base = Math.atan2(v.vy, v.vx);
              spawnEnemyBullet(s, e.x, e.y, Math.cos(base + da) * 250 * sm, Math.sin(base + da) * 250 * sm);
            }
            e.fireT = 3.0 * im;
            e.tele = 0;
          }
        }
        break;
      }
      default:
        break;
    }
  }
  s.enemies = s.enemies.filter((e) => !e.dead);
}

// Player shots vs enemies. Aegis shield blocks shots outside its gap.
export function resolveShots(s) {
  for (const sh of s.shots) {
    if (sh.dead) continue;
    for (const e of s.enemies) {
      if (e.dead) continue;
      const dx = sh.x - e.x;
      const dy = sh.y - e.y;
      const rr = e.r + sh.r;
      if (dx * dx + dy * dy > rr * rr) continue;
      if (e.kind === 'aegis' && e.y < 400) {
        const ang = Math.atan2(dy, dx);
        let diff = Math.abs(ang - e.gapAngle) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff > Math.PI / 3) {
          // shield blocks the shot
          sh.dead = true;
          addBurst(s, sh.x, sh.y, COL.bone, 3);
          break;
        }
      }
      sh.dead = true;
      if (damageEnemy(s, e, 1)) {
        addKillScore(s, e.kind);
        addBurst(s, e.x, e.y, e.kind === 'aegis' ? COL.amber : COL.bone, e.kind === 'aegis' ? 26 : 12);
      }
      break;
    }
  }
}

// Enemy bodies vs the ship: contact is a hit.
export function resolveBodyHits(s) {
  const p = s.player;
  if (p.invuln > 0) return;
  for (const e of s.enemies) {
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const rr = e.r * 0.7 + 6;
    if (dx * dx + dy * dy <= rr * rr) {
      hitPlayer(s);
      return;
    }
  }
}
