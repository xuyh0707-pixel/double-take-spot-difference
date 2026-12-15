// main.ts — the make.fun hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json there with buildDossier from vendor/makefun-game.ts (the
// official kit file, copied unchanged). Run:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// No network, no secrets, no reads outside this repository.
import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function fail(message: string): never {
  throw new Error(`main.ts: ${message}`);
}

const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');
if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) fail('game/ is missing');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f));
if (shots.length === 0) fail('screenshots/ holds no image');
if (shots.length > 4) fail(`screenshots/ holds ${shots.length} images, at most 4`);

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Deterministic permissions, like the kit's own examples.
const fixPerms = (dir: string, isDir: boolean): void => {
  chmodSync(dir, isDir ? 0o755 : 0o644);
  if (!isDir) return;
  for (const entry of readdirSync(dir).sort()) {
    const p = join(dir, entry);
    fixPerms(p, statSync(p).isDirectory());
  }
};
fixPerms(join(outDir, 'game'), true);
fixPerms(join(outDir, 'screenshots'), true);
chmodSync(join(outDir, 'dossier.json'), 0o644);

const countEntries = (dir: string): number => {
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    n += 1;
    if (statSync(p).isDirectory()) n += countEntries(p);
  }
  return n;
};
const gameEntries = countEntries(join(outDir, 'game'));
console.log(`main.ts: staged ${gameEntries} game entries, ${shots.length} screenshots (${shots.join(', ')})`);
console.log(`main.ts: dossier.json written (${dossier.length} bytes) to ${outDir}`);
