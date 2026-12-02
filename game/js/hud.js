// hud.js — the mandatory HUD. Score top-centre (64px), HI SCORE below
// it (22px), lives top-left, WAVE + NAME under the lives, streak
// top-right ("x8", 80px amber, 8 pips, MAX badge), BANK bar bottom-centre
// (560x40, amber, 40px number) with the SPACE keycap beside it, and the
// decay warning only while the bank is melting.
import { W, H, COL } from './config.js';
import { fmt } from './score.js';
import { waveName } from './waves.js';
import { pulseReady, pulseRadius } from './pulse.js';

function drawShipIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = COL.cream;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(13, 12);
  ctx.lineTo(0, 5);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, s) {
  // Score, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = COL.cream;
  ctx.font = '700 64px sans-serif';
  ctx.fillText(fmt(s.score), W / 2, 16 + 52);
  ctx.font = '400 22px sans-serif';
  ctx.fillStyle = COL.cream;
  ctx.globalAlpha = 0.85;
  ctx.fillText(`HI SCORE ${fmt(Math.max(s.hiScore, s.score))}`, W / 2, 16 + 52 + 30);
  ctx.globalAlpha = 1;

  // Lives, top left.
  ctx.textAlign = 'left';
  for (let i = 0; i < s.lives; i++) {
    drawShipIcon(ctx, 24 + 18 + i * 36, 24 + 15, 1);
  }
  // Wave + name under the lives.
  ctx.font = '700 26px sans-serif';
  ctx.fillStyle = COL.cream;
  const label = s.endless
    ? `ENDLESS ${s.endlessCycle + 1}`
    : `WAVE ${String(s.wave).padStart(2, '0')} · ${waveName(s)}`;
  ctx.fillText(label, 24, 68 + 20);

  // Streak, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COL.amber;
  ctx.font = '700 80px sans-serif';
  ctx.fillText(`x${s.streak.mult}`, W - 24, 24 + 66);
  // 8 pips under the multiplier.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < s.streak.mult ? COL.amber : '#3A2F1A';
    ctx.beginPath();
    ctx.arc(W - 24 - i * 20 - 8, 24 + 66 + 18, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s.streak.mult >= 8) {
    ctx.fillStyle = COL.amber;
    ctx.font = '700 22px sans-serif';
    ctx.fillText('MAX', W - 24, 24 + 66 + 48);
  }

  // Bank bar, bottom centre.
  const barW = 560;
  const barH = 40;
  const barX = W / 2 - barW / 2;
  const barY = 730;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1B3A57';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = COL.amber;
  ctx.lineWidth = 3;
  ctx.strokeRect(barX, barY, barW, barH);
  const fillW = Math.min(1, s.bank / 8000) * barW;
  ctx.fillStyle = COL.amber;
  ctx.fillRect(barX, barY, fillW, barH);
  // Bulb grows with the bank.
  const bulbR = 10 + Math.min(1, s.bank / 8000) * 14;
  ctx.beginPath();
  ctx.arc(barX + barW / 2, barY - 14, bulbR, 0, Math.PI * 2);
  ctx.fillStyle = COL.amber;
  ctx.fill();
  // Bank number: ink on amber fill, cream on the empty dark bar.
  ctx.fillStyle = fillW > barW / 2 ? COL.ink : COL.cream;
  ctx.font = '700 40px sans-serif';
  ctx.fillText(fmt(s.bank), W / 2, barY + 33);
  ctx.fillStyle = COL.cream;
  ctx.font = '700 16px sans-serif';
  ctx.fillText('BANK', W / 2, barY - 34);

  // SPACE keycap, right of the bank bar.
  const kx = barX + barW + 16;
  const ky = barY;
  const ready = pulseReady(s);
  const pulseOn = ready && Math.floor(s.time * 4) % 2 === 0;
  ctx.fillStyle = pulseOn ? COL.amber : '#22384F';
  ctx.fillRect(kx, ky, 118, 40);
  ctx.strokeStyle = ready ? COL.amber : COL.cream;
  ctx.lineWidth = 2;
  ctx.strokeRect(kx, ky, 118, 40);
  ctx.fillStyle = pulseOn ? COL.ink : COL.cream;
  ctx.font = '700 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE', kx + 59, ky + 17);
  ctx.font = '400 14px sans-serif';
  ctx.fillText('CASH OUT', kx + 59, ky + 35);

  // Decay warning, only while melting.
  if (s.decaying) {
    ctx.fillStyle = COL.amber;
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('-8%/dtk', W / 2, barY - 58);
    ctx.strokeStyle = COL.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = barX; x < barX + barW; x += 16) {
      ctx.moveTo(x, barY + barH + 6);
      ctx.lineTo(x + 8, barY + barH + 14);
    }
    ctx.stroke();
  }

  // Wave banner.
  if (s.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, s.bannerT);
    ctx.fillStyle = COL.cream;
    ctx.font = '700 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.banner, W / 2, 330);
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, s) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COL.cream;
  ctx.font = '700 96px sans-serif';
  ctx.fillText('SLIP VECTOR', W / 2, 260);
  ctx.font = '400 34px sans-serif';
  ctx.fillText('TIDEWARD SKIMMER', W / 2, 312);
  ctx.font = '400 26px sans-serif';
  ctx.fillText('Selip dekat peluru = GRAZE · SPACE = cash out', W / 2, 420);
  ctx.font = '700 30px sans-serif';
  const blink = Math.floor(s.time * 2) % 2 === 0;
  if (blink) ctx.fillText('klik / tekan tombol apa pun', W / 2, 520);
  if (s.hiScore > 0) {
    ctx.font = '400 22px sans-serif';
    ctx.fillText(`HI SCORE ${fmt(s.hiScore)}`, W / 2, 580);
  }
}

export function drawGameOver(ctx, s) {
  // Dark layer over the frozen scene.
  ctx.fillStyle = 'rgba(13, 27, 42, 0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COL.coral;
  ctx.font = '700 84px sans-serif';
  ctx.fillText('SWEPT UNDER', W / 2, 190);
  ctx.fillStyle = COL.cream;
  ctx.font = '700 64px sans-serif';
  ctx.fillText(fmt(s.score), W / 2, 280);
  if (s.newBest) {
    ctx.fillStyle = COL.amber;
    ctx.font = '700 30px sans-serif';
    ctx.fillText('NEW BEST', W / 2, 326);
  }
  // Stats.
  const rows = [
    ['BEST GRAZE', s.bestGraze > 0 ? `G${s.bestGraze}` : '—'],
    ['BEST STREAK', `x${Math.max(1, s.bestStreak >= 21 ? 8 : 1 + Math.floor(s.bestStreak / 3))}  (${s.bestStreak} graze)`],
    ['TOTAL BANKED', fmt(s.bankedTotal)],
    ['BURNED', fmt(s.burnedTotal)],
    ['KILLS', String(s.kills)],
    ['TIME', `${Math.floor(s.playTime / 60)}:${String(Math.floor(s.playTime % 60)).padStart(2, '0')}`],
  ];
  ctx.font = '400 26px sans-serif';
  let y = 400;
  for (const [k, v] of rows) {
    ctx.fillStyle = COL.cream;
    ctx.globalAlpha = 0.75;
    ctx.textAlign = 'right';
    ctx.fillText(k, W / 2 - 20, y);
    ctx.globalAlpha = 1;
    ctx.fillStyle = COL.amber;
    ctx.textAlign = 'left';
    ctx.fillText(v, W / 2 + 20, y);
    y += 40;
  }
  ctx.fillStyle = COL.cream;
  ctx.font = '700 34px sans-serif';
  ctx.textAlign = 'center';
  const blink = Math.floor(s.time * 2) % 2 === 0;
  if (blink) ctx.fillText('R / klik — RESTART', W / 2, y + 30);
}
