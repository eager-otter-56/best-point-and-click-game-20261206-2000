/* main.ts — the entry program for "The Lighthouse Keeper's Night".
   It copies game/ and screenshots/ from this repository into the
   output directory (MAKEFUN_OUTPUT_DIR, or /output), then writes
   /output/dossier.json with buildDossier from vendor/makefun-game.ts.
   Standard library only, no network, deterministic: two runs write
   byte-identical output. */

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Clear only the paths this program owns inside the output dir, so a
// re-run never leaves stale files behind.
mkdirSync(outDir, { recursive: true });
for (const name of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

const dossier: Uint8Array = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outDir, "dossier.json"), dossier);
