#!/usr/bin/env node
// One metered call of Claude, by the Claude command line, for a seat of
// the agency (LEDGER 4me, 4mn). The call goes through the usage
// gateway (tools/lib/usage.mjs, `gatedCommand`): it needs a job number
// and a step, is refused past the job's cap, and adds a line to the
// job's usage.jsonl with the model and the cost the command reports.
//   node tools/claude-seat.mjs --model claude-opus-5-5 --system s.md
//     --task t.md --out answer.md --job INT-w-arabic --step gate-x
import { spawnClaude } from "./lib/claude-spawn.mjs";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ensureReferences } from "./lib/ensure-references.mjs";
import { seatWorkProblem } from "./lib/seat-work.mjs";
import { seatCapUsd, seatCostProblem } from "./lib/seat-cost.mjs";
import { withKnowledge } from "./lib/model-door.mjs";
import { gatedCommand, withUsage } from "./lib/usage.mjs";

/** What one call is held at against the cap, by model: about twice the
 * cost seen in the first run (Opus 0.065, Sonnet 0.03 a call). */
export const ESTIMATE_USD = { opus: 0.15, sonnet: 0.06, haiku: 0.02 };
export const aliasOf = (model) => /opus/.test(model) ? "opus"
  : /haiku/.test(model) ? "haiku" : "sonnet";

export function parse(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || argv[i + 1] === undefined) {
      throw new Error(`bad argument ${argv[i]}`);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  for (const k of ["model", "task", "out", "job", "step"]) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  return a;
}

/** A lean call carries none of the host's skills, commands or tool
 * servers: a seat's reply needs only its rules and the message. On a
 * host with many plugins the rest was about 395,000 tokens a call. */
export const LEAN = ["--disable-slash-commands", "--strict-mcp-config",
  "--mcp-config", '{"mcpServers":{}}'];

/** The command's arguments for one call. */
export function claudeArgs(alias, system, lean = false) {
  const args = ["-p", "--model", alias, "--output-format", "json",
    "--tools", "", "--no-session-persistence", ...(lean ? LEAN : [])];
  if (system) args.push("--system-prompt", system);
  return args;
}

function claude(alias, system, task, lean = false) {
  return new Promise((resolve, reject) => {
    const args = claudeArgs(alias, system, lean);
    const p = spawnClaude(args);
    let out = ""; let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => c === 0 ? resolve(out)
      : reject(new Error(`claude exited ${c}: ${(err || out).slice(-300)}`)));
    p.stdin.end(task);
  });
}

export async function main(argv) {
  const a = parse(argv);
  // `--work reply` names a seat's own drafting (LEDGER 4td), not
  // judging: only a step org/seat-work.json names passes the hold.
  if (a.work) {
    const why = seatWorkProblem(a.work, a.step);
    if (why) throw new Error(`seat work refused: ${why}`);
  }
  await ensureReferences({ files: [a.task, ...(a.system ? [a.system]
    : [])] }, a.work ? { seatWork: true } : {});
  const alias = aliasOf(a.model);
  const system = a.system ? fs.readFileSync(a.system, "utf8") : "";
  const task = fs.readFileSync(a.task, "utf8");
  const r = await withUsage({ job: a.job, step: a.step,
    role: a.role ?? "arabic-seat" }, () => gatedCommand({
    provider: "anthropic", model: a.model,
    estimateUsd: ESTIMATE_USD[alias] }, async (k) => {
    const full = withKnowledge(system, k);
    // a seat's reply has a cap, held before the call is made (4td)
    const over = a.work && seatCostProblem(alias, full, task);
    if (over) throw new Error(`seat spend refused: ${over}`);
    const j = JSON.parse(await claude(alias, full, task, !!a.work));
    if (j.is_error) throw new Error(`claude failed: ${j.result}`);
    const served = Object.keys(j.modelUsage ?? {});
    if (!served.some((m) => m.startsWith(a.model.replace(/\[.*$/, "")))) {
      throw new Error(`asked for ${a.model}, served by ${served.join()}`);
    }
    return { costUsd: j.total_cost_usd ?? 0, requestId: j.session_id,
      units: { tokensIn: j.usage?.input_tokens
        + (j.usage?.cache_creation_input_tokens ?? 0)
        + (j.usage?.cache_read_input_tokens ?? 0),
      tokensOut: j.usage?.output_tokens,
      cacheRead: j.usage?.cache_read_input_tokens ?? 0,
      cacheWrite: j.usage?.cache_creation_input_tokens ?? 0 },
    text: j.result };
  }));
  fs.writeFileSync(a.out, r.text);
  console.log(`wrote ${a.out}; cost USD ${r.costUsd.toFixed(4)}`);
  if (a.work && r.costUsd > seatCapUsd()) {
    console.error(`warning: this reply cost more than its cap of USD `
      + `${seatCapUsd().toFixed(2)}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
