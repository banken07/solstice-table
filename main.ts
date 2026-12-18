// main.ts — SOLSTICE TABLE entrypoint for the make.fun program/v1 harness.
// Twelve months, four seasons, one bright table against Madame Equinox.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier helper. Writes only under
// MAKEFUN_OUTPUT_DIR (fallback /output), never into the repository, and
// derives the repo root from this file's own location so it runs from
// any working directory, including the grader's read-only mount.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ENTRY_TITLE = 'SOLSTICE TABLE — Duel of the Four Seasons';
const ENTRY_GENRE = 'four-seasons card duel';
const DOSSIER_TEXT_CAP = 163840;
const SCREENSHOT_CAP = { max: 4, max_bytes: 262144 };

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

if (OUT === ROOT || ROOT.startsWith(OUT + '/')) {
  throw new Error(`refusing to write output over the repository: ${OUT}`);
}

function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      files += copyTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
      files++;
    }
  }
  return files;
}

function clearContents(dir: string): void {
  // The output directory itself may be a mount point: empty it, never remove it.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  clearContents(OUT);
  const gameFiles = copyTree(join(ROOT, 'game'), join(OUT, 'game'));
  const shotFiles = copyTree(join(ROOT, 'screenshots'), join(OUT, 'screenshots'));
  const dossier = buildDossier(ROOT, {
    text_max_bytes: DOSSIER_TEXT_CAP,
    screenshots: SCREENSHOT_CAP,
  });
  const dossierPath = join(OUT, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  const size = statSync(dossierPath).size;
  console.log(`${ENTRY_TITLE} (${ENTRY_GENRE})`);
  console.log(`copied ${gameFiles} game files, ${shotFiles} screenshots`);
  console.log(`dossier.json ${size} bytes -> ${dossierPath}`);
}

main();
