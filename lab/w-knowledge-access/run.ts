// Live knowledge proof (LEDGER 4kg, 4lp): each website-path role runs
// through the real runner from its own agent file and answers one
// question that only its own pack answers; then five questions in
// other words. Run from packages/runner:
//   node --import tsx ../../lab/w-knowledge-access/run.ts [roles...]
// Cost is the SDK's own figure (Anthropic calls are not metered by
// usage.mjs). The total stops at TOTAL_MICROS.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marketingOk } from "../../packages/marketing/src/marketing/index";
import {
  createRunner, sdkSession, serviceIds,
} from "../../packages/runner/src";
import type { RunEvent } from "../../packages/runner/src/types";
import { readAgentFile } from "../../packages/runner/src/definition";
import { buildFullSystemPrompt } from "../../packages/runner/src/prompt";
import type { ModelSession } from "../../packages/runner/src/types";
import { QUESTIONS, type Q } from "../flow-map/knowledge-questions";
import { REWORDED } from "./questions";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const OUT = process.env["KNOW_OUT"] ?? "/tmp/knowledge-access";
const TOTAL_MICROS = Number(process.env["KNOW_TOTAL"] ?? 2_000_000);
// KNOW_BEFORE=1 runs the earlier prompt (the whole agent file, no
// preload) for the "before" cost. The model is shown only these
// tools, so that the 114 KB of tool schemas (the same before and
// after) do not eat the cap; the runner still lists them all.
const BEFORE = process.env["KNOW_BEFORE"] === "1";
const SHOWN = ["read", "glob", "grep", "knowledge_search", "task_update"];
const RESERVE = 150_000;
const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
process.env["MF_JOBS_ROOT"] = `${OUT}/jobs`;
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const,
  date: new Date().toISOString().slice(0, 10) }) };
const host = { call: async () => marketingOk({ output: {} }) as never };
const hex = (n: number) => n.toString(16).padStart(12, "0");
const shown = (base: ModelSession, role: string): ModelSession => ({
  run: (r) => base.run({ ...r, tools: r.tools.filter((t) =>
    SHOWN.includes(t.name)), ...(BEFORE ? { system: buildFullSystemPrompt(
    readAgentFile(ROOT, role)), first: r.first.split(
    "\nRules and do's and don'ts")[0] as string } : {}) }) });
let n = 0;
let spent = 0;
const rows: string[] = [];
const all: [string, Q][] = [...QUESTIONS.map((q): [string, Q] =>
  ["asked", q]), ...REWORDED.map((q): [string, Q] => ["reworded", q])];
const wanted = all.filter(([k, q]) => only.length === 0 || only.includes(
  k === "reworded" ? `${q.role}:reworded` : q.role));

for (const [kind, q] of wanted) {
  const limit = Number(process.env["KNOW_LIMIT"] ?? 1_500_000);
  if (spent + RESERVE > TOTAL_MICROS) {
    rows.push(`| ${q.role} | ${kind} | not run: the cap | | | | |`);
    continue;
  }
  const events: RunEvent[] = [];
  const runner = createRunner({ root: ROOT,
    services: serviceIds(ROOT),
    session: shown(sdkSession(
    process.env["MARKETING_RUNNER_CLAUDE"]), q.role), clock,
  limits: { maxTurns: 12, maxSeconds: 240, maxCostMicros: limit },
  sink: { event: (e) => { events.push(e); } },
  ids: () => `00000000-0000-4000-8000-${hex(n += 1)}` });
  const task = { id: `00000000-0000-4000-9000-${hex(n += 1)}`,
    client: "internal", jobNumber: "INT-knowledge-access", agent: q.role,
    artifact: q.artifact, step: "start", todo: q.question, builtFrom: [],
    period: "2026-12", version: 1, state: "running" as const,
    createdAt: new Date().toISOString() };
  const res = await runner.run("internal", { task: task as never,
    tools: host as never });
  if (!res.ok) console.log("REFUSED", JSON.stringify(res).slice(0, 400));
  const end = events.find((e) => e.kind === "end");
  const said = events.filter((e) => e.kind === "message"
    && e.role === "assistant").map((e) => (e as { text: string }).text);
  const answer = (said.at(-1) ?? "").replace(/\s+/g, " ").trim();
  const read = end?.kind === "end" ? end.packFilesRead : [];
  const hits = end?.kind === "end" ? end.knowledgeHits : [];
  const cost = end?.kind === "end" ? end.costMicros : 0;
  const state = end?.kind === "end" ? end.reason : "no end";
  spent += cost;
  const stem = (q.file.split("/").pop() ?? "").replace(/\.md$/, "");
  const right = q.expect.test(answer);
  const cites = answer.toLowerCase().includes(stem.toLowerCase());
  const reached = [...read, ...hits].some((f) => f.endsWith(q.file));
  const verdict = right && cites && reached ? "pass"
    : `fail (${right ? "" : "wrong "}${cites ? "" : "no-cite "}${
      reached ? "" : "no-reach"})`.replace(" )", ")");
  writeFileSync(`${OUT}/${q.role}-${kind}${BEFORE ? "-before" : ""}.json`, JSON.stringify(events, null,
    1));
  rows.push(`| ${q.role} | ${kind} | ${q.question} | ${answer.slice(0, 260)
  } | ${q.file}: read ${read.some((f) => f.endsWith(q.file)) ? "yes" : "no"
  }, searched ${hits.some((f) => f.endsWith(q.file)) ? "yes" : "no"} | ${
    verdict} (${state}) | ${(cost / 1e6).toFixed(4)} |`);
  console.log(q.role, kind, verdict, state, cost);
}
writeFileSync(`${OUT}/table.md`, `| role | kind | question | answer | file | `
  + `verdict | USD |\n|---|---|---|---|---|---|---|\n${rows.join("\n")}\n\n`
  + `total USD ${(spent / 1e6).toFixed(4)}\n`);
console.log(`total USD ${(spent / 1e6).toFixed(4)}`);
