// The metered cost of an order (LEDGER 4la, 4lt): the usage lines of
// every job that belongs to it, read from the jobs folder, with each
// line's cost turned into dirhams. A line of a job that belongs to no
// order is unassigned; a line whose cost is unknown is counted, never
// priced at zero in silence.
import fs from "node:fs";
import path from "node:path";
import { readOrderId, readUsage } from "./usage.mjs";

/** The UAE dirham is pegged to the dollar at this rate. */
export const AED_PER_USD = 3.6725;

const dirs = (d) => (fs.existsSync(d) ? fs.readdirSync(d)
  .map((n) => path.join(d, n)).filter((p) => fs.statSync(p).isDirectory())
  : []);

/** Every job folder under a jobs root: internal and each client's. */
export function jobFolders(root) {
  const clients = dirs(path.join(root, "clients"))
    .flatMap((c) => dirs(path.join(c, "jobs")));
  return [...dirs(path.join(root, "internal")), ...clients];
}

/** The usage lines of the jobs of one order, and those of the jobs
 * that belong to none. */
export function orderUsage(root, order) {
  const own = [];
  const loose = [];
  for (const dir of jobFolders(root)) {
    const id = readOrderId(dir);
    if (id === order) own.push(...readUsage(dir));
    else if (id === null) loose.push(...readUsage(dir));
  }
  return { own, loose };
}

const fils = (usd, rate) => Math.round(usd * rate * 100);
const aed = (f) => `${Math.floor(f / 100)}.${String(f % 100)
  .padStart(2, "0")}`;

/** Cost lines for the margin: dirhams by kind, per call; and how
 * many calls had an unknown cost (not priced here). */
export function costLines(lines, order, rate = AED_PER_USD) {
  const known = lines.filter((l) => typeof l.costUsd === "number");
  return { unknown: lines.length - known.length,
    costs: known.map((l) => ({ ...(order ? { order } : {}),
      kind: l.kind ?? "other",
      costAed: aed(fils(l.costUsd, rate)) })) };
}
