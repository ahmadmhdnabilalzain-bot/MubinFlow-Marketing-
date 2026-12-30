#!/usr/bin/env node
// Live scenario of chatSession on a real runner step (LEDGER 4ty,
// 4kg): the real runner (createRunner), the real agent file, packs and
// tools list of client-onboarding on the step access-checklist, the
// real usage gateway; the model is a fake session (no model call, USD
// 0). The agent reads a pack file, files an artefact with
// `artifact_submit` and says its answer. Shown: (A) under the shipped
// hold the draft run is made and NOTHING reaches the host's filing
// tool; (B) with the hold flipped in a test config only, draft, Opus
// review, adjust, and one filing of the adjusted artefact.
//   node --import tsx tools/fixtures/gen-loop-chat-scenario.mjs
import { jobHome } from "../lib/job-home.mjs";
import { isRuleRead, ruleAnswer } from "../lib/rule-read-standin.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loopConfig } from "../lib/gen-loop-config.mjs";
import { chatSession } from "../lib/gen-loop-chat.mjs";
import { inTurn } from "../lib/turn-stop.mjs";
import { writeCap } from "../lib/usage.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const { createRunner } = await import("../../packages/runner/src/index.ts");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "loop-session-"));
process.env.MF_JOBS_ROOT = path.join(tmp, "jobs");
const TASK = { id: "00000000-0000-4000-8000-0000000000f1", client:
  "demo-bakery", agent: "client-onboarding", artifact: "access-checklist",
step: "start", todo: "Take the start step on access-checklist version 1.",
builtFrom: [{ artifact: "client-brief", version: 1 }],
period: "2026-12-01-31d", version: 1, state: "running",
createdAt: "2026-12-06T09:00:00.000Z" };
const clock = { now: async () => ({ ok: true, instant:
  "2026-12-06T09:00:00.000Z" }), localDate: async () => ({ ok: true,
  date: "2026-12-06" }) };
const say = (s = "") => console.log(s);
const END = { reason: "finished", turns: 2, costMicros: 1234,
  usage: { inputTokens: 10, outputTokens: 5, cachedTokens: 3 } };

/** The fake model: reads a pack file, files an artefact, answers. */
function fakeModel(log) {
  let n = 0;
  return { run: async (r) => {
    n += 1;
    log.runs.push({ model: r.model, segments: /segment \S+\//.test(
      r.first) });
    await r.dispatch("glob", { pattern: "uae-market/*.md" });
    await r.dispatch("artifact_submit", { text: `checklist v${n}` });
    const outcomes = "\n```outcomes\n" + JSON.stringify({ outcomes: [
      { index: 0, status: "applied" }, { index: 1, status: "refused",
        reason: "already in the brief" }] }) + "\n```";
    r.emit({ kind: "message", text: `answer v${n}${n === 2 ? outcomes
      : ""}` });
    return { ...END };
  } };
}

const review = (log) => async (a) => {
  if (isRuleRead(a)) return { text: ruleAnswer(a.task), costUsd: 0,
    model: a.model };
  log.reviews.push(a.model);
  if (a.system.startsWith("Confirm or not")) return { costUsd: 0,
    text: '{"settled":true,"words":"I accept it."}', model: a.model };
  return { text: JSON.stringify({ adjustments: [{ what: "shorter",
    where: "item 1", rule: "document-shapes" }, { what: "name the "
    + "owner", where: "item 2", rule: "document-shapes" }], checked: [] }),
  costUsd: 0.02, model: a.model }; };

async function run(title, config, jobName) {
  const log = { runs: [], reviews: [], host: [], events: [], recs: [] };
  writeCap(jobHome(process.env.MF_JOBS_ROOT, jobName), 100);
  const host = { call: async (name, input) => { log.host.push(
    `${name}${input?.text ? `:${input.text}` : ""}`);
  return { ok: true, value: { output: { fine: true } } }; } };
  const runner = createRunner({ root: ROOT, clock, limits: { maxTurns: 10,
    maxSeconds: 30, maxCostMicros: 5_000_000 }, jobsRoot:
    process.env.MF_JOBS_ROOT, services: ["website"],
  session: chatSession(fakeModel(log), { ask: review(log), config,
    onRecord: (r) => log.recs.push(r) }),
  sink: { event: (e) => { log.events.push(e); } },
  ids: () => "00000000-0000-4000-8000-000000000001" });
  // a chat reply answers a client message, and names it
  const res = await inTurn({ message: `${jobName}/m1` }, () =>
    runner.run(TASK.client, { task: { ...TASK, jobNumber: jobName },
      tools: host }));
  say(title);
  say(`  runner result: ${res.ok ? `run ${res.run.state}`
    + (res.run.errorData ? ` (${res.run.errorData})` : "") : res.code}`);
  say(`  model runs: ${log.runs.map((x) => x.model).join(", ")}; segments `
    + `in the first message: ${log.runs.every((x) => x.segments)}`);
  say(`  Opus reviews: ${log.reviews.join(", ") || "none"}`);
  say(`  host tool calls (the filing tool is artefact_submit): `
    + `${log.host.join(" | ") || "none"}`);
  const said = log.events.filter((e) => e.kind === "message"
    && e.role === "assistant").map((e) => e.text);
  say(`  answer said to the sink: ${JSON.stringify(said)}`);
  const r0 = log.recs[0];
  say(`  loop record: ${r0 ? `${r0.status}${r0.note ? ` (${r0.note})` : ''}`
    + `, pool ${r0.pool.segments.map((x) => x.id).join(',')}` : 'none'}`);
}

say("PART A: the shipped hold (4ua): the chat reply is live");
const stub = { ...loopConfig(), stubPool: loopConfig().testStubPool };
await run("held", stub, "INT-w-loop-chat-held");
say();
say("PART B: hold flipped in a test config only");
await run("open", { ...stub, reviewHold: { held: false } },
  "INT-w-loop-chat-open");
