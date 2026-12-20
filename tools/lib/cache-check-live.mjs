// The live half of the prompt-cache guard (LEDGER 4vb): reads a day's
// usage lines and fails when a repeat call with the same pool prefix,
// inside the cache's life, read 0 cache tokens, or when the cache read
// share on such calls is under 90 per cent.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { REPO } from "./model-door.mjs";
import { nowUae } from "./usage.mjs";

export const MIN_SHARE = 0.9;
/** The cache's life (1 hour) and how long a written prefix takes to
 * be readable: a call filed sooner than this after another of its
 * prefix may have run beside it, so it is not held to a read. */
export const TTL_MS = 3600_000;
export const SETTLE_MS = 20_000;

/** The prefix a call carried: model, services, pool segments and
 * rules version (what makes the door's prefix bytes), or null for a
 * line that records none of them. */
export function prefixHash(l) {
  const segs = l.pool?.segments;
  const ver = l.rules?.version ?? l.rulesVersion;
  if (!Array.isArray(segs) || !segs.length || !ver) return null;
  const svc = l.rules?.services ?? l.pool?.services ?? [];
  return crypto.createHash("sha256").update(JSON.stringify([l.model,
    svc, segs, ver])).digest("hex").slice(0, 16);
}

/** A call that reached the model and got an answer: a rule breach
 * is a verdict on the words, the call and its cache were real. */
const ANSWERED = ["ok", "breach"];
const cached = (l) => l.provider === "anthropic"
  && ANSWERED.includes(l.outcome) && Number.isFinite(l.units?.cacheRead)
  && Number.isFinite(l.units?.cacheWrite);

/** The day's calls that can be judged, oldest first, one a callId. */
export function callsOf(lines, day) {
  const seen = new Set();
  return lines.filter((l) => cached(l) && String(l.at).startsWith(day)
    && prefixHash(l) && !seen.has(l.callId ?? l.requestId)
    && seen.add(l.callId ?? l.requestId))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

/** Cold and warm calls, the warm ones that read nothing, the share. */
export function analyse(lines, day, opt = {}) {
  const ttl = opt.ttlMs ?? TTL_MS;
  const settle = opt.settleMs ?? SETTLE_MS;
  const last = new Map();
  const r = { day, cold: 0, warm: 0, misses: [], read: 0, tokens: 0,
    unjudged: 0, unkeyed: unkeyed(lines, day) };
  for (const l of callsOf(lines, day)) {
    const key = prefixHash(l);
    const gap = Date.parse(l.at) - (last.get(key) ?? -Infinity);
    last.set(key, Date.parse(l.at));
    if (gap > ttl) { r.cold += 1; continue; }
    if (gap < settle) { r.unjudged += 1; continue; }
    r.warm += 1;
    r.read += l.units.cacheRead; r.tokens += l.units.tokensIn;
    if (l.units.cacheRead === 0) r.misses.push(l);
  }
  r.share = r.tokens ? r.read / r.tokens : null;
  r.saved = Math.round(r.read * 0.9);
  r.problems = problems(r);
  return r;
}

/** The day's cached calls with no pool record: they cannot be judged
 * (older lines, before the door filed the pool). */
const unkeyed = (lines, day) => lines.filter((l) => cached(l)
  && String(l.at).startsWith(day) && !prefixHash(l)).length;

function problems(r) {
  const out = r.misses.map((l) => `${l.at} ${l.job}/${l.step} (${l.role}`
    + `, ${l.model}): a repeat call inside the cache's life read 0 `
    + "cache tokens");
  if (r.share !== null && r.share < MIN_SHARE) out.push(`the cache read `
    + `share of repeat calls is ${(100 * r.share).toFixed(1)}%, under `
    + `${100 * MIN_SHARE}%`);
  return out;
}

/** Every usage.jsonl line under the given folders and the repository's
 * committed and working-tree usage files. */
export function readDay(roots = [], repo = REPO) {
  const files = new Set(roots.flatMap((r) => find(path.resolve(r))));
  for (const f of repo ? tracked(repo) : []) {
    files.add(path.join(repo, f));
  }
  return [...files].flatMap((f) => fs.readFileSync(f, "utf8")
    .split("\n").filter(Boolean).flatMap((s) => {
      try { return [JSON.parse(s)]; } catch { return []; }
    }));
}

function find(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  if (fs.statSync(dir).isFile()) return [dir];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !/^(node_modules|\.git)$/.test(e.name)) {
      find(p, out);
    } else if (e.name === "usage.jsonl") out.push(p);
  }
  return out;
}

function tracked(repo) {
  try {
    return execFileSync("git", ["ls-files", "*usage.jsonl"], { cwd: repo,
      encoding: "utf8" }).split("\n").filter(Boolean);
  } catch { return []; }
}

/** The result as text: share, cold and warm counts, saved tokens, and
 * each problem. */
export function render(r) {
  const pct = r.share === null ? "n/a (no repeat call)"
    : `${(100 * r.share).toFixed(1)}%`;
  return [`cache check live ${r.day}: read share ${pct}; cold ${r.cold}, `
    + `warm ${r.warm}, too close to judge ${r.unjudged}, no pool `
    + `record ${r.unkeyed}; read `
    + `${r.read} of ${r.tokens} input tokens on warm calls; saved `
    + `${r.saved} input-token equivalents (a read costs a tenth)`,
  ...r.problems.slice(0, 20).map((p) => `  FAIL ${p}`),
  ...(r.problems.length > 20 ? [`  ...and ${r.problems.length - 20} more`]
    : [])].join("\n");
}

/** The day's report, for the CLI and the spend report. */
export function liveReport({ day = nowUae().slice(0, 10), roots = [],
  repo = REPO, ...opt } = {}) {
  const r = analyse(readDay(roots, repo), day, opt);
  return { ...r, text: render(r) };
}
