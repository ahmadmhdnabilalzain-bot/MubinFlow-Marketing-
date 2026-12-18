// Live: one host step under a lab job with a cap of USD 0.05. The task
// goes through the real runner and the host's cap writer; the "model"
// is scripted (no model cost) and makes the smallest real paid call.
//   NODE_USE_ENV_PROXY=1 node --import tsx lab/usage-ledger/live-host.ts
import { marketingOk } from "../../packages/marketing/src/marketing";
import { withJobCap } from "../../packages/host-prod/src/job-usage";
import { createRunner, serviceIds } from "../../packages/runner/src";
import { gatedFetch, readUsage } from "../../tools/lib/usage.mjs";

const ROOT = "lab/usage-ledger/jobs-host";
const JOB = "C-9999-J001";
const store = {
  get: async (_c: string, coll: string) => marketingOk({ record:
    coll === "client-file" ? { number: "C-9999" }
      : { number: JOB, kind: "lab" } }),
  list: async (_c: string, coll: string) => marketingOk({ records:
    (coll === "service-order" ? [{ id: "o1", jobNumber: JOB,
      capUsd: 0.05 }] : []).map((record) => ({ record })) }),
} as never;
const clock = {
  now: async () => ({ ok: true, instant: new Date().toISOString() }),
  localDate: async () => ({ ok: true, date: "2026-12-16" }) } as never;
const session = { run: async () => {
  const r = await gatedFetch("https://api.elevenlabs.io/v1/text-to-speech/"
    + "21m00Tcm4TlvDq8ikWAM?output_format=mp3_22050_32", { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "Hello.", model_id: "eleven_v4_turbo" }) });
  console.log(`paid call from the host step: HTTP ${r.status}`);
  return { reason: "finished", turns: 1, costMicros: 0, usage: {
    inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
} } as never;
const task = { id: "00000000-0000-4000-8000-0000000000f1",
  client: "lab-client", jobNumber: JOB, agent: "operations-manager",
  artifact: "usage-report", step: "start", todo: "Lab step.",
  builtFrom: [], period: "2026-12", version: 1, state: "running",
  createdAt: "2026-12-16T09:00:00.000Z" } as never;

const runner = createRunner({ root: process.cwd(),
    services: serviceIds(process.cwd()),
    session, clock,
  limits: { maxTurns: 5, maxSeconds: 60, maxCostMicros: 1_000_000 },
  sink: { event: () => undefined }, ids: () => task.id, jobsRoot: ROOT });
const r = await withJobCap(runner, store, ROOT).run("lab-client",
  { task, tools: { call: async () => marketingOk({ output: {} }) } } as never);
console.log(`runner: ${r.ok ? "ok" : r.message}`);
const dir = `${ROOT}/clients/C-9999/jobs/${JOB}-lab`;
console.log(readUsage(dir).map((l: unknown) => JSON.stringify(l)).join("\n"));
