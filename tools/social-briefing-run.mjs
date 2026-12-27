#!/usr/bin/env node
// The live proof of the briefing agent (LEDGER 4kg, 4um, 4ui): plays
// each persona of evals/social-briefing/scenarios.json with a Sonnet
// client against the briefing agent (Sonnet, through the knowledge
// door), grades the chat, files transcript and score under
// docs/verification/social-briefing/<run>/, and logs cost expected
// against actual per call, flagging overruns. No cap is set.
//   node tools/social-briefing-run.mjs [--only s01,s05] [--jobs 8]
//     [--max-turns 20] [--run name] [--first-alone] --pay
// Run by hand, never by the program: it refuses to start without --pay.
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AGENT_SYSTEM, agentTask, clientSystem, clientTask } from
  "./social-briefing-prompts.mjs";
import { closingIndex } from "./social-briefing-check.mjs";
import { gradeChat } from "./social-briefing-grade.mjs";
import { costLine, EXPECTED, realAsks } from "./social-briefing-ask.mjs";
import { fileScenario, fileSummary } from "./social-briefing-file.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SCENARIOS = path.join(ROOT, "evals", "social-briefing",
  "scenarios.json");

export const loadScenarios = (f = SCENARIOS) =>
  JSON.parse(fs.readFileSync(f, "utf8")).scenarios;

/** From this agent message the price step is open (the door's gate); the
 * first five are never the place for a price. */
export const PRICE_FROM = 6;

const clean = (t) => t.replace(/^\s*(You|Agent|Client)\s*:\s*/i, "").trim();

/** Plays one persona: the agent speaks first; the chat ends with the
 * agent's message that gives the price and the client's one reply. */
export async function play(s, asks, { maxTurns = 20 } = {}) {
  const chat = []; const costs = []; const breaches = [];
  for (let n = 1; n <= maxTurns; n += 1) {
    const task = agentTask(s, chat);
    // MF_BRIEFING_QUERY=chat makes the query the whole chat (a cache probe)
    const query = process.env.MF_BRIEFING_QUERY === "chat" ? task
      : agentTask(s, []);
    const a = await asks.agent(AGENT_SYSTEM, task, `${s.id}-a${n}`, query,
      n < PRICE_FROM ? "briefing" : "briefing-price");
    costs.push(costLine("agent", a.costUsd, EXPECTED[n === 1
      ? "agentFirst" : "agent"]));
    chat.push({ who: "agent", text: clean(a.text) });
    breaches.push(...(a.breaches ?? []));
    const closed = closingIndex(chat.filter((m) => m.who === "agent")
      .map((m) => m.text)) >= 0;
    const c = await asks.plain("client", clientSystem(s), clientTask(chat));
    costs.push(costLine("client", c.costUsd));
    chat.push({ who: "client", text: clean(c.text) });
    if (closed) return { chat, costs, breaches, closed: true };
  }
  return { chat, costs, breaches, closed: false };
}

/** Plays and grades one persona; never throws: a failure is a result. */
export async function runOne(s, asks, opts = {}) {
  const t0 = Date.now();
  try {
    const p = await play(s, asks, opts);
    const g = await gradeChat(s, p.chat, asks);
    const costs = [...p.costs, ...g.costs.map((c) => costLine(c.kind,
      c.usd))];
    const { closed } = p;
    if (!closed) g.checks.faults.price.push("the chat did not reach the "
      + "last step in the turn limit");
    return { id: s.id, s, chat: p.chat, closed, breaches: p.breaches,
      secs: Math.round((Date.now() - t0) / 1000), ...g, costs,
      pass: g.pass && closed, checks: { faults: g.checks.faults,
        ok: g.checks.ok && closed } };
  } catch (e) {
    return { id: s.id, s, chat: [], costs: [], pass: false, error:
      e.message, secs: Math.round((Date.now() - t0) / 1000) };
  }
}

/** A pool of `n` workers over the list. */
async function pool(list, n, fn) {
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) },
    async () => { while (next < list.length) {
      const i = next++; out[i] = await fn(list[i]); } }));
  return out;
}

/** Rewrites summary.md from the filed <id>.json scores of `dir`. */
export function summarise(dir) {
  const all = fs.readdirSync(dir).filter((f) => /^s\d.*\.json$/.test(f))
    .sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f),
      "utf8")));
  fileSummary(dir, all);
  return all;
}

export async function main(argv, asks = realAsks) {
  const a = Object.fromEntries(argv.map((x, i) => x.startsWith("--")
    ? [x.slice(2), argv[i + 1]?.startsWith("--") ? true : argv[i + 1] ?? true]
    : []).filter((x) => x.length));
  if (a.summarise) return summarise(String(a.summarise));
  if (!a.pay) throw new Error("the paid run is run by hand: add --pay");
  const only = a.only ? String(a.only).split(",") : null;
  const list = loadScenarios().filter((s) => !only
    || only.some((o) => s.id.startsWith(o)));
  const run = a.run ?? new Date().toISOString().slice(0, 10);
  const dir = path.join(ROOT, "docs", "verification", "social-briefing", run);
  const opts = { maxTurns: Number(a["max-turns"] ?? 20) };
  const work = (s) => runOne(s, { agent: asks.agent, plain: (k, sy, t) =>
    asks.plain(k, sy, t) }, opts).then((r) => { fileScenario(dir, r);
    console.log(`${r.pass ? "PASS" : "FAIL"} ${r.id} ${r.score ?? "-"} `
      + `${r.error ?? ""}`); return r; });
  const first = a["first-alone"] ? [await work(list[0])] : [];
  const rest = await pool(list.slice(first.length), Number(a.jobs ?? 8), work);
  const all = [...first, ...rest];
  fileSummary(dir, all);
  console.log(`${all.filter((r) => r.pass).length}/${all.length} passed`);
  return all;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message); process.exit(1);
  });
}
