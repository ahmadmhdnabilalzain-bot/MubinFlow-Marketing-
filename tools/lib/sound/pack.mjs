// Builds the packs, the catalogue and the lists the lab keeps.
import fs from "node:fs";
import path from "node:path";
import { renderOne } from "./build.mjs";
import { KINDS } from "./targets.mjs";
import { LICENCE, readme } from "./licence.mjs";
import { packPage } from "./page.mjs";
import { PALETTE } from "./waveform.mjs";
import { RECIPES } from "./recipes.mjs";

const mkdir = (d) => fs.mkdirSync(d, { recursive: true });

/** Runs `fn` over items, `n` at a time, keeping the order. */
export async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: n }, worker));
  return out;
}

export async function buildPacks(outDir, only = null) {
  const recs = RECIPES.filter((r) => !only || only.includes(r.kind));
  const rows = [];
  for (const kind of KINDS) {
    const dir = path.join(outDir, kind);
    const mine = recs.filter((r) => r.kind === kind);
    if (!mine.length) continue;
    mkdir(dir);
    const made = await pool(mine, 6, (r) => renderOne(r, dir));
    fs.writeFileSync(path.join(dir, "LICENSE.txt"), LICENCE);
    fs.writeFileSync(path.join(dir, "README.md"), readme(kind, made));
    fs.writeFileSync(path.join(dir, "index.html"),
      packPage(kind, made, PALETTE));
    rows.push(...made);
  }
  return rows;
}

export function catalogueJson(rows) {
  const body = rows.map((r) => " " + JSON.stringify(r)).join(",\n");
  return `{"count":${rows.length},"licence":"CC0-style, ours",\n`
    + `"origin":"synthesis in code","rows":[\n${body}\n]}\n`;
}

/** sha256 of every audio file, sorted, in sha256sum format. */
export function shaList(rows) {
  return rows.flatMap((r) => [`${r.sha256.wav}  audio/${r.kind}/${r.slug}.wav`,
    `${r.sha256.mp3}  audio/${r.kind}/${r.slug}.mp3`]).sort().join("\n") + "\n";
}
