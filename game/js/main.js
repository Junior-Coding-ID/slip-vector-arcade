// main.js — entry point. One rAF loop, one state, one reset.
// Modes: title -> playing -> gameover -> (R / click) -> playing.
// ?shot=1..4 loads a frozen preset scene, rendered by the game's own
// pipeline, for the screenshots. No debug text, no FPS counter.
import { createState, startRun } from './state.js';
import { createInput } from './input.js';
import { updatePlayer, hitPlayer } from './player.js';
import { updateBullets, sweepDead } from './bullets.js';
import { updateGraze, updateDecay, settleLeavingBullets } from './graze.js';
import { tryPulse, updatePulse } from './pulse.js';
import { updateEnemies, resolveShots, resolveBodyHits } from './enemies.js';
import { buildSpawnQueue, updateSpawner } from './waves.js';
import { updateFx } from './fx.js';
import { drawWorld, drawBackground } from './render.js';
import { drawHud, drawTitle, drawGameOver } from './hud.js';
import { buildScene } from './scenes.js';
import { loadHiScore, saveHiScore } from './score.js';
import { PLAYER } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const s = createState();
s.hiScore = loadHiScore();
const input = createInput(canvas);

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  buildScene(s, shot);
} else {
  s.mode = 'title';
}

let last = performance.now();
let savedHi = false;

function checkBulletHits() {
  const p = s.player;
  if (p.invuln > 0) return;
  for (const b of s.bullets) {
    if (b.dead || b.kind === 'pellet') continue;
    const dx = b.x - p.x;
    const dy = b.y - p.y;
    if (dx * dx + dy * dy <= (PLAYER.radius + 5) * (PLAYER.radius + 5)) {
      b.dead = true;
      b.grazed = true;
      hitPlayer(s);
      return;
    }
  }
}

function update(dt) {
  s.time += dt;
  if (s.bannerT > 0) s.bannerT -= dt;

  if (s.mode === 'title') {
    if (input.consume('restart') || input.clicked) {
      input.clearClick();
      startRun(s);
      buildSpawnQueue(s);
    }
    return;
  }

  if (s.mode === 'gameover') {
    updateFx(s, dt);
    if (!savedHi) {
      saveHiScore(s.hiScore);
      savedHi = true;
    }
    if (input.consume('restart') || input.clicked) {
      input.clearClick();
      savedHi = false;
      startRun(s);
      buildSpawnQueue(s);
    }
    return;
  }

  // playing
  s.playTime += dt;
  if (input.keys.has('pulse') || input.pressed.has('pulse')) {
    input.pressed.delete('pulse');
    tryPulse(s);
  }
  updatePlayer(s, dt, input);
  updateSpawner(s, dt);
  updateEnemies(s, dt);
  updateBullets(s, dt);
  updateGraze(s);
  settleLeavingBullets(s);
  sweepDead(s.bullets);
  checkBulletHits();
  resolveBodyHits(s);
  resolveShots(s);
  sweepDead(s.shots);
  updateDecay(s, dt);
  updatePulse(s, dt);
  updateFx(s, dt);
  if (s.mode === 'gameover' && !savedHi) {
    // hitPlayer just ended the run; persist the hi-score at once.
    saveHiScore(s.hiScore);
    savedHi = true;
  }
}

function render() {
  if (s.mode === 'title') {
    drawBackground(ctx, s.time);
    drawTitle(ctx, s);
    return;
  }
  drawWorld(ctx, s);
  if (s.mode === 'gameover') {
    drawGameOver(ctx, s);
    return;
  }
  drawHud(ctx, s);
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!s.frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}

// Test hooks for the local headless harness (not part of gameplay).
window.SLIP = { state: s, startRun, buildSpawnQueue, tryPulse, hitPlayer };

requestAnimationFrame(frame);
