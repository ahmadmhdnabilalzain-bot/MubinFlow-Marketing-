// Proof run for cm-b-ktx2: compress the architectural-block textures
// both ways, file the run reports and a size table.
// Run: npx tsx scripts/proof-web-b-ktx2.ts <out-dir>
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildSample, hasToktx, optimise, SAMPLES, exportGlb, makeBlock,
} from "../../asset-pipe/src/index";
import { attachBaseColour, grainPng } from "../../asset-pipe/src/textures";

const out = process.argv[2] ?? "lab/cap-map/web-b/cm-b-ktx2";
mkdirSync(out, { recursive: true });
const block = SAMPLES.find((s) => s.name === "architectural-block")!;
const sizes: Record<string, unknown> = { toktx: hasToktx() };

for (const textures of ["webp", "ktx2"] as const) {
  for (const tier of ["desktop", "phone"] as const) {
    const name = `architectural-block-${textures}-${tier}`;
    const r = await buildSample({ ...block, name },
      { outDir: out, textures, tier });
    sizes[name] = { fileBytes: statSync(join(out, `${name}.glb`)).size,
      textureBytes: r.measure.textureBytes, steps: r.steps };
  }
}

// The run report of one ktx2 run, with every texture line.
const glb = await attachBaseColour(await exportGlb(makeBlock()),
  "concrete", await grainPng(1024, 11));
const run = await optimise(glb, { textures: "ktx2" });
sizes["ktx2-run"] = run.ktx2;
writeFileSync(join(out, "sizes.json"), JSON.stringify(sizes, null, 2) + "\n");
console.log(JSON.stringify(sizes["ktx2-run"], null, 2));
