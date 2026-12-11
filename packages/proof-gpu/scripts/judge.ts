// Runs site-judge on the build twice: with the judge's own browser
// flags (software GL, so the WebGL2 rung shows) and with software
// WebGPU on (the WebGPU rung). Output stays in .cache, out of git.
import { join } from "node:path";
import { judge } from "../../site-judge/src/judge";
import { DIST, buildSite, root } from "./build";

await buildSite();
const out = join(root, ".cache");
const runs = [["webgl2", undefined],
  ["webgpu", join(root, "scripts", "chromium-gpu.sh")]] as const;
for (const [name, chromium] of runs) {
  const pack = await judge({ dir: DIST, out: join(out, name),
    ...(chromium ? { chromium } : {}) });
  console.log(name, pack.source);
}
