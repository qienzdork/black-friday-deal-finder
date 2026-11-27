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

import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Empty the output directory's contents instead of deleting the directory
// itself: in the grader /output is a writable mount whose parent directory
// is not writable by the sandbox user (65534), so removing /output and
// recreating it fails with EACCES. Emptying its contents needs write
// access only inside /output, which the grader grants.
function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    removeTree(join(dir, entry));
  }
}

// Remove one entry, making read-only trees writable first: cpSync copies
// the source modes, so a read-only repo leaves read-only copies in the
// output that a plain recursive rm cannot delete on the second run.
function removeTree(path: string): void {
  const stat = lstatSync(path);
  if (stat.isDirectory()) {
    // Best effort: a stale entry owned by someone else cannot be
    // chmodded, but deleting it only needs write access on its parent,
    // so a failed chmod must not stop the removal.
    try {
      chmodSync(path, 0o700);
    } catch {
      // Fall through to rmSync below.
    }
    for (const entry of readdirSync(path)) {
      removeTree(join(path, entry));
    }
  } else if (!stat.isSymbolicLink()) {
    try {
      chmodSync(path, 0o600);
    } catch {
      // Fall through to rmSync below.
    }
  }
  rmSync(path, { recursive: true, force: true });
}

emptyDir(outDir);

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
