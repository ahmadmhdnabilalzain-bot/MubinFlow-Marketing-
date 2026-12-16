// Live run: the creative director on gemini-4-carbon through the real
// runner and the Google relay. A picture of the repo comes back in a
// tool reply; the question is one only its pack answers. Run twice, to
// show the second reading the cache. Cap USD 2.00 in all (1.00 first, 1.00 more on the lead's word), internal job.
// Usage: NODE_USE_ENV_PROXY=1 MARKETING_GEMINI_RELAY=https://mf-gemini-relay.mubinflow.workers.dev \
//   MF_JOBS_ROOT=lab/w-cd-gemini/jobs node --import tsx lab/w-cd-gemini/run.mts
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { marketingOk, marketingTestClock, type MarketingToolHost }
  from "../../packages/marketing/src/marketing";
import { createRunner, sdkSession } from "../../packages/runner/src";
import { fileSink } from "../../packages/runner/scripts/record";
import { jobDir, writeCap } from "../../tools/lib/usage.mjs";

const ROOT = path.resolve(".");
const OUT = path.join(ROOT, "lab/w-cd-gemini/run");
const JOB = "INT-cd-gemini";
const PICTURE = path.join(ROOT, "lab/landing-concepts/c1.jpg");
const jobs = path.resolve(process.env["MF_JOBS_ROOT"] ?? "lab/w-cd-gemini/jobs");
writeCap(jobDir(jobs, JOB) as string, 2.0);

const host: MarketingToolHost = { call: async (name) => marketingOk({
  output: name === "artifact_read" ? { facts: "The client's landing "
    + "concept picture, c1, is attached.", images: [{ path: PICTURE,
    mediaType: "image/jpeg" }] } : { ok: true } }) as never };

const TODO = "Look at the picture the host gives with artifact_read "
  + "(client-brief). Then use knowledge_search on your own pack to find "
  + "the order in which you judge a design, and cite the file you read. "
  + "Say, in a few lines: the order of judgement, and what you really see "
  + "in the picture (name its main parts, colours and any text you can "
  + "read), judged by step 1 and step 2 of that order.";
const task = { id: "00000000-0000-4000-8000-0000000000c1",
  client: "mubinflow-internal", agent: "creative-director" as const,
  artifact: "client-brief", step: "start", todo: TODO, builtFrom: [],
  period: "2026-12", version: 1, state: "running" as const,
  createdAt: "2026-12-16T09:00:00.000Z", jobNumber: JOB };

for (const n of [3]) {
  mkdirSync(OUT, { recursive: true });
  const runner = createRunner({ root: ROOT, session: sdkSession(),
    sink: fileSink(OUT, `run-${n}`), jobsRoot: jobs,
    clock: marketingTestClock().port, ids: () => task.id,
    limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 800_000 } });
  const r = await runner.run(task.client, { task, tools: host });
  writeFileSync(path.join(OUT, `result-${n}.json`), JSON.stringify(r, null, 1));
  console.log(n, JSON.stringify(r.ok ? r.run : r));
}
