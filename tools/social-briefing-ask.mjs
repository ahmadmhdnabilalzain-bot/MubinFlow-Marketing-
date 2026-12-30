// The model calls of the briefing proof (LEDGER 4kg, 4ui). The briefing
// agent is called through the knowledge door (claudeAsk, role
// social-media-manager, service social-content): the pool opens as it
// does for any seat. The client player, the extractor and the grader
// are the harness's own: plain Sonnet calls with no knowledge, no tools
// and no Opus. Every call logs expected and actual cost; nothing is
// capped (4ui), an overrun is flagged.
import 'tsx';
<<<<<<< HEAD
import { runClaude } from "./lib/claude-run.mjs";
import { withKnowledge, withPassages } from "./lib/model-door.mjs";
||||||| merged common ancestors
import { spawnClaude } from "./lib/claude-spawn.mjs";
import { withKnowledge, withPassages } from "./lib/model-door.mjs";
=======
import { spawnClaude } from "./lib/claude-spawn.mjs";
import { withKnowledge } from "./lib/model-door.mjs";
>>>>>>> origin/claude/w-fourth-join
import { gatedCommand, withUsage } from "./lib/usage.mjs";
import { modelOfAgent }
  from './lib/seat-model.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["client-question"];

export const MODEL = modelOfAgent("social-media-manager");
/** What a call is expected to cost, USD, by kind (the first runs). */
export const EXPECTED = { agent: 0.08, agentFirst: 0.7, client: 0.03,
  extract: 0.05, grade: 0.12 };
export const OVERRUN = 1.5;

/** One cost line: { kind, usd, expected, ratio, flagged }. */
export const costLine = (kind, usd, expected = EXPECTED[kind]) => ({
  kind, usd: Number(usd.toFixed(4)), expected,
  ratio: Number((usd / expected).toFixed(2)),
  flagged: usd > expected * OVERRUN });

async function plainRun(system, task) {
  const { code, out, err } = await runClaude(["-p", "--model", MODEL,
    "--output-format", "json", "--tools", "", "--no-session-persistence",
    "--system-prompt", system], task);
  try {
    const j = JSON.parse(out);
    if (j.is_error) throw new Error(j.result);
    const at = Object.keys(j.modelUsage ?? {});
    if (!at.some((m) => /sonnet/.test(m))) throw new Error(
      `asked for Sonnet, served by ${at}`);
    return j;
  } catch (e) {
    throw new Error(`claude exited ${code}: ${e.message} ` + err.slice(-200));
  }
}

/** The harness's plain asks, with a retry on a transport failure. */
export async function plainAsk(kind, system, task, tries = 2) {
  for (let i = 1; ; i += 1) {
    try {
      const j = await plainRun(system, task);
      return { text: j.result, costUsd: j.total_cost_usd ?? 0, kind };
    } catch (e) {
      if (i >= tries) throw e;
    }
  }
}

const BACK = "\n\nYour reply was refused by a house rule before the "
  + "client saw it:\n";

/** One try at the agent's turn through the door (the Claude command line
 * under the usage gateway: the door packs the rules and the passages of
 * `query`). */
function doorTry(ctx, system, task, query) {
  return withUsage(ctx, () => gatedCommand({ provider: "anthropic", model:
    MODEL, query, estimateUsd: 0.7 }, async (k) => {
    const j = await plainRun(withKnowledge(system, k),
      task);
    const u = j.usage ?? {};
    return { costUsd: j.total_cost_usd ?? 0, text: j.result.trim(),
      kind: "agent", requestId: j.session_id, units: { tokensIn:
        (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
        + (u.cache_read_input_tokens ?? 0), tokensOut: u.output_tokens ?? 0,
      cacheRead: u.cache_read_input_tokens ?? 0,
      cacheWrite: u.cache_creation_input_tokens ?? 0 } };
  }));
}

/** The agent's turn through the door. `query` is the chat's opening
 * words (the form and the study), the same for every turn, so the packed
 * text stays one cacheable block; a changing query would retrieve new
 * passages each turn and pay the whole 150 thousand tokens again (USD
 * 0.6 a turn, seen in the pilot). A reply the door's output rules refuse
 * is sent back with the faults, as the app does, up to twice; the
 * breaches ride on the answer. A transport failure is tried again. */
export async function doorAsk(system, task, step, query, gate) {
  const ctx = { actions: ACTIONS, job: "INT-w-briefing", step,
    role: "social-media-manager",
    service: "social-content", gate };
  const breaches = []; let ask = task; let cost = 0;
  for (let i = 1; ; i += 1) {
    try {
      const a = await doorTry(ctx, system, ask, query);
      return { ...a, costUsd: a.costUsd + cost, breaches };
    } catch (e) {
      if (i >= 4) throw e;
      if (e.faults) {
        breaches.push(...e.faults);
        ask = `${task}${BACK}${e.faults.join("\n")}\nWrite the reply again.`;
      }
    }
  }
}

/** The real asks, in the shape the runner takes (a test swaps them). */
export const realAsks = { agent: doorAsk, plain: plainAsk };
