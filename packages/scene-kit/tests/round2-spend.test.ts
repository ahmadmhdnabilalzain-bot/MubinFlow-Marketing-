// No money cap stops the texture proof or the media port unless a
// caller sets one (LEDGER 4ys). The relay is a stand-in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
// Test-only: opens the pre-make gate for this run.
import "../../../tools/lib/gate-testkit.mjs";
import { proofPort } from "../scripts/proof-textures";
import { mediaTexturePort } from "../src/textures/media-port";

const real = globalThis.fetch;
const KEYS = ["MF_JOBS_ROOT", "MF_USAGE_JOB", "MF_USAGE_STEP",
  "MF_USAGE_ROLE", "MF_USAGE_SERVICE", "MF_ORDER_FILE"];
afterEach(() => {
  globalThis.fetch = real;
  KEYS.forEach((k) => delete process.env[k]);
});

it("buys past a dollar already spent, and logs the call", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tex-spend-"));
  const dir = path.join(tmp, "internal", "INT-tex");
  fs.mkdirSync(dir, { recursive: true });
  const log = path.join(dir, "usage.jsonl");
  fs.writeFileSync(log, JSON.stringify(
    { job: "INT-tex", provider: "fal", costUsd: 5, status: 200 }) + "\n");
  Object.assign(process.env, { MF_JOBS_ROOT: tmp, MF_USAGE_JOB: "INT-tex",
    MF_USAGE_STEP: "texture", MF_USAGE_ROLE: "generation-specialist",
    MF_USAGE_SERVICE: "website" });
  // a website call names its order, as a command line names it
  const order = path.join(tmp, "order.json");
  fs.writeFileSync(order, JSON.stringify({ orderId: "o-test",
    sector: "software", signed: [] }));
  process.env.MF_ORDER_FILE = order;
  globalThis.fetch = (async () => new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ inlineData: {
      data: Buffer.from("x").toString("base64") } }] } }] }),
  { headers: { "content-type": "application/json" } })) as typeof fetch;
  const port = proofPort("https://mf-gemini-relay.mubinflow.workers.dev");
  for (let i = 0; i < 30; i++) {
    await port({ prompt: "sand", width: 64, height: 64 });
  }
  const lines = fs.readFileSync(log, "utf8").trim().split("\n");
  expect(lines.length).toBeGreaterThan(30);
});

it("has no ceiling unless a caller sets one", async () => {
  const port = mediaTexturePort({
    estimate: async () => ({ ok: true, estimate: 9_000_000 }),
    generate: async () => ({ ok: true, result: "f", actualCost: 39_000 }),
  }, { client: "c", piece: "p", component: "k",
    writeSheet: async () => "s", readFile: async () => new Uint8Array(1) });
  const got = await port({ prompt: "x", width: 32, height: 32 });
  expect(got.costMicros).toBe(39_000);
});
