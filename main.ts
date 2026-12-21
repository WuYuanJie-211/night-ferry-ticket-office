// The Night Ferry Ticket Office — hand-in courier (Node 22, standard library only).
//
// The game lives beside this file in game/ as plain static files a desktop
// browser loads offline. This program mirrors game/ and screenshots/ into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and
// writes dossier.json there with the vendored make.fun library, so the judge
// reads exactly the files this repository holds. It never writes into the
// repository itself, and every output file is left mode 0644.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text 160 KiB, at most 4
// screenshots of 256 KiB, game/ at most 993 entries and 48 MiB, paths 1000 B.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every plain file under dir, as repo-relative paths, in sorted order. */
function listFiles(dir: string): string[] {
  const found: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else found.push(relative(dir, p));
    }
  };
  walk(dir);
  return found;
}

/** Copy one tree file by file so modes and order stay deterministic. */
function mirrorTree(fromDir: string, toDir: string): void {
  for (const rel of listFiles(fromDir)) {
    const dest = join(toDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(fromDir, rel), dest);
    chmodSync(dest, 0o644);
  }
}

/** The cap violations a refusal is most likely about, measured plainly. */
function measureCaps(dir: string): string[] {
  const notes: string[] = [];
  const gameDir = join(dir, 'game');
  if (existsSync(gameDir)) {
    const files = listFiles(gameDir);
    let bytes = 0;
    for (const rel of files) bytes += statSync(join(gameDir, rel)).size;
    if (files.length > 993) notes.push(`game/ holds ${files.length} files (max 993)`);
    if (bytes > 50331648) notes.push(`game/ weighs ${bytes} bytes (max 50331648)`);
    for (const rel of files) {
      if (Buffer.byteLength(`game/${rel}`) > 1000) notes.push(`game/${rel}: path over 1000 bytes`);
    }
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) notes.push('game/index.html is missing');
    else if (statSync(index).size > 1048576) notes.push(`game/index.html is ${statSync(index).size} bytes (max 1048576)`);
  } else {
    notes.push('game/ is missing');
  }
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => /\.(png|jpe?g)$/i.test(n));
    if (shots.length < 3 || shots.length > 4) notes.push(`screenshots/ holds ${shots.length} images (want 3 or 4)`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) notes.push(`screenshots/${name} is ${size} bytes (max 262144)`);
    }
  } else {
    notes.push('screenshots/ is missing');
  }
  return notes;
}

function main(): void {
  mkdirSync(outRoot, { recursive: true });
  // Clear the mirrored trees first so a dirty output directory cannot leak
  // stale files into the dossier. Removal stays inside the output root.
  rmSync(join(outRoot, 'game'), { recursive: true, force: true });
  rmSync(join(outRoot, 'screenshots'), { recursive: true, force: true });
  mirrorTree(join(repoRoot, 'game'), join(outRoot, 'game'));
  mkdirSync(join(outRoot, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    mirrorTree(join(repoRoot, 'screenshots'), join(outRoot, 'screenshots'));
  }
  try {
    const dossier = buildDossier(outRoot, caps);
    const dest = join(outRoot, 'dossier.json');
    writeFileSync(dest, dossier);
    chmodSync(dest, 0o644);
    console.log(`dossier.json written: ${dossier.byteLength} bytes`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    const notes = measureCaps(outRoot);
    console.error('main.ts: no dossier.json written: buildDossier refused this entry.');
    for (const note of notes) console.error(`  ${note}`);
    console.error(`  buildDossier stopped at: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
