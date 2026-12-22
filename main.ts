// NEON HARBOR GP hand-in program: copies the static game and its screenshots
// from this repository into the output directory and writes the dossier the
// judge reads. Node 22 standard library only, no network, deterministic.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) throw new Error('missing ' + name + ' in repository');
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  throw new Error('game/index.html missing: the entry would not play');
}
copyTree('game');
copyTree('screenshots');
const shotCount = readdirSync(join(outputDir, 'screenshots'))
  .filter((name) => /\.(png|jpe?g)$/i.test(name)).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error('expected 3 or 4 screenshots, found ' + shotCount);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('NEON HARBOR GP: game + screenshots copied, dossier.json ' + dossier.length + ' bytes');
