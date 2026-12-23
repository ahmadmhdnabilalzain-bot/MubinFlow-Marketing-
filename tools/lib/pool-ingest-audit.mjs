// What an ingest measures before and after (LEDGER 4uv): the count of
// each audit check for each service, and the door's cached prefix of
// each service. A count that rises, or a prefix of a service the
// ingest does not serve that changes, refuses the ingest.
import { runFull } from "./pool-audit-full.mjs";
import { firstDifference } from "./prompt-cache.mjs";

/** Every check's items by key `<check>|<service or global>`. */
export function auditItems(root) {
  const out = new Map();
  for (const r of runFull({ root }).filter((x) => !x.info)) {
    for (const [s, items] of Object.entries(r.perService)) {
      out.set(`${r.n}|${s}`, items);
    }
    if (r.global.length || !Object.keys(r.perService).length) {
      out.set(`${r.n}|global`, r.global);
    }
  }
  return out;
}

/** The total of each check, as the record keeps it. */
export function totals(items) {
  const t = {};
  for (const [k, v] of items) t[k.split("|")[0]] = (t[k.split("|")[0]]
    ?? 0) + v.length;
  return Object.fromEntries(Object.entries(t).sort());
}

/** The checks that rose: key, counts and the findings that are new. */
export function rises(before, after) {
  const out = [];
  for (const [k, items] of after) {
    const old = before.get(k) ?? [];
    if (items.length <= old.length) continue;
    const had = new Set(old);
    out.push({ key: k, before: old.length, after: items.length,
      fresh: items.filter((i) => !had.has(i)) });
  }
  return out;
}

const NAMES = { 1: "coverage", 2: "duplication", 3: "scoping",
  4: "contradictions", 5: "model call paths", 6: "staleness",
  7: "owner rules", 8: "door size", 9: "door scope",
  10: "revision rounds", 11: "card fidelity", 12: "superseded rules" };

export function describeRise(r, limit = 10) {
  const [n, who] = r.key.split("|");
  const lines = [`check ${n} ${NAMES[n]} (${who}): ${r.before} -> `
    + `${r.after}`];
  for (const f of r.fresh.slice(0, limit)) lines.push(`  new: ${f}`);
  if (r.fresh.length > limit) lines.push(`  ... and ${r.fresh.length
    - limit} more`);
  return lines;
}

/** The text every call of a service starts with, by service. */
export async function realPrefixes(root, services) {
  const { assemble } = await import("./model-door.mjs");
  const out = new Map();
  for (const s of services) {
    try {
      out.set(s, assemble("social-media-manager", root,
        { service: s }).prefix);
    } catch (e) { out.set(s, `refused: ${e.message}`); }
  }
  return out;
}

/** The services whose prefix changed, with where it first differs. */
export function prefixChanges(before, after) {
  const out = [];
  for (const [s, text] of after) {
    const at = firstDifference(before.get(s) ?? "", text);
    if (at >= 0) out.push({ service: s, at,
      before: Buffer.byteLength(before.get(s) ?? ""),
      after: Buffer.byteLength(text) });
  }
  return out;
}
