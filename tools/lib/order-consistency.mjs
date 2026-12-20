// One rule set and one brief for every agent on an order (LEDGER 4su).
// Given the usage trace of an order, a call that carries a different
// rules version or brief hash than the others is a fault, unless an
// amendment filed between the two calls explains the new brief. A call
// with no rules, a sliced rule set or no brief is a fault too.
import { readUsageRaw } from "./usage.mjs";
import { registry, REPO } from "./model-door.mjs";

const day = (at) => String(at ?? "").slice(0, 10);

/** The calls of a trace: the lines an answer closed or refused. */
export const callsOf = (lines) => lines.filter((l) =>
  l.outcome !== "pending");

/** The faults of an order's calls; `amendments` are the order's. */
export function consistency(lines, amendments = [], root = REPO) {
  const calls = callsOf(lines).filter((l) => l.provider === "anthropic"
    || l.provider === "google");
  const full = (registry(root).modules ?? []).map((m) => m.id).sort();
  const faults = [];
  let prev = null;
  for (const l of calls) {
    const at = `${l.step} (${l.agent ?? l.role})`;
    if (!l.rules?.version) { faults.push(`${at}: no rules carried`);
      continue; }
    const ids = (l.rules.modules ?? []).map((m) => m.id).sort();
    if (ids.join() !== full.join()) faults.push(`${at}: a sliced rule `
      + `set (${ids.join(", ") || "none"}; the whole set is `
      + `${full.join(", ")})`);
    if (l.brief?.pending) continue; // makes the brief (preBrief)
    if (!l.brief?.sha256) { faults.push(`${at}: no brief carried`);
      continue; }
    if (prev && l.rules.version !== prev.rules.version) {
      faults.push(`${at}: rules version ${l.rules.version} differs `
        + `from ${prev.rules.version} (${prev.step})`);
    }
    if (prev && l.brief.sha256 !== prev.brief.sha256) {
      const explained = amendments.some((a) => day(a.at ?? a.date)
        >= day(prev.at) && day(a.at ?? a.date) <= day(l.at));
      if (!explained) faults.push(`${at}: brief ${l.brief.sha256
        .slice(0, 12)} differs from ${prev.brief.sha256.slice(0, 12)} `
        + `(${prev.step}) with no amendment between`);
    }
    prev = l;
  }
  return faults;
}

/** The faults of one job folder's trace. */
export const traceFaults = (dir, amendments, root) => consistency(
  readUsageRaw(dir), amendments, root);
