// state.js — the single game state and its reset.
import { W, H } from './config.js';

export function createState() {
  return {
    mode: 'title', // 'title' | 'playing' | 'gameover'
    time: 0,
    playTime: 0,
    score: 0,
    hiScore: 0,
    lives: 3,
    wave: 1,
    endless: false,
    endlessCycle: 0,
    waveTime: 0,
    waveClear: false,
    clearTimer: 0,
    banner: '',
    bannerT: 0,
    player: {
      x: W / 2, y: 600, vx: 0, vy: 0,
      invuln: 0, fireTimer: 0, alive: true,
    },
    shots: [], // player bullets
    bullets: [], // enemy bullets
    enemies: [],
    spawnQueue: [], // {kind, at}
    spawnT: 0,
    streak: { count: 0, mult: 1, lastGrazeAt: -99 },
    bank: 0,
    bankedTotal: 0,
    burnedTotal: 0,
    kills: 0,
    bestStreak: 0,
    bestGraze: 0,
    grazeTotal: 0,
    pulse: { active: false, t: 0, r: 0, maxR: 0, cooldown: 0, preview: false },
    fx: [], // particles
    texts: [], // floating texts
    trail: [], // ship ripple ribbon
    decaying: false,
    newBest: false,
    frozen: false, // screenshot scenes: render only, never update
    scene: 0,
    rngSeed: 1,
  };
}

// mulberry32 — tiny deterministic RNG for scenes and waves.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function resetState(s) {
  const keep = { hiScore: s.hiScore, frozen: false, scene: 0 };
  const fresh = createState();
  Object.assign(s, fresh, keep);
  s.player.x = W / 2;
  s.player.y = 600;
}

export function startRun(s) {
  resetState(s);
  s.mode = 'playing';
  s.time = 0;
}
