// Hearth & Ledger — hand-in program (Node 22, stdlib only).
// Copies app/ and screenshots/ from this repository to the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-frontend.ts, as RULES.txt describes.
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);

// Fail loudly instead of handing in a half-built output: every part of
// the entry must actually be there before we call the run a success.
for (const required of ["app/index.html", "dossier.json"]) {
  const p = join(out, required);
  if (!existsSync(p) || statSync(p).size === 0) {
    throw new Error("hand-in is incomplete: missing " + required);
  }
}
console.log("wrote dossier.json (" + dossier.length + " bytes) to " + out);
