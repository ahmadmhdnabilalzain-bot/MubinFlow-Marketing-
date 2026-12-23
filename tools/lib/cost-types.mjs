// Cost per order type, from the real orders (LEDGER 4ro): what one
// order of a kind has cost so far, split by service kind and service,
// with the dated price row and page behind each service. Pure: it reads
// the report's own order summaries and the price table.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROWS = JSON.parse(fs.readFileSync(path.join(HERE,
  "usage-prices.json"), "utf8")).rows;
const WEBSITE = /website|concept|assessment|preview/;

/** The type of an order, from the steps it has run. */
export const typeOf = (order) => order.byStep.some((s) =>
  WEBSITE.test(s.name)) ? "website" : "other";

/** One price row with the page it was read from. */
export function priceSource(key) {
  const r = ROWS[key];
  return r ? { row: key, micros: r.micros, unit: r.unit,
    readAt: r.readAt, source: [].concat(r.source ?? "").join("") }
    : { row: key, micros: null, unit: "no row" };
}

const n6 = (n) => Number(n.toFixed(6));

/** The price rows a set of usage lines used, with their pages. */
export function rowsUsed(lines) {
  const keys = new Set(lines.flatMap((l) => l.priceRows?.length
    ? l.priceRows : [`${l.provider}/${l.model}:in`,
      `${l.provider}/${l.model}:out`].filter((k) => ROWS[k])));
  return [...keys].sort().map(priceSource);
}

/** Orders grouped by type: totals, mean per order, split by kind and
 * by service, and the price rows behind them. `linesOf(order)` gives
 * an order's usage lines. */
export function byOrderType(orders, linesOf) {
  const groups = new Map();
  for (const o of orders) {
    const g = groups.get(typeOf(o)) ?? [];
    groups.set(typeOf(o), [...g, o]);
  }
  return [...groups].map(([type, os]) => {
    const total = os.reduce((a, o) => a + o.costUsd, 0);
    const lines = os.flatMap((o) => linesOf(o.order));
    const sum = (k) => os.flatMap((o) => o[k]).reduce((m, r) =>
      m.set(r.name, (m.get(r.name) ?? 0) + r.costUsd), new Map());
    const rows = (m) => [...m].map(([name, costUsd]) => ({ name,
      costUsd: n6(costUsd), perOrderUsd: n6(costUsd / os.length) }));
    return { type, orders: os.length, calls: os.reduce((a, o) =>
      a + o.calls, 0), costUsd: n6(total),
    perOrderUsd: n6(total / os.length), unknownCalls: os.reduce((a, o) =>
      a + o.unknown, 0), byKind: rows(sum("byKind")),
    byService: rows(sum("byService")), priceRows: rowsUsed(lines) };
  });
}
