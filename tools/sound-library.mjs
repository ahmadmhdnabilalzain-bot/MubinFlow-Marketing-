#!/usr/bin/env node
// Our sound library, made in code. Usage:
//   node tools/sound-library.mjs build [--out dir] [--lab dir]
//                                      [--kind ui,whoosh]
//   node tools/sound-library.mjs list
// Audio goes to --out (default lab/w-sound-library/audio, git-ignored); the
// catalogue, the sha256 list and the covers go to --lab.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildPacks, catalogueJson, shaList } from "./lib/sound/pack.mjs";
import { judgeRow } from "./lib/sound/checks.mjs";
import { RECIPES } from "./lib/sound/recipes.mjs";
import { KINDS, TARGETS } from "./lib/sound/targets.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..");
const arg = (n, d) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : d;
};

export function writeLab(lab, out, rows) {
  fs.mkdirSync(path.join(lab, "covers"), { recursive: true });
  fs.writeFileSync(path.join(lab, "catalogue.json"), catalogueJson(rows));
  fs.writeFileSync(path.join(lab, "audio.sha256"), shaList(rows));
  for (const r of rows) {
    fs.copyFileSync(path.join(out, r.kind, `${r.slug}.png`),
      path.join(lab, "covers", `${r.slug}.png`));
  }
}

async function build() {
  const out = path.resolve(arg("out", path.join(root,
    "lab/w-sound-library/audio")));
  const lab = path.resolve(arg("lab",
    path.join(root, "lab/w-sound-library")));
  const only = arg("kind", null)?.split(",") ?? null;
  const rows = await buildPacks(out, only);
  const bad = rows.map((r) => [r.slug, judgeRow(r)]).filter((b) => b[1].length);
  if (!only) writeLab(lab, out, rows);
  for (const [s, why] of bad) console.error(`FAIL ${s}: ${why.join("; ")}`);
  console.log(`${rows.length} sounds, ${bad.length} failing, out ${out}`);
  process.exitCode = bad.length ? 1 : 0;
}

function list() {
  for (const k of KINDS) {
    const n = RECIPES.filter((r) => r.kind === k).length;
    console.log(`${k}: ${n} sounds, ${TARGETS[k].lufs} LUFS`);
  }
  console.log(`total ${RECIPES.length}`);
}

const cmd = process.argv[2];
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (cmd === "build") await build();
  else if (cmd === "list") list();
  else console.error("usage: sound-library.mjs build|list");
}
