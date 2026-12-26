#!/usr/bin/env node
// The sanctioned path to a live render proof (LEDGER 4tz, 4us). A render
// on fal names the pool-carrying plan call that wrote its prompt; a proof
// script cannot make that call itself. This tool does, in order:
//  (a) the plan call, through the host model door (tools/claude-seat.mjs:
//      the job number and MF_USAGE_SERVICE are named here; no API key),
//  (b) the proof script, started with the plan call's id in MF_PLAN_ID
//      (and the plan text's file in MF_PLAN_FILE) for its render,
//  (c) both spend lines of the job, read back from usage.jsonl and
//      filed as text (and appended to a verification file with --file).
//   MF_JOBS_ROOT=/tmp/jobs node tools/fal-proof.mjs --job INT-x
//     --service social-content --step plan-x --task task.md --out
//     plan.md --run "node --import tsx lab/x/run.mjs" [--file f.txt]
import 'tsx';
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planProblem } from "./lib/render-plan.mjs";
import { jobDir, readUsage } from "./lib/usage.mjs";
import { SONNET }
  from './lib/claude-pair.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const MODEL = SONNET;

export function parse(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || argv[i + 1] === undefined) {
      throw new Error(`bad argument ${argv[i]}`);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  for (const k of ["job", "service", "step", "task", "out", "run"]) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  return { model: MODEL, ...a };
}

const child = (cmd, args, env) => new Promise((resolve, reject) => {
  const p = spawn(cmd, args, { env, stdio: "inherit" });
  p.on("error", reject);
  p.on("close", (c) => c === 0 ? resolve()
    : reject(new Error(`${cmd} ${args[0]} exited ${c}`)));
});

/** The plan call, by the seat's own command line. */
export const realSeat = (a, env) => child(process.execPath,
  [path.join(here, "claude-seat.mjs"), "--model", a.model, "--task",
    a.task, "--out", a.out, "--job", a.job, "--step", a.step,
    ...(a.system ? ["--system", a.system] : []),
    ...(a.work ? ["--work", a.work] : []),
    ...(a.role ? ["--role", a.role] : [])], env);

/** The proof script, a command line of words. */
export const realRun = (a, env) => {
  const [cmd, ...args] = a.run.split(/\s+/).filter(Boolean);
  return child(cmd, args, env);
};

const usd = (l) => typeof l.costUsd === "number" ? l.costUsd : null;

/** The spend lines of the proof, as text: the plan call, then every
 * other call the job made after it. */
export function spendText(planId, lines) {
  const at = lines.findIndex((l) => l.callId === planId);
  const mine = lines.slice(at);
  const rows = mine.map((l) => `  ${l.step} ${l.provider} ${l.model} `
    + `${l.outcome} USD ${usd(l) ?? "unknown"} (${l.basis}) call `
    + `${l.callId}${l.callId === planId ? " [plan]" : ""}`);
  const known = mine.filter((l) => usd(l) !== null);
  const total = known.reduce((s, l) => s + usd(l), 0);
  return [`plan call ${planId}`, ...rows,
    `  total of the lines with a figure: USD ${total.toFixed(4)}`
    + (known.length < mine.length ? ` (${mine.length - known.length} `
      + "line(s) without a figure)" : "")].join("\n");
}

/** Plan call, render proof, spend lines. `d` replaces the seat, the
 * run and the jobs root (tests); a live use passes nothing. */
export async function proof(a, d = {}) {
  const root = d.root ?? process.env.MF_JOBS_ROOT;
  if (!root) throw new Error("MF_JOBS_ROOT names the jobs folder");
  const env = { ...process.env, MF_JOBS_ROOT: root,
    MF_USAGE_SERVICE: a.service, MF_USAGE_JOB: a.job };
  await (d.seat ?? realSeat)(a, env);
  const dir = jobDir(root, a.job);
  if (!dir) throw new Error(`job ${a.job} has no folder under ${root}`);
  // a seat's own drafting (--work) runs the loop: its draft call is the
  // plan (steps `<step>-draft`); a plain call names the step itself
  const plan = readUsage(dir).filter((l) => (l.step === a.step
    || l.step === `${a.step}-draft`) && l.outcome === "ok"
    && l.callId).pop();
  if (!plan) throw new Error(`no answered plan call of step ${a.step}`);
  const why = planProblem(plan.callId, readUsage(dir));
  if (why) throw new Error(why);
  await (d.run ?? realRun)(a, { ...env, MF_PLAN_ID: plan.callId,
    MF_PLAN_FILE: path.resolve(a.out), NODE_USE_ENV_PROXY: "1" });
  const text = spendText(plan.callId, readUsage(dir));
  if (a.file) fs.appendFileSync(a.file, `\nSPEND (tools/fal-proof.mjs, job `
    + `${a.job}):\n${text}\n`);
  return { planId: plan.callId, text };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  proof(parse(process.argv.slice(2))).then((r) => console.log(r.text))
    .catch((e) => { console.error(e.message); process.exit(1); });
}
