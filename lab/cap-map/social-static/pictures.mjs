// Two real pictures through our typed fal path (Nano Banana 3, metered
// by the usage gateway), then composed into our layouts. Run:
// NODE_USE_ENV_PROXY=1 node --import tsx lab/cap-map/social-static/pictures.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/social-static/out/pictures");
fs.mkdirSync(out, { recursive: true });
const { writeCap, withUsage, gatedHttp, jobDir: jobDirOf } =
  await import(`${root}tools/lib/usage.mjs`);
const m = await import(`${root}packages/media-gen/src/index.ts`);
const { motionNoteCheck } =
  await import(`${root}packages/host-prod/src/note-source.ts`);
const check = await motionNoteCheck()("agency");
const job = process.env.MF_USAGE_JOB ?? "INT-cap-map-social-static";
// the plan call that wrote the prompts (tools/fal-proof.mjs sets it)
const planId = process.env.MF_PLAN_ID;
writeCap(jobDirOf(process.env.MF_JOBS_ROOT, job) ?? out, 2);
const shots = [
  ["still-life", "Overhead still life of Emirati luqaimat dumplings with "
    + "date syrup on a terracotta plate, warm morning light, "
    + "shallow depth of field. Editorial photograph, no text."],
  ["people", "A smiling Gulf Arab woman in a modest linen outfit "
    + "arranging pastries behind a bakery counter in Dubai, natural "
    + "light, candid. An AI-generated character. Editorial photograph, "
    + "no text, no logos."],
];
const log = [];
for (const [name, prompt] of shots) {
  const op = m.planFalEndpoint("google/nano-banana-3", { prompt,
    aspect_ratio: "4:5", resolution: "1K", num_images: 1,
    output_format: "png" }, { check, uploads: [] });
  if (op.ok === false) { log.push(`${name}: plan refused ${op.message}`);
    continue; }
  const c = { client: "agency", key: "x", http: gatedHttp,
    timeoutMs: 600000, filmDelivery: "inline", ceilings: {},
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)), references: [] };
  try {
    const got = await withUsage({ job, step: `cap-${name}`,
      role: "generation-specialist", planId },
    () => m.runFalOp({ ...c, planId }, op));
    if (got.ok === false) { log.push(`${name}: ${got.message}`); continue; }
    fs.writeFileSync(path.join(out, `${name}.png`),
      Buffer.from(got.files[0]));
    log.push(`${name}: ok, USD ${(got.cost / 1e6).toFixed(4)}`);
  } catch (e) { log.push(`${name}: ERR ${String(e.message).slice(0, 160)}`); }
}
fs.writeFileSync(path.join(out, "run.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
