// scenes.js — deterministic preset scenes for the four screenshots.
// A scene only loads an initial state; everything on screen is drawn by
// the game's own render pipeline. No fake drawing anywhere.
// ?shot=1  Wave 3 BLOOM — graze moment, tether + sparks + "+600 GRAZE x3"
// ?shot=2  Wave 7 RIPTIDE — two Sweepers, Sprinters, x8 MAX, pulse preview
// ?shot=3  Cash-out moment — pulse ring, amber pellets, "+31.800 BANKED"
// ?shot=4  GAME OVER — "SWEPT UNDER" over the frozen scene
import { COL } from './config.js';
import { makeRng } from './state.js';
import { spawnEnemy } from './enemies.js';
import { spawnEnemyBullet } from './bullets.js';
import { addSparks, addFloatText, addPulseRing } from './fx.js';

function baseScene(s, n, score, hiScore, lives, mult, bank, wave, endless = false) {
  s.scene = n;
  s.frozen = true;
  s.mode = 'playing';
  s.score = score;
  s.hiScore = hiScore;
  s.lives = lives;
  s.streak.mult = mult;
  s.streak.count = mult === 8 ? 21 : mult === 4 ? 10 : 0;
  s.bank = bank;
  s.wave = wave;
  s.endless = endless;
  s.time = 12.4;
  s.playTime = 187;
  s.player.x = 640;
  s.player.y = 600;
  s.player.invuln = 0;
}

function nearBullet(s, x, y, vx, vy) {
  spawnEnemyBullet(s, x, y, vx, vy);
  const b = s.bullets[s.bullets.length - 1];
  b.minGap = 6; // G3 territory: it just slipped past
  b.grazed = true; // already paid — the sparks tell the story
  return b;
}

export function buildScene(s, n) {
  // Fixed seed: the same scene renders the same pixels on every load.
  const realRandom = Math.random;
  Math.random = makeRng(1000 + n);
  try {
    buildSceneSeeded(s, n);
  } finally {
    Math.random = realRandom;
  }
}

function buildSceneSeeded(s, n) {
  if (n === 1) {
    baseScene(s, 1, 12340, 41000, 3, 4, 9600, 3);
    const bloom = spawnEnemy(s, 'bloom', 640, 180);
    bloom.y = 180;
    bloom.t = 2.1;
    bloom.angle = 0.6;
    nearBullet(s, 668, 566, -40, 190);
    nearBullet(s, 606, 640, 30, -170);
    spawnEnemyBullet(s, 760, 420, -60, 150);
    spawnEnemyBullet(s, 520, 380, 70, 160);
    spawnEnemyBullet(s, 700, 240, -30, 170);
    addSparks(s, 668, 566, 3);
    addSparks(s, 606, 640, 2);
    addFloatText(s, 640, 540, '+600 GRAZE x3', 3);
    for (let i = 0; i < 14; i++) {
      s.trail.push({ x: 640 - i * 2, y: 616 + i * 3, life: 1.2 - i * 0.07, maxLife: 1.2 });
    }
  } else if (n === 2) {
    baseScene(s, 2, 214500, 214500, 3, 8, 31800, 7);
    const sw1 = spawnEnemy(s, 'sweeper', 0, 0);
    sw1.x = 380;
    sw1.y = 220;
    sw1.dir = 1;
    sw1.tele = 0.7;
    const sw2 = spawnEnemy(s, 'sweeper', 0, 0);
    sw2.x = 900;
    sw2.y = 300;
    sw2.dir = -1;
    sw2.tele = 0.4;
    const spr = [[300, 140], [520, 90], [760, 120], [1010, 160], [880, 60]];
    for (const [x, y] of spr) {
      const e = spawnEnemy(s, 'sprinter', x, y);
      e.y = y;
      e.state = 'aim';
      e.tele = 0.5;
      e.teleKind = 'dash';
      e.dashVx = -560;
      e.dashVy = 60;
    }
    const bloom = spawnEnemy(s, 'bloom', 640, 150);
    bloom.y = 150;
    bloom.angle = 1.2;
    const spots = [
      [560, 420, 40, 180], [720, 380, -50, 190], [640, 300, 0, 200],
      [420, 500, 60, 170], [860, 480, -70, 180], [500, 240, 20, 190],
      [780, 260, -20, 185], [610, 540, 30, -160], [690, 560, -30, -170],
      [340, 340, 50, 175], [940, 360, -60, 175], [590, 180, 10, 195],
    ];
    for (const [x, y, vx, vy] of spots) spawnEnemyBullet(s, x, y, vx, vy);
    addSparks(s, 668, 560, 3);
  } else if (n === 3) {
    baseScene(s, 3, 246300, 246300, 3, 1, 0, 7);
    s.pulse.active = true;
    s.pulse.t = 0.25;
    s.pulse.r = 150;
    s.pulse.maxR = 190;
    addPulseRing(s, 640, 600, 190);
    // Bullets inside the ring, turned to amber pellets.
    const inside = [[560, 520], [720, 540], [640, 480], [580, 640], [700, 660], [660, 580]];
    for (const [x, y] of inside) {
      spawnEnemyBullet(s, x, y, 0, 0);
      const b = s.bullets[s.bullets.length - 1];
      b.kind = 'pellet';
      b.grazed = true;
    }
    spawnEnemyBullet(s, 420, 300, 40, 170);
    spawnEnemyBullet(s, 880, 260, -50, 180);
    addFloatText(s, 640, 500, '+31.800 BANKED', 3, true);
  } else if (n === 4) {
    baseScene(s, 4, 412300, 412300, 0, 1, 0, 9);
    s.mode = 'gameover';
    s.newBest = true;
    s.bestGraze = 3;
    s.bestStreak = 24;
    s.bankedTotal = 318400;
    s.burnedTotal = 48200;
    s.kills = 87;
    s.playTime = 423;
    const bloom = spawnEnemy(s, 'bloom', 420, 200);
    bloom.y = 200;
    bloom.angle = 0.9;
    const leech = spawnEnemy(s, 'leech', 880, 320);
    leech.x = 880;
    leech.y = 320;
    spawnEnemyBullet(s, 520, 420, 30, 170);
    spawnEnemyBullet(s, 760, 380, -40, 180);
    spawnEnemyBullet(s, 640, 260, 0, 190);
    // Amber ash where the unbanked bank burned.
    for (let i = 0; i < 10; i++) {
      s.fx.push({
        kind: 'debris', x: 640 + (i - 5) * 26, y: 600 - (i % 3) * 18,
        vx: 0, vy: -12, life: 0.9, maxLife: 0.9, size: 5, color: COL.amber,
      });
    }
  }
}
