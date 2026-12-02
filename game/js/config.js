// config.js — every number the design fixes, in one place.
// Palette rule: one colour = one meaning. Coral is danger only,
// aqua is graze only, amber is bank and score only.
export const W = 1280;
export const H = 800;

export const COL = {
  ink: '#0D1B2A',
  ink2: '#1B3A57',
  ink3: '#12263D',
  cream: '#F4EBD0',
  coral: '#FF5A3C',
  aqua: '#4FE3D0',
  amber: '#FFB830',
  bone: '#8E7CC3',
  boneDark: '#4B3F72',
};

export const PLAYER = {
  radius: 6, // hitbox
  mouseSpeed: 520,
  keySpeed: 420,
  slowMul: 0.4, // SHIFT focus
  fireRate: 8, // shots per second, auto-fire at nearest enemy
  bulletSpeed: 900,
  invulnTime: 2.0,
};

export const BULLET = {
  radius: 5, // collision radius (drawn at 7)
  drawRadius: 7,
};

export const GRAZE = {
  zone: 24, // gap 0..24 counts as a graze
  g3: 8,
  g2: 16,
  base: 100, // B = 100 * G * M
  streakStep: 3, // multiplier rises every 3 grazes, x8 at 21
  maxMult: 8,
  decayDelay: 2.0, // seconds without a graze before the bank decays
  decayRate: 0.08, // bank loses 8% per second
  countDecay: 3, // streak count falls 3 per second while decaying
};

export const PULSE = {
  minBank: 500,
  baseRadius: 70,
  radiusPerBank: 120, // r = 70 + 120 * min(1, bank / 8000)
  radiusDivisor: 8000,
  expandTime: 0.35,
  damage: 10,
  cooldown: 0.5,
};

export const KILL_SCORE = {
  drifter: 50,
  sprinter: 80,
  weaver: 150,
  leech: 250,
  bloom: 300,
  sweeper: 400,
  aegis: 1500,
};

export const WAVE_CLEAR_BONUS = 500; // per wave number
export const WAVE_TIMEOUT = 50; // seconds, then survivors retreat
export const AEGIS_WAVE_TIMEOUT = 90;

// Enemy catalogue: body radius, hit points, score key.
export const ENEMIES = {
  drifter: { r: 22, hp: 3, name: 'Drifter' },
  sprinter: { r: 18, hp: 4, name: 'Sprinter' },
  bloom: { r: 35, hp: 14, name: 'Bloom Caster' },
  weaver: { r: 20, hp: 6, name: 'Weaver' },
  sweeper: { r: 60, hp: 10, name: 'Sweeper' },
  leech: { r: 20, hp: 8, name: 'Leech Orb' },
  aegis: { r: 70, hp: 60, name: 'Aegis Core' },
};

// The twelve named waves. spawns: [kind, count, gapSeconds].
export const WAVES = [
  { name: 'EBB', spawns: [['drifter', 4, 1.2]] },
  { name: 'SHOAL', spawns: [['drifter', 6, 0.9], ['sprinter', 2, 2.0]] },
  { name: 'BLOOM', spawns: [['bloom', 1, 0.5], ['drifter', 3, 1.4]] },
  { name: 'UNDERTOW', spawns: [['sprinter', 5, 1.1], ['drifter', 3, 1.2]] },
  { name: 'KELP VEIL', spawns: [['weaver', 2, 2.0], ['drifter', 2, 1.4], ['bloom', 1, 1.0]] },
  { name: 'SPRING TIDE', spawns: [['sweeper', 1, 0.5], ['sprinter', 3, 1.2], ['weaver', 1, 1.0]] },
  { name: 'RIPTIDE', spawns: [['sweeper', 2, 4.0], ['sprinter', 6, 0.9], ['bloom', 1, 1.0]] },
  { name: 'LEECH SEASON', spawns: [['leech', 3, 2.2], ['drifter', 4, 1.0], ['weaver', 1, 1.0]] },
  { name: 'ABYSSAL CHOIR', spawns: [['bloom', 2, 3.0], ['weaver', 2, 1.6], ['leech', 2, 2.4], ['sprinter', 2, 1.2]] },
  { name: 'AEGIS GATE', spawns: [['aegis', 1, 0.5], ['sprinter', 2, 8.0], ['leech', 1, 20.0]] },
  { name: 'MAELSTROM', spawns: [['sweeper', 2, 4.0], ['bloom', 2, 3.0], ['weaver', 3, 1.8], ['leech', 3, 2.2], ['sprinter', 6, 0.9]] },
  { name: 'TRENCH HEART', spawns: [['aegis', 2, 12.0], ['sprinter', 4, 2.5]] },
];

export function speedMul(wave) {
  return 1 + 0.04 * (wave - 1);
}
export function intervalMul(wave) {
  return Math.max(0.55, 1 - 0.03 * (wave - 1));
}
