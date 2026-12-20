// The spend ledger: every paid call the usage gateway writes to a job's
// usage.jsonl is also written here, to a repository-level file
// spend/<YYYY-MM-DD>.jsonl (UTC day), so the owner sees every charge in
// one place even when a run never commits its job folder. Append only.
// Tests set MF_SPEND_ROOT; a node --test child without it writes to a
// temp folder, never to spend/.
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
export const REPO = path.resolve(HERE, "..", "..");
let branch;

/** Where spend lines go: MF_SPEND_ROOT, a temp folder under node's
 * test runner, else the repository's spend/. */
export function spendRoot(env = process.env) {
  if (env.MF_SPEND_ROOT) return env.MF_SPEND_ROOT;
  if (env.NODE_TEST_CONTEXT) {
    return path.join(os.tmpdir(), "mf-spend-test");
  }
  return path.join(REPO, "spend");
}

/** The current git branch, or null (cached; MF_BRANCH overrides). */
export function branchName(env = process.env) {
  if (env.MF_BRANCH) return env.MF_BRANCH;
  if (branch !== undefined) return branch;
  try {
    branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"],
      { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .trim() || null;
  } catch { branch = null; }
  return branch;
}

/** The id of a usage line: its callId, or for an old line without
 * one a stable id from where it was and what it said. */
export function callKey(line, source = "") {
  if (line.callId) return line.callId;
  const h = crypto.createHash("sha1")
    .update(`${source}\n${JSON.stringify(line)}`).digest("hex");
  return `legacy-${h.slice(0, 16)}`;
}

/** UTC day (YYYY-MM-DD) of a line's `at` (it carries +04:00). */
export function utcDay(at) {
  const t = Date.parse(at);
  return Number.isNaN(t) ? "unknown" : new Date(t).toISOString()
    .slice(0, 10);
}

/** The spend line of a usage line. `extra` may set service, session,
 * branch (backfill passes none: those are unknown then). */
export function spendLine(line, extra = {}, source = "") {
  const u = line.units ?? {};
  const service = extra.service ?? line.service
    ?? line.pool?.services ?? null;
  return {
    at: line.at, callId: callKey(line, source), job: line.job,
    step: line.step, role: line.role, service,
    provider: line.provider, model: line.model, outcome: line.outcome,
    units: u, costUsd: line.costUsd, estimateUsd: line.estimateUsd ?? null,
    basis: line.basis ?? null, status: line.status ?? null,
    session: extra.session ?? null, branch: extra.branch ?? null,
    ...(extra.backfilled ? { backfilled: true } : {}),
  };
}

const fileOf = (root, day) => path.join(root, `${day}.jsonl`);

/** The spend lines of a root, oldest file first. */
export function readSpend(root = spendRoot()) {
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root).filter((n) => /^\d{4}-\d\d-\d\d\.jsonl$/
    .test(n)).sort().flatMap((n) => fs.readFileSync(path.join(root, n),
    "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
}

/** The "callId outcome" keys already in a root. */
export const keysOf = (rows) => new Set(rows
  .map((r) => `${r.callId} ${r.outcome}`));

/** Appends one spend line for a usage line the gateway wrote. */
export function recordSpend(line, ctx = {}, env = process.env) {
  const root = spendRoot(env);
  fs.mkdirSync(root, { recursive: true });
  const out = spendLine(line, { service: ctx.service
    ?? (Array.isArray(ctx.services) ? ctx.services : undefined),
  session: env.CLAUDE_CODE_SESSION_ID ?? null,
  branch: branchName(env) });
  fs.appendFileSync(fileOf(root, utcDay(line.at)),
    `${JSON.stringify(out)}\n`);
  return out;
}

/** Imports usage lines (with their source file) once: a line whose
 * "callId outcome" is already in the root adds nothing. */
export function importLines(items, root = spendRoot()) {
  fs.mkdirSync(root, { recursive: true });
  const seen = keysOf(readSpend(root));
  let added = 0;
  for (const { line, source } of items) {
    const out = spendLine(line, { backfilled: true }, source);
    const k = `${out.callId} ${out.outcome}`;
    if (seen.has(k)) continue;
    seen.add(k);
    fs.appendFileSync(fileOf(root, utcDay(line.at)),
      `${JSON.stringify(out)}\n`);
    added += 1;
  }
  return added;
}
