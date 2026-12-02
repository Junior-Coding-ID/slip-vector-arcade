// render.js — the whole world on one canvas, flat paper-cut style.
// No shadowBlur, no additive blending, no glow: two flat tones plus an
// ink outline per shape. Background parallax stays darker and less
// saturated than anything functional.
import { W, H, COL, BULLET, ENEMIES } from './config.js';
import { pulseRadius } from './pulse.js';
import { sparkColor } from './fx.js';

export function drawBackground(ctx, t) {
  ctx.fillStyle = COL.ink;
  ctx.fillRect(0, 0, W, H);
  // Deep trench bands, darker than any functional element.
  ctx.fillStyle = COL.ink3;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 640 + Math.sin(x * 0.004 + t * 0.1) * 26);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COL.ink2;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 700);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 700 + Math.sin(x * 0.006 - t * 0.07) * 20);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Drifting paper motes, dim.
  ctx.fillStyle = '#274A6B';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + t * 6) % (W + 40) - 20;
    const y = (i * 97) % H;
    ctx.fillRect(x, y, 3, 3);
  }
}

function outline(ctx) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = COL.ink;
  ctx.stroke();
}

export function drawShip(ctx, s) {
  const p = s.player;
  // Ripple ribbon trail (paper tail, fades over 1.2s).
  for (const r of s.trail) {
    const k = r.life / r.maxLife;
    ctx.globalAlpha = k * 0.5;
    ctx.fillStyle = COL.cream;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 3 + (1 - k) * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (p.invuln > 0 && Math.floor(s.time * 12) % 2 === 0) return; // blink
  // Kite hull, cream, ink outline.
  ctx.fillStyle = COL.cream;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 18);
  ctx.lineTo(p.x + 13, p.y + 12);
  ctx.lineTo(p.x, p.y + 5);
  ctx.lineTo(p.x - 13, p.y + 12);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
  // Fold line.
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 18);
  ctx.lineTo(p.x, p.y + 5);
  ctx.strokeStyle = COL.boneDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Hitbox dot + graze ring, always visible.
  ctx.fillStyle = COL.cream;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COL.aqua;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEnemyBullet(ctx, b) {
  // Coral droplet with ink outline, drawn radius 7.
  // 'pellet': a bullet the Vault Pulse turned into amber (cash-out shot).
  ctx.fillStyle = b.kind === 'pellet' ? COL.amber : COL.coral;
  ctx.beginPath();
  ctx.arc(b.x, b.y, BULLET.drawRadius, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = COL.cream;
  ctx.beginPath();
  ctx.arc(b.x - 2, b.y - 2, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawShot(ctx, sh) {
  ctx.fillStyle = COL.cream;
  ctx.beginPath();
  ctx.arc(sh.x, sh.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawEnemies(ctx, s) {
  for (const e of s.enemies) {
    const flash = e.flash > 0;
    const body = flash ? COL.cream : COL.bone;
    const dark = flash ? COL.cream : COL.boneDark;
    ctx.save();
    ctx.translate(e.x, e.y);
    switch (e.kind) {
      case 'drifter': {
        // Jelly bell + 3 tendrils.
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, -4, 20, Math.PI, 0);
        ctx.lineTo(20, 8);
        ctx.lineTo(-20, 8);
        ctx.closePath();
        ctx.fill();
        outline(ctx);
        ctx.strokeStyle = body;
        ctx.lineWidth = 3;
        for (const ox of [-12, 0, 12]) {
          ctx.beginPath();
          ctx.moveTo(ox, 8);
          ctx.quadraticCurveTo(ox + Math.sin(e.t * 3 + ox) * 6, 26, ox, 34 + (e.tele > 0 ? 10 : 0));
          ctx.stroke();
        }
        break;
      }
      case 'sprinter': {
        // Razor arrowhead: points down while entering, along the dash after.
        ctx.rotate(e.state === 'enter' ? Math.PI / 2 : Math.atan2(e.dashVy, e.dashVx));
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-14, -10);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-14, 10);
        ctx.closePath();
        ctx.fill();
        outline(ctx);
        break;
      }
      case 'bloom': {
        // Six spinning petals.
        ctx.rotate(e.angle);
        ctx.fillStyle = body;
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.ellipse(20, 0, 16, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.rotate(-e.angle);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        outline(ctx);
        if (e.tele > 0) {
          ctx.strokeStyle = COL.coral;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 40 + (0.7 - e.tele) * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'weaver': {
        // Diamond spindle, two threads.
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(14, 0);
        ctx.lineTo(0, 20);
        ctx.lineTo(-14, 0);
        ctx.closePath();
        ctx.fill();
        outline(ctx);
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        if (e.tele > 0) {
          ctx.strokeStyle = COL.coral;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(s.player.x - e.x, s.player.y - e.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
      }
      case 'sweeper': {
        // Wide manta.
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(-60, 0);
        ctx.quadraticCurveTo(-30, -26, 0, -10);
        ctx.quadraticCurveTo(30, -26, 60, 0);
        ctx.quadraticCurveTo(30, 16, 0, 10);
        ctx.quadraticCurveTo(-30, 16, -60, 0);
        ctx.closePath();
        ctx.fill();
        outline(ctx);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(0, -4, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'leech': {
        // Spiked orb.
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        outline(ctx);
        ctx.strokeStyle = body;
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + e.t;
          const len = e.tele > 0 ? 16 : 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
          ctx.lineTo(Math.cos(a) * (18 + len), Math.sin(a) * (18 + len));
          ctx.stroke();
        }
        break;
      }
      case 'aegis': {
        // Stone disc + rotating shield arc with a gap.
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(0, 0, 70, 0, Math.PI * 2);
        ctx.fill();
        outline(ctx);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, 0, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = e.tele > 0 ? COL.coral : COL.cream;
        ctx.lineWidth = e.tele > 0 ? 7 : 5;
        ctx.beginPath();
        ctx.arc(0, 0, 84, e.gapAngle + Math.PI / 3, e.gapAngle + Math.PI * 2 - Math.PI / 3);
        ctx.stroke();
        // Gap marker: two small cream ticks at the gap edges.
        ctx.fillStyle = COL.cream;
        for (const ga of [e.gapAngle - Math.PI / 3, e.gapAngle + Math.PI / 3]) {
          ctx.beginPath();
          ctx.arc(Math.cos(ga) * 84, Math.sin(ga) * 84, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        // HP pips.
        ctx.fillStyle = COL.coral;
        const pips = Math.ceil((e.hp / ENEMIES.aegis.hp) * 12);
        for (let i = 0; i < pips; i++) {
          ctx.fillRect(-54 + i * 9.5, 82, 7, 5);
        }
        break;
      }
      default:
        break;
    }
    ctx.restore();
    // Telegraphs drawn in world space.
    if (e.kind === 'sprinter' && e.teleKind === 'dash' && e.tele > 0) {
      ctx.strokeStyle = COL.coral;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.dashVx * 1.1, e.y + e.dashVy * 1.1);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (e.kind === 'sweeper' && e.tele > 0) {
      const k = 1 - e.tele / 1.0;
      ctx.strokeStyle = COL.coral;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.globalAlpha = 0.4 + 0.6 * k;
      ctx.beginPath();
      ctx.moveTo(e.x - 60, e.y + 24);
      ctx.lineTo(e.x + 60, e.y + 24);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = COL.coral;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 34);
      ctx.lineTo(e.x - 8, e.y + 48);
      ctx.lineTo(e.x + 8, e.y + 48);
      ctx.closePath();
      ctx.fill();
    }
    if (e.kind === 'drifter' && e.tele > 0) {
      ctx.strokeStyle = COL.coral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 30, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawTether(ctx, s) {
  // Aqua tether to the nearest enemy bullet inside the graze ring.
  const p = s.player;
  let best = null;
  let bestD = 30 * 30;
  for (const b of s.bullets) {
    const dx = b.x - p.x;
    const dy = b.y - p.y;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      best = b;
    }
  }
  if (!best) return;
  ctx.strokeStyle = COL.aqua;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(best.x, best.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawFx(ctx, s) {
  for (const p of s.fx) {
    const k = p.life / p.maxLife;
    if (p.kind === 'ring') {
      ctx.globalAlpha = k;
      ctx.strokeStyle = COL.cream;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.maxR * (1 - k * 0.4), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = k;
      ctx.fillStyle = sparkColor(p.tier);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = k;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.globalAlpha = 1;
    }
  }
  for (const t of s.texts) {
    const k = t.life / t.maxLife;
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.fillStyle = t.big ? COL.amber : COL.aqua;
    ctx.font = t.big ? '700 40px sans-serif' : '700 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.text, t.x, t.y);
    ctx.globalAlpha = 1;
  }
}

export function drawPulse(ctx, s) {
  if (s.pulse.active) {
    ctx.strokeStyle = COL.cream;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(s.player.x, s.player.y, s.pulse.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COL.cream;
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    ctx.arc(s.player.x, s.player.y, s.pulse.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Dashed preview ring while the bank can cash out.
  if (s.mode === 'playing' && s.bank >= 500 && !s.pulse.active) {
    const r = pulseRadius(s.bank);
    ctx.strokeStyle = COL.cream;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(s.time * 6);
    ctx.beginPath();
    ctx.arc(s.player.x, s.player.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
}

export function drawWorld(ctx, s) {
  drawBackground(ctx, s.time);
  for (const b of s.bullets) drawEnemyBullet(ctx, b);
  for (const sh of s.shots) drawShot(ctx, sh);
  drawEnemies(ctx, s);
  drawPulse(ctx, s);
  drawShip(ctx, s);
  drawTether(ctx, s);
  drawFx(ctx, s);
}
