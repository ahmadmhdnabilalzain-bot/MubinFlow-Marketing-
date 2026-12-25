// The calls of the door A/B (LEDGER 4vh): a maker through today's door
// (arm A) or the lean door (arm B), and the blind judge. Every call is
// a seat call (the Claude command line, no Anthropic API: 4us) through
// the usage gateway (`gatedCommand`): one usage line and one spend line
// with job INT-door-ab. Unlike `claudeAsk`, the answer is kept when the
// gates flag it, so rule faults are counted, not lost. Arm B swaps only
// the door's text (the gateway still opens today's door for the call's
// record and gates); its own prefix is measured here.
import crypto from "node:crypto";
import { spawnClaude } from "./claude-spawn.mjs";
import { aliasOf } from "./claude-ask.mjs";
import { RuleBreach, withKnowledge, withPassages } from "./model-door.mjs";
import { leanMessage } from "./lean-door.mjs";
import { claudeUnits } from "./prompt-cache.mjs";
import { estimateSeatTokens, estimateSeatUsd } from "./seat-cost.mjs";
import { gatedCommand, withUsage } from "./usage.mjs";

export const JOB = "INT-door-ab";
export const SYSTEM = (role) => `You are the ${role} of a UAE marketing `
  + "agency, answering a client's request inside an order. Use the rules "
  + "and knowledge you were given. Deliver exactly what the task asks, "
  + "as the finished text the client would read, with no preamble.";

/** One seat call: the result line of the Claude command. */
export function runSeat(model, system, text) {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", model, "--input-format", "stream-json",
      "--output-format", "stream-json", "--verbose", "--tools", "",
      "--no-session-persistence", "--disable-slash-commands",
      "--strict-mcp-config", "--setting-sources", "local",
      "--system-prompt", system];
    const p = spawnClaude(args);
    let out = ""; let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => {
      const line = out.split("\n").filter((l) => l.includes('"result"'))
        .map((l) => { try { return JSON.parse(l); } catch { return null; } })
        .findLast((j) => j?.type === "result");
      if (line) return resolve(line);
      reject(new Error(`claude exited ${c}: ${(err || out).slice(-300)}`));
    });
    p.stdin.end(`${JSON.stringify({ type: "user", message: { role: "user",
      content: [{ type: "text", text }] } })}\n`);
  });
}

/** The cache and token figures of one result line. */
export const meterOf = (j) => ({
  input: j.usage?.input_tokens ?? 0, output: j.usage?.output_tokens ?? 0,
  cacheRead: j.usage?.cache_read_input_tokens ?? 0,
  cacheWrite: j.usage?.cache_creation_input_tokens ?? 0 });

/** The door text with `swap.from` replaced by `swap.to` (arm A of the
 * split A/B: the split door made into today's door); refuses when the
 * door does not carry `from`, so an arm is never silently the other. */
export function swapped(text, swap) {
  if (!swap) return text;
  if (!text.includes(swap.from)) throw new Error(
    "the door does not carry the digest copy to swap");
  return text.replace(swap.from, () => swap.to);
}

/** One metered call. `lean` (arm B) is an assembleLean result: its
 * text is sent in place of today's door text. Returns the answer, the
 * gate faults, the cost, the time and the meter, whatever the gates
 * said. ctx: { step, role, service, root, dir, order }. */
export async function ask(ctx, { model, system, task, stepKind, lean,
  swap }) {
  const alias = aliasOf(model);
  const got = {};
  const t0 = Date.now();
  const spec = { provider: "anthropic", model, query: task, stepKind,
    estimateUsd: (k) => estimateSeatUsd(alias, lean ? `${lean.text}`
      : withKnowledge(system, k), task, 0),
    expectTokensIn: (k) => estimateSeatTokens(lean ? lean.text
      : withKnowledge(system, k), task, 0) };
  let faults = [];
  try {
    const who = { job: JOB, service: ctx.service, ...ctx };
    await withUsage(who, () => gatedCommand(spec,
      async (k) => {
        const sys = lean ? `${lean.prefix}\n\n${system}\n\n${lean.tail}\n\n${
          lean.order}` : swapped(withKnowledge(system, k), swap);
        const msg = lean ? leanMessage(task, lean) : withPassages(task, k);
        got.system = sys;
        const j = await runSeat(model, sys, msg);
        if (j.is_error) throw new Error(`claude failed: ${j.result}`);
        got.text = j.result; got.j = j;
        got.k = { prefix: k.prefix, passages: k.passages.length };
        return { text: j.result, costUsd: j.total_cost_usd ?? 0,
          model: Object.keys(j.modelUsage ?? {})[0] ?? model,
          requestId: j.session_id, units: claudeUnits(j.usage) };
      }));
  } catch (err) {
    if (!(err instanceof RuleBreach) || !got.text) throw err;
    faults = err.faults;
  }
  return { text: got.text, faults, costUsd: got.j.total_cost_usd ?? 0,
    seconds: Math.round((Date.now() - t0) / 100) / 10,
    meter: meterOf(got.j), systemChars: got.system.length,
    model: Object.keys(got.j.modelUsage ?? {})[0] ?? model };
}

/** The arm shown first to the judge for a brief: a fixed coin of its
 * id, so a re-run keeps the order and the judge cannot tell the arm. */
export const firstArm = (id) => crypto.createHash("sha256")
  .update(`door-ab:${id}`).digest()[0] % 2 === 0 ? "A" : "B";

/** The judge's task: the brief and two blind answers, 1 and 2. */
export function judgeTask(brief, answers) {
  const [one, two] = firstArm(brief.id) === "A"
    ? [answers.A, answers.B] : [answers.B, answers.A];
  return [`Client: ${brief.business}`, `Audience: ${brief.audience}`,
    `Goal: ${brief.goal}`, `Task: ${brief.task}`, "",
    "Two agency answers follow, in random order. You do not know who "
    + "made which. Judge which is stronger FOR THIS CLIENT: fit to the "
    + "audience and goal, specificity, ambition, craft, and use of the "
    + "agency's rules and knowledge.", "", "## Answer 1", one, "",
    "## Answer 2", two, "",
    'Reply with JSON only: {"stronger":1 or 2,"why":["line","line",'
    + '"line"],"faults":{"1":["rule fault you see"],"2":[]}}. "why" is '
    + "exactly three lines. List only real breaks of the rules you "
    + "carry (empty list when none)."].join("\n");
}

/** The judge's JSON, read; maps the answer number back to the arm. */
export function readJudge(text, id) {
  const m = /\{[\s\S]*\}/.exec(text ?? "");
  if (!m) throw new Error("the judge gave no JSON");
  const j = JSON.parse(m[0]);
  if (![1, 2].includes(Number(j.stronger))) throw new Error(
    "the judge named no stronger answer");
  const arm = (n) => (n === 1) === (firstArm(id) === "A") ? "A" : "B";
  const faults = { A: [], B: [] };
  for (const n of [1, 2]) faults[arm(n)] = [].concat(j.faults?.[n] ?? []);
  return { winner: arm(Number(j.stronger)), why: [].concat(j.why ?? [])
    .slice(0, 3), faults };
}
