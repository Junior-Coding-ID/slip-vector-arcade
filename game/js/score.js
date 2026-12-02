// score.js — score formatting, kill points, hi-score storage.
import { KILL_SCORE } from './config.js';

const HI_KEY = 'slip-vector-hiscore';

// Indonesian grouping: 12340 -> "12.340"
export function fmt(n) {
  const v = Math.floor(n);
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function loadHiScore() {
  try {
    const v = Number(window.localStorage.getItem(HI_KEY));
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveHiScore(v) {
  try {
    window.localStorage.setItem(HI_KEY, String(Math.floor(v)));
  } catch {
    // storage unavailable (private mode, CSP) — hi-score just won't persist.
  }
}

export function addKillScore(s, kind) {
  const pts = KILL_SCORE[kind] ?? 50;
  s.score += pts;
  s.kills += 1;
}
