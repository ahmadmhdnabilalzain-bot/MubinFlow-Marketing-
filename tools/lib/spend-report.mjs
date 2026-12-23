// Reads of the spend ledger: the report and the check.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  callKey, importLines, keysOf, readSpend, REPO, dubaiDay,
} from "./spend.mjs";

/** One row a call: the latest line of each callId (a closing line
 * replaces its pending one). */
export function calls(rows) {
  const by = new Map();
  for (const r of rows) {
    if (!by.has(r.callId) || r.outcome !== "pending") by.set(r.callId, r);
  }
  return [...by.values()];
}

/** USD a call cost: the number reported or priced; an unknown cost
 * that may have been charged is held at its estimate. */
export function costOf(r) {
  if (typeof r.costUsd === "number") {
    return { cost: r.costUsd, held: 0, unknown: 0 };
  }
  const lost = r.outcome !== "error" || (r.status ?? 500) >= 500;
  return { cost: 0, held: lost ? (r.estimateUsd ?? 0) : 0,
    unknown: lost ? 1 : 0 };
}

/** Sums spend rows by day, provider, job and model. */
export function summarise(rows, { from, to } = {}) {
  const inDay = (r) => (!from || dubaiDay(r.at) >= from)
    && (!to || dubaiDay(r.at) <= to);
  const tot = { day: {}, provider: {}, job: {}, model: {}, all: 0,
    held: 0, calls: 0, unknown: 0 };
  for (const r of calls(rows).filter(inDay)) {
    const { cost, held, unknown } = costOf(r);
    const day = dubaiDay(r.at);
    for (const [k, v] of [["day", day], ["provider", r.provider],
      ["job", r.job], ["model", r.model]]) {
      const o = tot[k][v] ??= { calls: 0, cost: 0, held: 0 };
      o.calls += 1; o.cost += cost; o.held += held;
    }
    tot.calls += 1; tot.all += cost; tot.held += held;
    tot.unknown += unknown;
  }
  return tot;
}

const fmt = (o) => `${String(o.calls).padStart(6)} calls  USD `
  + `${o.cost.toFixed(4).padStart(10)}  held ${o.held.toFixed(4)}`;

/** What a total must add when some of its cost is not known. */
export const unknownNote = (n) => n > 0 ? `\nSome cost is not known: ${n} `
  + "call(s) reported none, so the total is not all that was spent." : "";

/** The report as text. `totalsOnly` leaves out the job and model
 * tables. */
export function render(t, totalsOnly = false) {
  const out = [];
  for (const k of totalsOnly ? ["day", "provider"]
    : ["day", "provider", "job", "model"]) {
    out.push(`by ${k}:`);
    for (const [n, o] of Object.entries(t[k]).sort())
      out.push(`  ${String(n).padEnd(34)} ${fmt(o)}`);
  }
  out.push(`total: ${t.calls} calls, USD ${t.all.toFixed(4)} `
    + `(held for unknown cost: USD ${t.held.toFixed(4)})`
    + unknownNote(t.unknown));
  return out.join("\n");
}

/** Every committed usage.jsonl line: { line, source }. */
export function committedUsage(repo = REPO) {
  const files = execFileSync("git", ["ls-files", "*usage.jsonl"],
    { cwd: repo, encoding: "utf8" }).split("\n").filter(Boolean);
  return files.flatMap((source) => fs.readFileSync(path.join(repo,
    source), "utf8").split("\n").filter(Boolean)
    .map((l) => ({ line: JSON.parse(l), source })));
}

/** The usage lines with no spend line of the same call and outcome: a
 * pending line alone does not stand for the line that closed it. */
export function missing(items, rows) {
  const have = keysOf(rows);
  return items.filter(({ line, source }) =>
    !have.has(`${callKey(line, source)} ${line.outcome}`));
}

export { importLines, readSpend };
