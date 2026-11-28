// Hearth & Ledger — hand-in program (Node 22, stdlib only).
// Copies app/ and screenshots/ from this repository to the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-frontend.ts, as RULES.txt describes.
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Never delete the output directory itself: in the grader /output is a
// mount owned by root while this process runs as an unprivileged user,
// so removing it fails. Create it if missing and clear only its contents.
mkdirSync(out, { recursive: true });

// cpSync copies the read-only modes of /bot, so a previous run's output
// can be read-only; make each child writable before removing it, or the
// second run cannot clear the first run's files.
function makeWritable(p: string) {
  const st = lstatSync(p);
  if (st.isSymbolicLink()) return;
  if (st.isDirectory()) {
    for (const child of readdirSync(p)) makeWritable(join(p, child));
    chmodSync(p, 0o755);
  } else {
    chmodSync(p, 0o644);
  }
}
for (const child of readdirSync(out)) {
  const p = join(out, child);
  makeWritable(p);
  rmSync(p, { recursive: true, force: true });
}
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
