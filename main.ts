// main.ts — hands Reef of Two Tides in: copies game/ and screenshots/ from
// this repository to the output directory and writes dossier.json there
// with the kit's buildDossier. MAKEFUN_OUTPUT_DIR stands in for /output
// when running outside the grader. Deterministic: same inputs, same bytes.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(repoRoot, "out"));

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`Reef of Two Tides handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
