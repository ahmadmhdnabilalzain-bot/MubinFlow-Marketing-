// Dry run of the pre-make gate (LEDGER 4tp, 4tr): every make path is asked
// to make while the pause stands, outside any test run. Each must refuse
// before any network or model call; the counters and the usage file prove
// no spend. No paid call is possible.
//   node lab/w-t7/dry-run.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { gatedCommand, gatedFetch, readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";
import { buildMaker } from "../../tools/lib/website-build-maker.mjs";
import { makeCommand } from "../../tools/lib/visual-flow-make.mjs";
import { config } from "../../tools/lib/pre-make.mjs";

console.log(`pause switch org/pre-make.json: paused=${
  config().visualMaking.paused} (rule ${config().visualMaking.rule})`);
const root = fs.mkdtempSync(path.join(os.tmpdir(), "dry-"));
const dir = path.join(root, "internal", "INT-dry");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1);
const ctx = { job: "INT-dry", step: "dry", role: "generation-specialist",
  root };
let network = 0;
let model = 0;
globalThis.fetch = async () => { network++; return new Response("{}"); };
const show = (name, e) => console.log(`${name}: ${String(e?.message ?? e)
  .slice(0, 150)}`);

try {
  await withUsage(ctx, () => gatedFetch("https://queue.fal.run/google/"
    + "nano-banana-3", { method: "POST", body: JSON.stringify({ prompt:
      "a ceramic vase" }) }));
} catch (e) { show("1 picture through the gateway", e); }
try {
  await withUsage({ ...ctx, role: "copywriter" }, () => gatedCommand({
    provider: "anthropic", model: "claude-sonnet-5-5", estimateUsd: 0.1,
    plan: { kind: "models-3d", madeBy: "procedural-shapes" } },
  async () => { model++; return { costUsd: 0 }; }));
} catch (e) { show("2 a 3D plan by code-drawn shapes", e); }
const made = await buildMaker({ live: true, read: () => { model++; },
  ask: async () => { model++; } })({ order: "x", jobNumber: "INT-dry" });
show("3 website build maker", made.message);
const said = [];
const log = console.log;
console.log = (m) => said.push(m);
await makeCommand("none.json", "website-concept", {}, { read: () => {
  model++; } });
console.log = log;
show("4 visual-flow make step", said.join(" "));
process.exitCode = 0;
try {
  execFileSync("node", ["tools/asset-3d.mjs", "build"], { stdio: "pipe" });
} catch (e) { show("5 asset-3d library build", e.stderr); }
console.log(`network calls made: ${network}`);
console.log(`model or read calls made: ${model}`);
console.log(`usage lines filed: ${readUsageRaw(dir).length}`);
