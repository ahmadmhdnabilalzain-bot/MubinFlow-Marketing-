// The live seats (LEDGER 4me, 4mn). Every seat is one call of Claude
// by tools/claude-seat.mjs, which goes through the metered gateway
// (tools/lib/usage.mjs) under an internal job: the writer and the
// Arabic editor on Sonnet, the second check on Opus. The models come
// from org/runtime.json, never from a name in this code. No other
// vendor is called for Arabic.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { marketingPointsNow } from "@payroll/contract/holding";
import type { MarketingSeat } from "./approve";
import { SILENT_EXIT } from "../../../tools/lib/claude-run.mjs";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";

export type SeatCall = { seat: string; model: string };
export type SeatOptions = { repo: string; role: string; step: string;
  jobsRoot: string; job: string;
  /** The service and the order the call is paid under; without them the
   * caller's own environment says. */
  service?: string; order?: string;
  onCall?: (c: SeatCall) => void };

/** The models of the two review seats, from org/runtime.json: the
 * arabic-editor's own row and `seats.arabic-second`. */
export function marketingRuntimeSeats(runtime: { models: Record<string,
  string>; seats?: Record<string, string> }):
  { editor: string; second: string } {
  const editor = runtime.models["arabic-editor"];
  const second = runtime.seats?.["arabic-second"];
  if (!editor) throw new Error("org/runtime.json has no arabic-editor row");
  if (!second) throw new Error("org/runtime.json has no arabic-second "
    + "seat");
  if (editor === second) throw new Error("the second check must be on a "
    + "different model from the editor");
  return { editor, second };
}

/** The model a talk that goes up is ruled on (5dh). */
export function marketingRulerModel(runtime: { rulingModel?: string }):
  string {
  const m = runtime.rulingModel;
  if (!m) throw new Error("org/runtime.json has no rulingModel");
  return m;
}

function run(args: string[], env: NodeJS.ProcessEnv, cwd: string):
Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("node", args, { cwd, env, stdio: ["ignore", "pipe",
      "pipe"] });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("error", reject);
    p.on("close", (c) => {
      if (c === 0) return resolve();
      const why = `seat exited ${c}: ${out.slice(-400)}`;
      reject(c === SILENT_EXIT ? noAnswer(why) : new Error(why));
    });
  });
}

/** A seat of Claude on `model` (from org/runtime.json), metered. */
export function marketingClaudeSeat(name: string, o: SeatOptions,
  model: string): MarketingSeat {
  let n = 0;
  return { seat: name, model, ask: async (task) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "arabic-seat-"));
    const [t, out] = [path.join(dir, "task.md"), path.join(dir, "out.md")];
    // the points a talk's move asks for, which its process cannot see
    fs.writeFileSync(t, marketingPointsNow(task));
    await run(["tools/claude-seat.mjs", "--model", model, "--system",
      path.join(o.repo, "agents", o.role, "agent.md"), "--task", t, "--out",
      out, "--job", o.job, "--step", `${o.step}-${++n}`, "--role", o.role,
      ...(name === "writer" ? ["--answers", "lines"] : [])],
    // the seat is its own process: it must know the job it works for, so
    // the owner's judging hold reads that job's order (4oj, 4pq)
    { ...process.env, MF_JOBS_ROOT: o.jobsRoot, MF_USAGE_JOB: o.job,
      ...(o.service ? { MF_USAGE_SERVICE: o.service } : {}),
      ...(o.order ? { MF_USAGE_ORDER: o.order } : {}) },
    o.repo);
    o.onCall?.({ seat: name, model });
    return fs.readFileSync(out, "utf8");
  } };
}
