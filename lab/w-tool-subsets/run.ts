// Live proof (LEDGER 4kg): each website-path role runs through the real
// runner from its own agent file with the real tool set of its step
// (no trimming wrapper). MODE=before shows the model all 41 tools of
// the file instead (what the code did before this unit), for the cost
// to set against. MODE=multi runs one three-part task for the turns.
// Run from packages/runner:
//   node --import tsx ../../lab/w-tool-subsets/run.ts [roles...]
// Cost is the SDK's own figure (Anthropic calls are not metered by
// usage.mjs). No cost cap by default; TS_TOTAL and TS_LIMIT (micro-USD)
// set one if wanted.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marketingOk } from "../../packages/marketing/src/marketing/index";
import {
  createRunner, sdkSession, serviceIds,
} from "../../packages/runner/src";
import { readAgentFile } from "../../packages/runner/src/definition";
import { sessionTools } from "../../packages/runner/src/tools";
import type { ModelSession, RunEvent, RunUsage }
  from "../../packages/runner/src/types";
import { QUESTIONS } from "../flow-map/knowledge-questions";
import { REWORDED } from "../w-knowledge-access/questions";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const MODE = process.env["TS_MODE"] ?? "after";
const OUT = process.env["TS_OUT"] ?? `/tmp/tool-subsets-${MODE}`;
const TOTAL = Number(process.env["TS_TOTAL"] ?? Number.MAX_SAFE_INTEGER);
const LIMIT = Number(process.env["TS_LIMIT"] ?? Number.MAX_SAFE_INTEGER);
const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
process.env["MF_JOBS_ROOT"] = `${OUT}/jobs`;
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const,
  date: new Date().toISOString().slice(0, 10) }) };
const host = { call: async () => marketingOk({ output: {} }) as never };
const hex = (n: number) => n.toString(16).padStart(12, "0");

type Turn = { n: number; usd: number; fresh: number; read: number;
  write: number; out: number };
// dollars per million tokens (Sonnet 3, Opus 15); an estimate
// for the per-turn split only: the run total is the SDK's own figure
const PRICE = (m: string) => /sonnet/i.test(m)
  ? { i: 3, r: 0.3, w: 3.75, o: 15 } : { i: 15, r: 1.5, w: 18.75, o: 75 };

/** The session, wrapped only to count each turn and, for MODE=before,
 * to show all the tools the file lists. Nothing is removed. */
function counted(base: ModelSession, role: string, turns: Turn[],
  shownNames: string[]): ModelSession {
  return { run: (r) => {
    const all = MODE === "before"
      ? sessionTools(readAgentFile(ROOT, role)) : r.tools;
    shownNames.push(...all.map((t) => t.name));
    let last: RunUsage = { inputTokens: 0, outputTokens: 0,
      cachedTokens: 0 };
    const p = PRICE(r.model);
    return base.run({ ...r, tools: all, emit: (e) => {
      if (e.kind === "turn") {
        const d = { fresh: e.usage.inputTokens - last.inputTokens,
          read: e.usage.cachedTokens - last.cachedTokens,
          out: e.usage.outputTokens - last.outputTokens };
        last = e.usage;
        // input counts what was written to the cache too (sdk-session);
        // priced here as a write, so a first turn reads as the upper bound
        turns.push({ n: e.turns, fresh: d.fresh, read: d.read, write: 0,
          out: d.out, usd: (d.fresh * p.w + d.read * p.r + d.out * p.o)
            / 1e6 });
      }
      r.emit(e);
    } });
  } };
}

const asked = QUESTIONS.map((q) => ({ ...q, kind: "asked" }));
const reworded = REWORDED.map((q) => ({ ...q, kind: "reworded" }));
const all = [...asked, ...reworded];
const multi = MODE === "multi";
const jobs = multi ? [{ role: "creative-director", kind: "multi",
  artifact: "website-concept", file: "checklists/pre-handoff.md",
  expect: /\b20\b|twenty/i,
  question: "Three lookups, one after the other, each from a different "
    + "file of your own skills; answer all three in one message and name "
    + "each file. (1) From your pre-handoff checklist: the longest, in "
    + "words, that the single promise of a creative brief may run. (2) "
    + "From your sign-assessments checklist: what must be true before you "
    + "sign an assessment. (3) From the website order playbook: the first "
    + "step of the website order." }]
  : all.filter((q) => only.length === 0 || only.includes(q.role)
    && q.kind === "asked");
let n = 0;
let spent = 0;
const rows: string[] = [];
for (const q of jobs) {
  if (spent > TOTAL) { rows.push(`| ${q.role} | not run: cap |`);
    continue; }
  const events: RunEvent[] = [];
  const turns: Turn[] = [];
  const shown: string[] = [];
  const runner = createRunner({ root: ROOT,
    services: serviceIds(ROOT),
    session: counted(sdkSession(
    process.env["MARKETING_RUNNER_CLAUDE"]), q.role, turns, shown), clock,
  limits: { maxTurns: 14, maxSeconds: 300, maxCostMicros: LIMIT },
  sink: { event: (e) => { events.push(e); } },
  ids: () => `00000000-0000-4000-8000-${hex(n += 1)}` });
  const task = { id: `00000000-0000-4000-9000-${hex(n += 1)}`,
    client: "internal", jobNumber: "INT-tool-subsets", agent: q.role,
    artifact: q.artifact, step: "start", todo: q.question, builtFrom: [],
    period: "2026-12", version: 1, state: "running" as const,
    createdAt: new Date().toISOString() };
  const res = await runner.run("internal", { task: task as never,
    tools: host as never });
  if (!res.ok) console.log("REFUSED", JSON.stringify(res).slice(0, 300));
  const end = events.find((e) => e.kind === "end");
  const start = events.find((e) => e.kind === "start");
  const said = events.filter((e) => e.kind === "message"
    && e.role === "assistant").map((e) => (e as { text: string }).text);
  const answer = (said.at(-1) ?? "").replace(/\s+/g, " ").trim();
  if (end?.kind !== "end" || start?.kind !== "start") continue;
  spent += end.costMicros;
  const sent = shown.filter((x) => !["read", "glob", "grep",
    "knowledge_search"].includes(x)).length;
  const right = q.expect.test(answer);
  writeFileSync(`${OUT}/${q.role}-${q.kind}.json`, JSON.stringify({
    events, turns }, null, 1));
  rows.push(`| ${q.role} | ${start.model.replace("claude-", "")} | ${
    sent} | ${end.turns} | ${(end.costMicros / 1e6).toFixed(4)} | ${
    end.usage.cachedTokens} | ${end.cacheWriteTokens} | ${end.reason} | ${
    right ? "right" : "check"} | ${turns.map((t) => `${t.n}:${
      t.usd.toFixed(3)}`).join(" ")} |`);
  console.log(q.role, q.kind, MODE, `tools ${sent}`, `turns ${end.turns}`,
    `USD ${(end.costMicros / 1e6).toFixed(4)}`, `read ${end.usage
      .cachedTokens}`, `write ${end.cacheWriteTokens}`, end.reason,
  right ? "right" : "CHECK", answer.slice(0, 120));
}
writeFileSync(`${OUT}/table.md`, `| role | model | custom tools shown | `
  + `turns | USD | cache read tok | cache write tok | end | answer | `
  + `per turn (n:USD est.) |\n|---|---|---|---|---|---|---|---|---|---|\n${
    rows.join("\n")}\n\ntotal USD ${(spent / 1e6).toFixed(4)}\n`);
console.log(`total USD ${(spent / 1e6).toFixed(4)}`);
