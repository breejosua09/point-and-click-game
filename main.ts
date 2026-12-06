// Lentera Pelabuhan Tua — hand-in program (Node 22, standard library only).
//
// Copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// sealed scorer can read the game, its screenshots and its summary.
//
// Run locally as:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output directory is /output and the repository is
// mounted read-only, so this program never deletes the output directory
// itself (that would fail with EACCES) — it empties the directory entry by
// entry — and it makes every copied file writable, because a read-only copy
// of a read-only tree cannot be replaced by the program's second run.

import { chmodSync, cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition: the dossier text cap shapes
// the bytes; the rest refuse an entry the scorer would refuse anyway.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

// Empty a directory without removing the directory itself, so a grader
// mount point (or any pre-created folder) stays usable afterwards.
function emptyDirContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// Copy a tree and relax every copied entry to a writable mode. A cpSync of
// a read-only source keeps the read-only mode, and the program's second run
// (the grader runs it twice) must be able to overwrite those files.
function copyTreeWritable(src: string, dst: string): void {
  cpSync(src, dst, { recursive: true });
  const stack: string[] = [dst];
  while (stack.length > 0) {
    const cur = stack.pop() as string;
    const st = lstatSync(cur);
    chmodSync(cur, st.isDirectory() ? 0o755 : 0o644);
    if (st.isDirectory()) {
      for (const e of readdirSync(cur)) stack.push(join(cur, e));
    }
  }
}

function countFiles(dir: string): number {
  let n = 0;
  const stack: string[] = [dir];
  while (stack.length > 0) {
    const cur = stack.pop() as string;
    for (const e of readdirSync(cur, { withFileTypes: true })) {
      const p = join(cur, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile()) n++;
    }
  }
  return n;
}

function sha256Hex(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function handIn(): number {
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!isDir(gameDir)) {
    console.error('main.ts: game/ is missing beside main.ts');
    return 1;
  }
  if (!isDir(shotsDir)) {
    console.error('main.ts: screenshots/ is missing beside main.ts');
    return 1;
  }

  emptyDirContents(OUTPUT_DIR);
  copyTreeWritable(gameDir, join(OUTPUT_DIR, 'game'));
  copyTreeWritable(shotsDir, join(OUTPUT_DIR, 'screenshots'));

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUTPUT_DIR, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      return 1;
    }
    throw err;
  }
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossier);

  const gameFiles = countFiles(join(OUTPUT_DIR, 'game'));
  const shotFiles = countFiles(join(OUTPUT_DIR, 'screenshots'));
  console.log(
    `main.ts: wrote ${OUTPUT_DIR} — game/ ${gameFiles} files, ` +
      `screenshots/ ${shotFiles} files, dossier.json ${dossier.length} bytes ` +
      `(sha256 ${sha256Hex(dossierPath).slice(0, 16)}…)`,
  );
  return 0;
}

process.exitCode = handIn();
