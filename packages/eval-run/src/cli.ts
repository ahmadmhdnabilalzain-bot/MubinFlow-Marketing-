// The command: run a pack's scenarios through its agent and judge
// them, or lay result files side by side. Live runs need
// MARKETING_EVAL_LIVE=1 and an output folder outside the repository.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { doorSession, sdkSession } from "@payroll/marketing-runner";
import { assessedRecord } from "./assessed";
import { readResults, table } from "./report";
import { refuseInside, writeResult } from "./result";
import { runEval, type EvalOptions } from "./run";
import { runPairwise } from "./pairwise";
import { pairReport, writePair } from "./pairwise-report";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");

function flags(argv: string[]): Map<string, string> {
  const m = new Map<string, string>();
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]!;
    if (a.startsWith("--")) m.set(a.slice(2), argv[i + 1] ?? "");
  }
  return m;
}

function extra(o: Map<string, string>): Partial<EvalOptions> {
  const x: Partial<EvalOptions> = {};
  const n = (k: string) => Number(o.get(k));
  if (o.has("first")) x.first = n("first");
  if (o.has("n")) x.n = n("n");
  if (o.has("model")) x.model = o.get("model")!;
  if (o.has("judge")) x.judgeModel = o.get("judge")!;
  if (o.has("max-calls")) x.maxCalls = n("max-calls");
  if (o.has("max-spend")) x.maxSpendMicros = n("max-spend") * 1e6;
  if (o.has("only")) x.only = o.get("only")!.split(",");
  if (o.has("set")) x.set = o.get("set")!;
  return x;
}

async function run(pack: string, o: Map<string, string>) {
  if (process.env["MARKETING_EVAL_LIVE"] !== "1") {
    console.log("skipped: set MARKETING_EVAL_LIVE=1 to run live");
    return;
  }
  const out = o.get("out") ?? "";
  if (!out) throw new Error("--out <folder outside the repository>");
  refuseInside(out, ROOT);
  const session = doorSession(sdkSession(
    process.env["MARKETING_RUNNER_CLAUDE"]), { estimateUsd: 0.2 });
  const r = await runEval({ root: ROOT, pack, agentSession: session,
    judgeSession: session, ...extra(o) });
  console.log(writeResult(out, ROOT, r));
  console.log(table([r]));
  if (o.has("assessed")) {
    const a = assessedRecord(r);
    if (!a.ok) { console.log(`not assessed: ${a.reason}`); return; }
    const dir = path.join(ROOT, "lab", "assessed");
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, a.record.file), a.record.text);
    console.log(`assessed: lab/assessed/${a.record.file}`);
  }
}

async function pair(pack: string, o: Map<string, string>) {
  if (process.env["MARKETING_EVAL_LIVE"] !== "1") {
    console.log("skipped: set MARKETING_EVAL_LIVE=1 to run live");
    return;
  }
  const out = o.get("out") ?? "";
  if (!out) throw new Error("--out <folder outside the repository>");
  refuseInside(out, ROOT);
  const s = doorSession(sdkSession(process.env["MARKETING_RUNNER_CLAUDE"]),
    { estimateUsd: 0.2 });
  const x = extra(o);
  const r = await runPairwise({ root: ROOT, pack, packSession: s,
    bareSession: s, judgeSession: s, ...x,
    ...(o.has("ratio") ? { ratio: Number(o.get("ratio")) } : {}) });
  console.log(writePair(out, ROOT, r));
  console.log(pairReport(r));
}

async function main() {
  const [cmd, arg, ...rest] = process.argv.slice(2);
  if (cmd === "run" && arg) return run(arg, flags(rest));
  if (cmd === "pair" && arg) return pair(arg, flags(rest));
  if (cmd === "report" && arg) return console.log(table(readResults(arg)));
  console.log("usage: eval run <pack> --out <dir> [--first 2] [--n 1] "
    + "[--only 1,stretch:S1] [--set stretch] [--model m] [--judge m] "
    + "[--max-calls 12] "
    + "[--max-spend 4]\n       eval pair <pack> --out <dir> [--n 3] "
    + "[--ratio 1.25] [--only 1,2]\n       eval report <dir>");
}
main().catch((e) => { console.error(e); process.exit(1); });
