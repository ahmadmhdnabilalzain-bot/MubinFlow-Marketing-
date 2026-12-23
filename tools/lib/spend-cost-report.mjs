// The cost report (W-COST-TRUTH): Claude's cost per service, per order
// and per model, the cache hit share per service, and how many lines
// name no service (old lines, never rewritten).
import { calls, costOf, unknownNote } from "./spend-report.mjs";
import { dubaiDay } from "./spend.mjs";

const NONE = "(no service)";
const keyOf = (s) => (Array.isArray(s) ? s.join("+") : s) ?? NONE;

/** Sums the Claude calls of `rows` from `since` to `to` (Dubai days). Cache
 * share = read / (read + write + uncached input); tokensIn already
 * counts the cached tokens, so uncached = tokensIn - read - write. */
export function costTruth(rows, { since, to } = {}) {
  const t = { service: {}, order: {}, model: {}, noService: 0,
    calls: 0, cost: 0, held: 0, unknown: 0 };
  const claude = calls(rows).filter((r) => r.provider === "anthropic"
    && (!since || dubaiDay(r.at) >= since)
    && (!to || dubaiDay(r.at) <= to));
  for (const r of claude) {
    const { cost, held, unknown } = costOf(r);
    const u = r.units ?? {};
    const read = r.cacheRead ?? u.cacheRead ?? 0;
    const write = r.cacheWrite ?? u.cacheWrite ?? 0;
    const input = Math.max(0, (u.tokensIn ?? 0) - read - write);
    if (r.service == null) t.noService += 1;
    for (const [k, v] of [["service", keyOf(r.service)],
      ["order", r.order ?? "(no order)"], ["model", r.model]]) {
      const o = t[k][v] ??= { calls: 0, cost: 0, read: 0, write: 0,
        input: 0 };
      o.calls += 1; o.cost += cost; o.read += read; o.write += write;
      o.input += input;
    }
    t.calls += 1; t.cost += cost; t.held += held;
    t.unknown += unknown;
  }
  return t;
}

/** The cache hit share of a group, or null with no tokens. */
export const share = (o) => {
  const d = o.read + o.write + o.input;
  return d > 0 ? o.read / d : null;
};

/** The report as text. */
export function renderCost(t) {
  const out = [];
  for (const k of ["service", "order", "model"]) {
    out.push(`Claude cost by ${k}:`);
    for (const [n, o] of Object.entries(t[k]).sort()) {
      const s = k === "service" ? share(o) : undefined;
      const tail = s === undefined ? "" : `  cache hit ${s === null
        ? "n/a" : `${(100 * s).toFixed(1)}%`}`;
      out.push(`  ${String(n).padEnd(34)} ${String(o.calls)
        .padStart(5)} calls  USD ${o.cost.toFixed(4).padStart(10)}`
        + tail);
    }
  }
  out.push(`Claude total: ${t.calls} calls, USD ${t.cost.toFixed(4)} `
    + `(held for unknown cost: USD ${t.held.toFixed(4)})`
    + unknownNote(t.unknown));
  out.push(`lines with no service (old lines): ${t.noService}`);
  return out.join("\n");
}
