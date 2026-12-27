#!/usr/bin/env node
// task-visitor <build-dir|local-url> --task "<words>"
//   (--goal-url <text> | --goal-text <text> | --goal-form </path>
//    [--field name=value ...]) [--n 5] [--pass 4] [--steps 12]
//   [--seconds 180] [--model id] [--start /path] [--out dir]
// Live runs need MARKETING_VISITOR_LIVE=1: they call a model.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { doorSession, sdkSession } from "@payroll/marketing-runner";
import { runPanel } from "./panel";
import { table } from "./report";
import type { Goal } from "./types";
import { SONNET }
  from "../../../tools/lib/claude-pair.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["judge:page-layout"];

const a = process.argv.slice(2);
const flag = (n: string) => a.indexOf(n) >= 0
  ? a[a.indexOf(n) + 1] : undefined;
const num = (n: string) => flag(n) ? Number(flag(n)) : undefined;
const USAGE = "usage: task-visitor <build-dir|url> --task \"<words>\" "
  + "(--goal-url t | --goal-text t | --goal-form /path [--field k=v]) "
  + "[--n 5] [--pass 4] [--steps 12] [--model id] [--out dir]";

function goal(): Goal | undefined {
  if (flag("--goal-url")) return { kind: "url", contains: flag("--goal-url")! };
  if (flag("--goal-text")) {
    return { kind: "text", contains: flag("--goal-text")! };
  }
  if (!flag("--goal-form")) return undefined;
  const fields: Record<string, string> = {};
  a.forEach((x, i) => {
    if (x === "--field" && a[i + 1]?.includes("=")) {
      const [k, ...v] = a[i + 1]!.split("=");
      fields[k!] = v.join("=");
    }
  });
  return { kind: "form", path: flag("--goal-form")!, fields };
}

async function main() {
  const target = a.find((x) => !x.startsWith("--"));
  const g = goal(), words = flag("--task");
  if (!target || !g || !words) { console.error(USAGE); process.exit(2); }
  if (process.env["MARKETING_VISITOR_LIVE"] !== "1") {
    console.log("skipped: set MARKETING_VISITOR_LIVE=1 to run live");
    return;
  }
  const out = path.resolve(flag("--out") ?? ".cache/task-visitor");
  const isUrl = /^https?:/.test(target);
  const n = num("--n"), line = num("--pass"), steps = num("--steps");
  const secs = num("--seconds");
  const r = await runPanel({
    session: doorSession(sdkSession(
      process.env["MARKETING_RUNNER_CLAUDE"]), { estimateUsd: 0.2,
      actions: ACTIONS, role: "quality-reviewer" }),
    model: flag("--model") ?? SONNET, out,
    task: { words, goal: g, ...(flag("--start")
      ? { startPath: flag("--start")! } : {}) },
    ...(isUrl ? { url: target } : { dir: path.resolve(target) }),
    ...(n ? { n } : {}), ...(line ? { passLine: line } : {}),
    ...(steps ? { maxSteps: steps } : {}),
    ...(secs ? { maxSeconds: secs } : {}) });
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, "report.json"), JSON.stringify(r, null, 2));
  console.log(table(r));
  process.exitCode = r.passed ? 0 : 1;
}
main().catch((e) => { console.error(e); process.exit(1); });
