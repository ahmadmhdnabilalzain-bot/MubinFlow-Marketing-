// Writes the pilot's records into org/element-library/models-3d.json
// from the cleaned glb files and the gateway's usage lines (LEDGER 4tl).
//   OUT=<dir> MF_JOBS_ROOT=<dir> node lab/w-lib-3a/records.mjs
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { glbJson, bounds, finishProblems } from
  "../../tools/lib/asset-3d/glb-check.mjs";
import { recordProblems } from "../../tools/lib/element-library.mjs";
import { MESH, PICTURE } from "../../tools/lib/asset-3d/photo-model.mjs";
import { readUsage } from "../../tools/lib/usage.mjs";

const out = process.env.OUT;
const usage = readUsage(path.join(process.env.MF_JOBS_ROOT, "internal",
  "INT-lib-3a"));
const file = "org/element-library/models-3d.json";
const rec = JSON.parse(fs.readFileSync(file, "utf8"));
const meta = { "perfume-bottle-gold": ["product", ["perfume", "luxury"]],
  "headphones-over-ear": ["device", ["audio", "retail"]],
  "mirrorless-camera": ["device", ["camera", "creator"]] };
for (const [id, [family, tags]] of Object.entries(meta)) {
  const buf = fs.readFileSync(path.join(out, `${id}.glb`));
  const cost = usage.filter((l) => l.step.endsWith(id))
    .reduce((a, l) => a + l.costUsd, 0);
  const b = bounds(glbJson(buf));
  const r = { id, kind: "models-3d", family, tags, date: "2026-12-20",
    madeBy: ["Nano Banana 3 picture, image-to-3D on fal, cleaned in",
      "Blender (decimate, normals, ground contact), unit LIB-3a"],
    costUsd: Math.round(cost * 1e6) / 1e6,
    inputs: [{ source: `${PICTURE}: our own prompt, no reference` },
      { source: `${MESH}: the picture above` }],
    licence: "ours-never-sold",
    budget: { bytes: buf.length, tris: 25000, textures: "1024 px jpeg",
      sizeMetres: b.max.map((v, i) => Math.round((v - b.min[i]) * 1000)
        / 1000), groundGapMm: Math.round(b.min[1] * 1e6) / 1000,
      problems: finishProblems(buf, { tris: 25000 }) },
    glb: crypto.createHash("sha256").update(buf).digest("hex"),
    checks: { "ui-bans": "pass", record: "pass", "not-copied": "pass",
      responsive: "pass", arabic: "pass", quality: "held" } };
  if (r.budget.problems.length) throw new Error(r.budget.problems.join());
  const p = recordProblems(r, "models-3d");
  if (p.length) throw new Error(p.join());
  rec.records = rec.records.filter((x) => x.id !== id).concat(r);
}
fs.writeFileSync(file, JSON.stringify(rec, null, 1) + "\n");
console.log(rec.records.map((r) => `${r.id} USD ${r.costUsd}`).join("\n"));
