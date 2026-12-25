#!/usr/bin/env node
// Cost watch (LEDGER 4ui): reads the usage logs of the jobs and prints,
// for each job and step, what the Claude calls were expected to cost,
// what they cost, and the calls that came in over (with the reasons).
// It stops nothing: no cap holds a Claude call, this is how the spend
// is watched. Usage: node tools/cost-watch.mjs [jobs-root | job-dir |
// usage.jsonl ...] [--all] [--json]; the root defaults to MF_JOBS_ROOT.
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { USAGE_FILE } from "./lib/usage.mjs";
import { flagOf } from "./lib/cost-flag.mjs";

/** Every usage.jsonl under a path (a file, a job folder or a root). */
export function usageFiles(p) {
  if (!fs.existsSync(p)) return [];
  if (fs.statSync(p).isFile()) return [p];
  const out = [];
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const f = path.join(p, e.name);
    if (e.isDirectory()) out.push(...usageFiles(f));
    else if (e.name === USAGE_FILE) out.push(f);
  }
  return out;
}

/** The calls of a file: a pending line an answer closed is left out. */
export function callsOf(file) {
  const rows = fs.readFileSync(file, "utf8").split("\n").filter(Boolean)
    .map((l) => JSON.parse(l));
  const closed = new Set(rows.filter((l) => l.outcome !== "pending"
    && l.callId).map((l) => l.callId));
  return rows.filter((l) => l.outcome !== "pending"
    || !closed.has(l.callId));
}

const num = (v) => (typeof v === "number" ? v : 0);

/** Groups calls by job and step: expected, actual, flagged calls. The
 * flag a line carries is used; an older line is judged here. */
export function summarise(calls, { all = false } = {}) {
  const steps = new Map();
  const seen = new Map();
  for (const l of calls) {
    if (!all && l.provider !== "anthropic") continue;
    const key = `${l.job}\t${l.step}`;
    const attempt = seen.get(key) ?? 0;
    seen.set(key, attempt + 1);
    const g = steps.get(key) ?? { job: l.job, step: l.step, calls: 0,
      expectedUsd: 0, actualUsd: 0, unknown: 0, flagged: [] };
    g.calls += 1;
    g.expectedUsd += num(l.estimateUsd);
    if (typeof l.costUsd === "number") g.actualUsd += l.costUsd;
    else g.unknown += 1;
    const f = l.flag ?? flagOf(l, attempt);
    if (f) g.flagged.push({ at: l.at, model: l.model,
      expectedUsd: l.estimateUsd, actualUsd: l.costUsd, ...f });
    steps.set(key, g);
  }
  return [...steps.values()];
}

const usd = (v) => `USD ${v.toFixed(4)}`;

export function render(rows) {
  if (rows.length === 0) return "no Claude calls in the usage logs\n";
  const lines = [];
  for (const g of rows) {
    const over = g.actualUsd > g.expectedUsd * 1.5 + 1e-9;
    lines.push(`${g.job} / ${g.step}: ${g.calls} call(s), expected `
      + `${usd(g.expectedUsd)}, actual ${usd(g.actualUsd)}`
      + `${g.unknown ? `, ${g.unknown} of unknown cost` : ""}`
      + `${over ? "  <- OVER EXPECTED" : ""}`);
    for (const f of g.flagged) {
      lines.push(`  FLAGGED ${f.at ?? ""} ${f.model ?? ""}: expected `
        + `${usd(num(f.expectedUsd))}, actual ${usd(num(f.actualUsd))} `
        + `(${f.ratio}x)`);
      for (const r of f.reasons) lines.push(`    - ${r}`);
    }
  }
  const t = rows.reduce((a, g) => ({ e: a.e + g.expectedUsd,
    a: a.a + g.actualUsd, f: a.f + g.flagged.length }),
  { e: 0, a: 0, f: 0 });
  lines.push(`total: expected ${usd(t.e)}, actual ${usd(t.a)}, `
    + `${t.f} flagged call(s)`);
  return `${lines.join("\n")}\n`;
}

export function main(argv, env = process.env) {
  const flags = argv.filter((a) => a.startsWith("--"));
  const given = argv.filter((a) => !a.startsWith("--"));
  const roots = given.length ? given
    : env.MF_JOBS_ROOT ? [env.MF_JOBS_ROOT] : [];
  if (roots.length === 0) {
    throw new Error("give a jobs root, a job folder or a usage.jsonl "
      + "(or set MF_JOBS_ROOT)");
  }
  const calls = roots.flatMap(usageFiles).flatMap(callsOf);
  const rows = summarise(calls, { all: flags.includes("--all") });
  return flags.includes("--json") ? `${JSON.stringify(rows, null, 1)}\n`
    : render(rows);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { process.stdout.write(main(process.argv.slice(2))); } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
