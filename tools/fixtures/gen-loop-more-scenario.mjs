#!/usr/bin/env node
// Live scenario of three more sites on the loop (LEDGER 4ty, 4kg, 4ua):
// the talk to the client (liveAsk's chatAsk over the real claudeAsk, the
// gateway and the door), a 3D model of a product and a floor-guidelines
// loop record. The model command and the renders are fakes (USD 0). Part
// A: the shipped hold. Part B: the hold open in a test config only.
//   node --import tsx tools/fixtures/gen-loop-more-scenario.mjs
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { useSpawn } from "../lib/claude-spawn.mjs";
import { chatAsk } from "../lib/gen-loop-chat.mjs";
import { loopConfig } from "../lib/gen-loop-config.mjs";
import { fakeClaude } from "../lib/gen-loop-fake.mjs";
import { unpausedGate } from "../lib/gen-loop-gate-testkit.mjs";
import { floorLoopRecord } from "../lib/gen-loop-floor.mjs";
import { makeModel3d } from "../lib/asset-3d/photo-model.mjs";
import { withUsage, writeCap } from "../lib/usage.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "loop-more-"));
process.env.MF_JOBS_ROOT = path.join(tmp, "jobs");
process.env.MF_CLAUDE_UNCAPPED_FILE = path.join(tmp, "u.json");
fs.writeFileSync(process.env.MF_CLAUDE_UNCAPPED_FILE,
  JSON.stringify({ CLAUDE_UNCAPPED_DURING_BUILD: true }));
const calls = [];
useSpawn(fakeClaude(calls));
const say = (s = "") => console.log(s);
const open = { ...loopConfig(), reviewHold: { held: false } };

async function talk(title, config) {
  const job = `INT-more-${title}`;
  writeCap(jobHome(process.env.MF_JOBS_ROOT, job), 100);
  const recs = [];
  const before = calls.length;
  const ask = chatAsk((a) => withUsage({ job, step: `client-talk-${a.step
    ?? "ask"}`, role: "account-manager", service: "website" }, () =>
    claudeAsk(a)), { config, services: ["website"],
    usage: { job, role: "account-manager", service: "website" },
    onRecord: (r) => recs.push(r) });
  const r = await ask({ work: 'live-proof',
    model: "claude-sonnet-5-6", system: "Ask the "
    + "client one question.", task: "the business read is unclear" });
  say(`TALK ${title}: ${calls.slice(before).map((c) => `${c.step}@${
    c.model}`).join(" ")}; answer ${JSON.stringify(r.text.slice(0, 30))}`);
  say(`  record: ${recs[0].status}, pool ${recs[0].pool.segments.map(
    (s) => s.id).join(",")}`);
}

async function model3d(title, config) {
  const log = [];
  writeCap(jobHome(process.env.MF_JOBS_ROOT, `INT-more-3d-${title}`), 100);
  const r = await makeModel3d("a baby cot", `J-3d-${title}`, {
    service: "website", config,
    folder: { dir: path.join(tmp, `3d-${title}`) },
    premake: unpausedGate(), ask: (a) => withUsage({ job: `INT-more-3d-${
      title}`, step: `model-3d-${a.step}`, role: "generation-specialist",
    service: "website" }, () => claudeAsk(a)),
    call: async (m) => { log.push(m.split("/")[1]);
      return /nano/.test(m) ? { images: [{ url: "https://x/p.png" }] }
        : { model_glb: { url: "https://x/m.glb" } }; },
    // a whole model file as far as its header says, ending in its name
    get: async (u) => {
      const head = Buffer.alloc(12);
      head.write("glTF");
      head.writeUInt32LE(12 + u.length, 8);
      return Buffer.concat([head, Buffer.from(u)]);
    },
    views: async () => [{ name: "f1.png", bytes: Buffer.from("v") }] });
  say(`3D ${title}: renders ${log.join(",")}; ${r.held ? "held: no "
    + "model is final" : `final model, record ${r.record.status}`}`);
}

for (const [t, c] of [["held", loopConfig()], ["open", open]]) {
  say(`PART ${t === "held" ? "A: the shipped hold" : "B: hold open "
    + "(test config only)"}`);
  await talk(t, c);
  await model3d(t, c);
  say();
}
const rec = floorLoopRecord("INT-floor", { status: "accepted", files: [],
  guidelines: { rounds: 1 } }, { writer: "claude-sonnet-5-6",
  checker: "claude-opus-5-6" }, open);
say(`FLOOR record: ${rec.status}, steps ${rec.steps.map((s) =>
  `${s.name}:${s.status}`).join(" ")}, models ${rec.draftModel}/${
  rec.reviewModel}`);
useSpawn(null);
