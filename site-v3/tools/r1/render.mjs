// node --import tsx tools/r1/render.mjs <wide|wide-ar|phone> <outdir> <w> <h>
//   <passes, comma list>
import { appendFileSync } from "node:fs";
import { renderSceneRemote } from
  "../../../packages/scene-kit/src/render/remote.ts";
import { build } from "./scene.mjs";

const [layout, out, w, h, passes] = process.argv.slice(2);
const size = { width: +w, height: +h };
const spec = build(layout, size);
spec.passes = passes.split(",");
console.log(layout, spec.objects.length, "objects");
const t0 = Date.now();
const r = await renderSceneRemote(spec, out, { endpointId:
  process.env.RUNPOD_STUDIO_ENDPOINT_ID || "sehrgcyc3oa5bx",
key: "dummy", maxWaitMs: 900000 });
const s = (Date.now() - t0) / 1000;
console.log("done", s, "s", Object.keys(r.manifest).join(","));
appendFileSync("site-v3/SPEND.md", `| passes ${layout} (blender) | 12-16 | `
  + `${s.toFixed(0)} s | ${(s * 0.00031).toFixed(3)} |\n`);
