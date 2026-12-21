// One real council sitting on the session (LEDGER 4kg, 4us: no API
// key): the strategist seat (Sonnet) is asked a round-1 question for
// the website service (the real round-1 question of our own site's
// order), through the metered council path. Prints the time to the
// first model event and the cache figures of its usage line.
// PHASE=draft gives the seat the 60 turns its 24-page packet needs.
// Run: PHASE=draft node --import tsx lab/w-council-speed/live-sitting.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
const job = process.env.MF_USAGE_JOB ?? "INT-council-pages";
const { councilInput } = await import(
  `${repo}/tools/lib/visual-flow-council.mjs`);
const order = JSON.parse(fs.readFileSync(path.join(repo, "jobs",
  "mubinflow-ae-site", "order.json"), "utf8"));
const input = await councilInput(order, { "job-number": job,
  screens: path.join(repo, "lab/w-site-mubinflow/council/screens.json") });
const prompts = await import(`${repo}/packages/marketing/src/marketing/`
  + "services/council-prompts.ts");
const contract = await import(`${repo}/packages/contract/src/index.ts`);
const kept = contract.marketingBrandKept(input.brandSource, undefined);
const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "council-pages-"));
fs.mkdirSync(path.join(jobs, "internal", job), { recursive: true });
process.env.MF_JOBS_ROOT = jobs;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "council-sit-"));
const { marketingCouncilMembers } = await import(
  `${repo}/packages/runner/src/council-members.ts`);
const seats = marketingCouncilMembers(job, { root: repo, dir,
  service: "website" });
const seat = seats.find((s) => s.id === "claude-sonnet");
const events = path.join(dir, "agent-events", "claude-sonnet.jsonl");
const t0 = Date.now();
let first = null;
const poll = setInterval(() => {
  if (first === null && fs.existsSync(events)
    && fs.statSync(events).size > 0) first = Date.now() - t0;
}, 20);
let a = { costUsd: 0, text: "" }, failed = null;
try { a = await seat.ask({ phase: process.env.PHASE ?? "brainstorm",
  system: prompts.COUNCIL_SYSTEM,
  prompt: prompts.brainstormPrompt(input, kept, true),
  signal: new AbortController().signal }); } catch (e) {
  failed = String(e.message ?? e);
}
clearInterval(poll);
const total = Date.now() - t0;
const lines = fs.readFileSync(path.join(jobs, "internal", job,
  "usage.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const line = lines.find((l) => l.outcome === "ok") ?? lines.at(-1);
const evs = fs.existsSync(events) ? fs.readFileSync(events, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
const tools = evs.filter((e) => e.kind === "tool").map((e) => e.name + (e.input?.cursor !== undefined ? "#" + e.input.cursor : "") + (e.input?.path ? ":" + String(e.input.path).slice(-40) : ""));
const endEv = evs.find((e) => e.kind === "end");
const ev = fs.existsSync(events) ? fs.readFileSync(events, "utf8").trim()
  .split("\n").map((l) => JSON.parse(l).kind) : [];
console.log(JSON.stringify({ firstModelEventMs: first, totalMs: total,
  failed, costUsd: a.costUsd, answerChars: a.text.length,
  end: endEv && { reason: endEv.reason, turns: endEv.turns, usage: endEv.usage, cacheRead: endEv.cacheReadTokens, cacheWrite: endEv.cacheWriteTokens }, outcome: line?.outcome, units: line?.units, micros: line?.micros,
  poolServices: line?.pool?.services,
  tools: tools, eventKinds: ev.reduce((m, k) => ({ ...m, [k]: (m[k] ?? 0) + 1 }), {}) }));
