// SLIP VECTOR: TIDEWARD SKIMMER — entry program (main.ts).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from vendor/makefun-game.ts.
// Runs on Node 22 with the standard library only. Deterministic: the
// same repository always produces the same bytes in /output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const gameSrc = join(REPO_ROOT, 'game');
  const gameDst = join(OUT_DIR, 'game');
  cpSync(gameSrc, gameDst, { recursive: true });
  const shotsDst = join(OUT_DIR, 'screenshots');
  mkdirSync(shotsDst, { recursive: true });
  const shotsSrc = join(REPO_ROOT, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, shotsDst, { recursive: true });
  }
  const dossier = buildDossier(OUT_DIR, CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    if (err.limit !== null) console.error(`limit: ${err.limit}`);
    process.exit(1);
  }
  throw err;
}
