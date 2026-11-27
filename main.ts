// DealHound — black-friday-deal-finder-01 entry program (Node 22, stdlib only).
//
// The site lives in app/ next to this file: plain static files, no build
// step, no network loads. This program hands it in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there,
// using the vendored make.fun library (vendor/makefun-frontend.ts, as
// shipped in the kit — do not modify it; the scorer rebuilds the dossier
// with its own copy and compares byte for byte).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from a clean output directory so a stale file from an earlier run
// can never leak into the submission.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });
}

// The dossier is the summary the judge reads: the screenshots, the first
// load's files and bytes, and the site's source. Its caps mirror the gate
// (reference/gate.json): at most 4 screenshots of 256 KiB each, app/ within
// 993 files and 16 MiB, and the dossier text capped at 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log("DealHound entry written to " + outDir);
console.log("Dossier: " + join(outDir, "dossier.json"));
