// Live knowledge proof (LEDGER 4kg, 4ln): each role on the website
// path runs through the real runner from its own agents/<role>/agent.md
// and answers one question only its own pack answers. Run from
// packages/runner: node --import tsx ../../lab/flow-map/knowledge-run.ts
// Anthropic calls are not metered by usage.mjs; cost is the SDK's.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marketingOk } from "../../packages/marketing/src/marketing/index";
import {
  createRunner, sdkSession, serviceIds,
} from "../../packages/runner/src";
import type { RunEvent } from "../../packages/runner/src/types";
import { QUESTIONS } from "./knowledge-questions";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const OUT = process.env["KNOW_OUT"] ?? "/tmp/flow-map-know";
const LIMITS = { maxTurns: 12, maxSeconds: 180, maxCostMicros: 90_000 };
const TOTAL_MICROS = 1_000_000;
mkdirSync(OUT, { recursive: true });
// MarketingTask.jobNumber only takes C-0000-J000, so the internal job
// is named by the usage gateway's own variables (usage.mjs).
process.env["MF_USAGE_JOB"] = "INT-flow-map";
process.env["MF_USAGE_STEP"] = "knowledge-run";
process.env["MF_JOBS_ROOT"] = `${OUT}/jobs`;
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const,
  date: new Date().toISOString().slice(0, 10) }) };
const host = { call: async () => marketingOk({ output: {} }) as never };
let spent = 0;
let n = 0;
const rows: string[] = [];
for (const q of QUESTIONS) {
  if (spent + LIMITS.maxCostMicros > TOTAL_MICROS) {
    rows.push(`| ${q.role} | not run: the 1.00 USD cap | | | | |`);
    continue;
  }
  const events: RunEvent[] = [];
  const runner = createRunner({ root: ROOT,
    services: serviceIds(ROOT),
    session: sdkSession(
    process.env["MARKETING_RUNNER_CLAUDE"]), limits: LIMITS, clock,
  sink: { event: (e) => { events.push(e); } },
  ids: () => `00000000-0000-4000-8000-${(n += 1).toString(16)
    .padStart(12, "0")}` });
  const task = { id: `00000000-0000-4000-9000-${(n += 1).toString(16)
    .padStart(12, "0")}`, client: "internal", agent: q.role,
  artifact: q.artifact, step: "start", todo: q.question,
  builtFrom: [], period: "2026-12", version: 1, state: "running" as const,
  createdAt: new Date().toISOString() };
  const res = await runner.run("internal", { task, tools: host as never });
  if (!res.ok) console.log("REFUSED", JSON.stringify(res).slice(0, 400));
  const end = events.find((e) => e.kind === "end");
  const said = events.filter((e) => e.kind === "message"
    && e.role === "assistant").map((e) => (e as { text: string }).text);
  const answer = (said.at(-1) ?? "").replace(/\s+/g, " ").trim();
  const read = end?.kind === "end" ? end.packFilesRead : [];
  const cost = end?.kind === "end" ? end.costMicros : 0;
  spent += cost;
  const right = q.expect.test(answer);
  const opened = read.some((f) => f.endsWith(q.file));
  const verdict = right && opened ? "pass" : right ? "fail: no file read"
    : "fail: wrong";
  writeFileSync(`${OUT}/${q.role}.json`, JSON.stringify(events, null, 1));
  rows.push(`| ${q.role} | ${q.question} | ${answer.slice(0, 300)} | ${
    q.file} (${opened ? "read" : "not read"}; ${read.length} files) | ${
    verdict} | ${(cost / 1e6).toFixed(4)} |`);
  console.log(q.role, verdict, cost);
}
writeFileSync(`${OUT}/table.md`, `${rows.join("\n")}\n\ntotal USD ${
  (spent / 1e6).toFixed(4)}\n`);
console.log(`total USD ${(spent / 1e6).toFixed(4)}`);
