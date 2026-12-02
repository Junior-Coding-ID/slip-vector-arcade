// waves.js — the twelve named waves, the spawn queue and Endless.
// A wave clears when its spawn queue is empty and no enemy lives.
// Enemies that leave the screen count as done. After the wave timeout
// (50s, 90s on Aegis waves) survivors retreat on their own.
import { WAVES, WAVE_CLEAR_BONUS, WAVE_TIMEOUT, AEGIS_WAVE_TIMEOUT } from './config.js';
import { spawnEnemy } from './enemies.js';
import { makeRng } from './state.js';

export function waveName(s) {
  if (s.endless) return `ENDLESS ${s.endlessCycle + 1}`;
  return WAVES[Math.min(s.wave, 12) - 1].name;
}

export function waveTimeout(s) {
  const names = s.endless ? [] : WAVES[s.wave - 1].spawns.map((sp) => sp[0]);
  return names.includes('aegis') ? AEGIS_WAVE_TIMEOUT : WAVE_TIMEOUT;
}

export function buildSpawnQueue(s) {
  const rng = makeRng(s.wave * 7919 + 13);
  const queue = [];
  let t = 0.5;
  if (!s.endless && s.wave <= 12) {
    for (const [kind, count, gap] of WAVES[s.wave - 1].spawns) {
      for (let i = 0; i < count; i++) {
        queue.push({ kind, at: t });
        t += gap;
      }
      t += 0.8;
    }
  } else {
    // Endless: a random draw from the wave 4-11 pool, budget 20 + 4n.
    const pool = ['drifter', 'drifter', 'sprinter', 'sprinter', 'weaver', 'bloom', 'leech', 'sweeper'];
    const budget = 20 + 4 * s.endlessCycle;
    let spent = 0;
    while (spent < budget) {
      const kind = pool[Math.floor(rng() * pool.length)];
      const cost = kind === 'sweeper' || kind === 'bloom' ? 4 : kind === 'leech' || kind === 'weaver' ? 3 : 2;
      queue.push({ kind, at: t });
      t += 0.7 + rng() * 0.9;
      spent += cost;
    }
  }
  s.spawnQueue = queue;
  s.spawnT = 0;
  s.waveTime = 0;
  s.waveClear = false;
}

export function updateSpawner(s, dt) {
  if (s.mode !== 'playing') return;
  s.waveTime += dt;
  s.spawnT += dt;
  while (s.spawnQueue.length > 0 && s.spawnQueue[0].at <= s.spawnT) {
    const job = s.spawnQueue.shift();
    spawnEnemy(s, job.kind);
  }
  // Wave timeout: survivors retreat.
  if (!s.waveClear && s.waveTime >= waveTimeout(s) && s.spawnQueue.length === 0) {
    for (const e of s.enemies) e.retreating = true;
  }
  // Wave clear: queue empty and no enemy alive.
  if (!s.waveClear && s.spawnQueue.length === 0 && s.enemies.length === 0) {
    s.waveClear = true;
    s.clearTimer = 1.4;
    const bonus = WAVE_CLEAR_BONUS * s.wave;
    s.score += bonus;
    s.banner = s.wave === 12 && !s.endless ? 'TRENCH CLEARED' : `WAVE CLEAR +${bonus}`;
    s.bannerT = 1.4;
  }
  if (s.waveClear) {
    s.clearTimer -= dt;
    if (s.clearTimer <= 0) {
      s.waveClear = false;
      if (!s.endless && s.wave === 12) {
        s.endless = true;
        s.endlessCycle = 0;
        s.wave = 13;
        s.banner = 'ENDLESS — THE TRENCH KEEPS COMING';
        s.bannerT = 2.0;
      } else if (s.endless) {
        s.endlessCycle += 1;
        s.wave += 1;
      } else {
        s.wave += 1;
      }
      buildSpawnQueue(s);
    }
  }
}
