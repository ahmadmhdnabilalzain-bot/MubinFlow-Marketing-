// The spend ledger: every paid call the usage gateway writes to a job's
// usage.jsonl is also written here, to a repository-level file
// spend/<YYYY-MM-DD>.jsonl (the day in Dubai), so the owner sees every
// charge in one place even when a run never commits its job folder.
// Append only.
// Tests set MF_SPEND_ROOT; a node --test or vitest child without it
// writes to a temp folder, never to spend/.
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SERVICES } from "./rules-kinds.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
export const REPO = path.resolve(HERE, "..", "..");
let branch;

/** Where spend lines go: MF_SPEND_ROOT, a temp folder under node's
 * or vitest's test runner, else the repository's spend/. */
export function spendRoot(env = process.env) {
  if (env.MF_SPEND_ROOT) return env.MF_SPEND_ROOT;
  if (env.NODE_TEST_CONTEXT || env.VITEST) {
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

const DUBAI_MS = 4 * 3_600_000; // UTC+4 all year

/** The day in Dubai (YYYY-MM-DD) of a line's `at`. */
export function dubaiDay(at) {
  const t = Date.parse(at);
  return Number.isNaN(t) ? "unknown" : new Date(t + DUBAI_MS)
    .toISOString().slice(0, 10);
}

/** A Claude line that cannot be filed, and why (plain words). */
export class SpendRefusal extends Error {
  constructor(message) { super(`spend refused: ${message}`); }
}

/** The service words a Claude spend line may carry: the six
 * services, or "internal" for an INT- job that is not a service's. */
export const SPEND_SERVICES = [...SERVICES, "internal"];

const serviceOk = (s) => (Array.isArray(s) ? s : [s]).length > 0
  && (Array.isArray(s) ? s : [s]).every((x) => SPEND_SERVICES
    .includes(x));

// an order's service id (logo-identity) is filed under the roster's
const ALIASES = JSON.parse(fs.readFileSync(new URL(
  "../../org/knowledge-map.json", import.meta.url), "utf8")).aliases ?? {};
const rostered = (s) => (Array.isArray(s)
  ? s.map((x) => ALIASES[x] ?? x) : ALIASES[s] ?? s);

/** The service a Claude line is filed under: the one it names, else
 * the one the caller gives, else "internal" for an INT- job. */
export function claudeService(line, given) {
  const s = line.service ?? given;
  if (s !== undefined && s !== null) return rostered(s);
  return /^INT-/.test(line.job ?? "") ? "internal" : null;
}

/** A Claude usage line with its service and its cache fields set
 * (cache fields are zero when the answer had none). */
export function withTruth(line, given) {
  const u = line.units ?? {};
  return { ...line, service: claudeService(line, given),
    units: { ...u, cacheRead: u.cacheRead ?? 0,
      cacheWrite: u.cacheWrite ?? 0 } };
}

/** Throws when a Claude line lacks a valid service or the cache
 * fields; any other provider's line passes. */
export function assertClaude(line) {
  if (line.provider !== "anthropic") return;
  const where = `job ${line.job ?? "none"}, step ${line.step ?? "none"}`;
  if (!serviceOk(line.service)) {
    throw new SpendRefusal(`${where}: a Claude call must name its `
      + `service (one of ${SPEND_SERVICES.join(", ")}), got `
      + `${JSON.stringify(line.service ?? null)}`);
  }
  const u = line.units ?? {};
  for (const f of ["cacheRead", "cacheWrite"]) {
    if (!Number.isFinite(u[f])) {
      throw new SpendRefusal(`${where}: a Claude call must record ${f} `
        + "(0 when the answer had none)");
    }
  }
}

/** The spend line of a usage line. `extra` may set service, session,
 * branch (backfill passes none: those are unknown then). */
export function spendLine(line, extra = {}, source = "") {
  const u = line.units ?? {};
  const service = extra.service ?? line.service
    ?? line.pool?.services ?? null;
  return {
    at: line.at, callId: callKey(line, source), job: line.job,
    order: line.order ?? null, step: line.step, role: line.role,
    service,
    provider: line.provider, model: line.model, outcome: line.outcome,
    units: u, costUsd: line.costUsd, estimateUsd: line.estimateUsd ?? null,
    basis: line.basis ?? null, status: line.status ?? null,
    session: extra.session ?? null, branch: extra.branch ?? null,
    ...(line.provider === "anthropic" && Number.isFinite(u.cacheRead)
      ? { cacheRead: u.cacheRead, cacheWrite: u.cacheWrite ?? 0 } : {}),
    ...(extra.backfilled ? { backfilled: true } : {}),
    ...(line.corrects ? { corrects: true } : {}),
  };
}

const fileOf = (root, day) => path.join(root, `${day}.jsonl`);

/** The spend lines of a root, oldest file first. */
export function readSpend(root = spendRoot()) {
  if (!fs.existsSync(root)) return [];
  const all = fs.readdirSync(root).filter((n) => /^\d{4}-\d\d-\d\d\.jsonl$/
    .test(n)).sort().flatMap((n) => fs.readFileSync(path.join(root, n),
    "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
  // a later word on an ended job replaces the line of its call
  const fixed = new Map(all.filter((l) => l.corrects)
    .map((l) => [l.callId, l]));
  return all.filter((l) => !fixed.has(l.callId) || l.outcome === 'pending'
    || fixed.get(l.callId) === l);
}

/** The "callId outcome" keys already in a root. */
export const keysOf = (rows) => new Set(rows
  .map((r) => `${r.callId} ${r.outcome}`));

/** Appends one spend line for a usage line the gateway wrote. */
export function recordSpend(line, ctx = {}, env = process.env) {
  const service = claudeService(line, ctx.service ?? ctx.services
    ?? line.pool?.services) ?? undefined;
  assertClaude({ ...line, service });
  const root = spendRoot(env);
  fs.mkdirSync(root, { recursive: true });
  const out = spendLine(line, { service,
    session: env.CLAUDE_CODE_SESSION_ID ?? null,
    branch: branchName(env) });
  fs.appendFileSync(fileOf(root, dubaiDay(line.at)),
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
    fs.appendFileSync(fileOf(root, dubaiDay(line.at)),
      `${JSON.stringify(out)}\n`);
    added += 1;
  }
  return added;
}
