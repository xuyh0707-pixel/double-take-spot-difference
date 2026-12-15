// Hand-in entry for Double Take (Node 22, standard library only).
// Stages game/ and screenshots/ into the output directory, then writes
// dossier.json using the official kit's buildDossier helper.
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

const here = resolve(import.meta.dirname);
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const gamePath = join(here, 'game');
const shotsPath = join(here, 'screenshots');

function need(condition: boolean, message: string): void {
  if (!condition) throw new Error(`double-take hand-in: ${message}`);
}

need(existsSync(join(gamePath, 'index.html')), 'game/index.html not found');
need(existsSync(shotsPath) && statSync(shotsPath).isDirectory(), 'screenshots/ not found');
const images = readdirSync(shotsPath).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
need(images.length >= 1, 'no screenshot images');
need(images.length <= 4, `too many screenshots: ${images.length}`);

mkdirSync(output, { recursive: true });
cpSync(gamePath, join(output, 'game'), { recursive: true });
cpSync(shotsPath, join(output, 'screenshots'), { recursive: true });

const dossierText = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(output, 'dossier.json'), dossierText);

function normalizePermissions(target: string): void {
  const info = statSync(target);
  chmodSync(target, info.isDirectory() ? 0o755 : 0o644);
  if (info.isDirectory()) {
    for (const child of readdirSync(target).sort()) normalizePermissions(join(target, child));
  }
}
normalizePermissions(join(output, 'game'));
normalizePermissions(join(output, 'screenshots'));
chmodSync(join(output, 'dossier.json'), 0o644);

console.log(`double-take: staged game + ${images.length} screenshots (${images.join(', ')})`);
console.log(`double-take: dossier.json ${dossierText.length} bytes -> ${output}`);
