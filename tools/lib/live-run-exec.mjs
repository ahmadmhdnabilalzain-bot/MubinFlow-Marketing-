// The calls of the live harness (LEDGER 4sm, 4kg). Every step is one
// `claudeAsk`: the knowledge door assembles the pool prefix, the cache
// mark and the rules, and the usage gateway files the usage line. This
// file starts no process and opens no connection of its own. A dry
// run swaps only the Claude command for a stand-in (`useSpawn`): the
// door, the cache and the usage line all run for real, the model does
// not. The proof of a row is a file in docs/verification.
import { standInBar } from "./sector-bar-standin.mjs";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { claudeAsk } from "./claude-ask.mjs";
import { useSpawn } from "./claude-spawn.mjs";
import { jobDir, readUsage, withUsage } from "./usage.mjs";
import { holds, modelOf, ROOT } from "./live-run.mjs";

/** A stand-in for the Claude command: answers a line saying so. */
export function standIn(state) {
  return () => {
    const p = new EventEmitter();
    p.stdout = new EventEmitter();
    p.stderr = new EventEmitter();
    p.stdin = Object.assign(new EventEmitter(), { end(sent) {
      setImmediate(() => {
        p.stdout.emit("data", `${JSON.stringify({ type: "result",
          result: state.text + standInBar(sent),
          total_cost_usd: 0, session_id: "stand-in",
          usage: { input_tokens: 0, output_tokens: 0 },
          modelUsage: { [state.model]: {} } })}\n`);
        p.emit("close", 0);
      });
    } });
    return p;
  };
}

const jobOf = (id) => `INT-live-${id.toLowerCase()}`;

/** One row's calls through the door. Returns what each call gave. */
export async function runCalls(row, { root, jobs, dry }) {
  const state = { text: "", model: "" };
  if (dry) useSpawn(standIn(state));
  const done = [];
  try {
    for (const c of row.calls) {
      state.model = modelOf(root, c);
      state.text = `[stand-in] recorded answer for ${row.id}/${c.step}; `
        + "no model was called.";
      const step = `live-${row.id.toLowerCase()}-${c.step}`;
      const r = await withUsage({ job: jobOf(row.id), step,
        role: c.role, root: jobs, service: row.service }, () =>
        claudeAsk({ work: 'live-proof',
          model: state.model, system: "You are the "
          + `${c.seat ?? c.role} of a UAE marketing agency.`,
        task: c.task, step }));
      done.push({ ...c, model: state.model, step, text: r.text,
        costUsd: r.costUsd, callId: r.callId });
    }
  } finally { if (dry) useSpawn(null); }
  return done;
}

/** The usage line (and door record) filed for a finished call. */
function lineOf(jobs, row, callId) {
  const dir = jobDir(jobs, jobOf(row.id));
  return readUsage(dir).find((l) => l.callId === callId) ?? null;
}

/** The text of the proof file of one row. */
export function proofText(row, calls, { dry, jobs, why, fail }) {
  const out = [`ROW: ${row.id} (${row.journey} / ${row.step})`,
    `MODE: ${dry ? "dry (stand-in door; no model was called)" : "live"}`,
    `PROOF OF: ${row.proof}`,
    `HOLD: ${why.length ? why.join(" | ") : "none"}`];
  if (fail) out.push(`FAILED: ${fail}`);
  else if (!calls.length) {
    out.push(`WAITS FOR: ${row.awaits ?? row.proof}`);
  }
  for (const c of calls) {
    const l = lineOf(jobs, row, c.callId);
    out.push("", `CALL: ${c.step} role=${c.role} model=${c.model}`,
      `  usage line: ${l ? `${l.outcome} cost=${l.costUsd} basis=`
        + `${l.basis}` : "missing"}`,
      `  door: agent=${l?.agent ?? "none"} packs=`
        + `${l?.packs?.length ?? 0} delivered=${l?.delivered ?? false}`,
      `  answer: ${c.text.replace(/\s+/g, " ")}`);
  }
  return `${out.join("\n")}\n`;
}

/** Runs the rows asked for. Live: refused while any hold stands, and
 * nothing runs. Dry: the stand-in door, a temp jobs root, no spend
 * lines in the repository; each row files its proof into `out`. */
export async function run(rows, opts = {}) {
  const root = opts.root ?? ROOT;
  const dry = !!opts.dry;
  const out = opts.out ?? path.join(root, "docs", "verification");
  if (!dry) {
    const held = rows.flatMap((r) => holds(r, root).map((w) =>
      `${r.id}: ${w}`));
    if (held.length) return { refused: held, filed: [], failed: [] };
  }
  const tmp = dry ? fs.mkdtempSync(path.join(os.tmpdir(), "live-")) : null;
  const was = { s: process.env.MF_SPEND_ROOT, w: process.env.MF_WARM_FILE };
  if (dry) {
    process.env.MF_SPEND_ROOT = path.join(tmp, "spend");
    process.env.MF_WARM_FILE = path.join(tmp, "warm.json");
  }
  const jobs = opts.jobs ?? (dry ? tmp : root);
  const filed = []; const failed = [];
  try {
    fs.mkdirSync(out, { recursive: true });
    for (const r of rows) {
      let calls = []; let fail = null;
      try {
        if (r.kind === "model") {
          calls = await runCalls(r, { root, jobs, dry });
        }
      } catch (e) { fail = e.message; failed.push(`${r.id}: ${fail}`); }
      const file = path.join(out, `live-${r.id}.txt`);
      fs.writeFileSync(file, proofText(r, calls, { dry, jobs, fail,
        why: holds(r, root) }));
      filed.push(file);
    }
  } finally {
    if (dry) {
      for (const [k, v] of [["MF_SPEND_ROOT", was.s],
        ["MF_WARM_FILE", was.w]]) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  return { refused: [], filed, failed };
}
