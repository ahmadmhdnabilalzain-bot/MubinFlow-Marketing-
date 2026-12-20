// The reviewed list of owner rules that reach some services only
// (org/pool-rule-scope.json; LEDGER 4ut, 4uy). Default: a rule
// reaches every agent service; a row is the only way to narrow it.
import fs from "node:fs";
import path from "node:path";
import { SERVICES } from "./pool-packs.mjs";

export const SCOPE_FILE = "org/pool-rule-scope.json";
const RULING = /\b4[0-9a-z]{2}\b|\bowner\b/i;

/** Faults of the rows: unknown service, no why, no ruling named. */
export function scopeFaults(rows) {
  const out = [], seen = new Set();
  for (const r of rows) {
    const at = `${SCOPE_FILE} ${r?.id}`;
    if (!r || typeof r.id !== "string" || !r.id) out.push(`${at}: no id`);
    else if (seen.has(r.id)) out.push(`${at}: listed twice`);
    seen.add(r?.id);
    const sv = Array.isArray(r?.services) ? r.services : [];
    if (!sv.length || sv.some((s) => !SERVICES.includes(s))) out.push(
      `${at}: services must be a non-empty list of service ids`);
    if (sv.length === SERVICES.length) out.push(`${at}: names every `
      + "service, so it is no row");
    if (!RULING.test(String(r?.why ?? ""))) out.push(`${at}: why must `
      + "name the owner's ruling that limits it");
  }
  return out;
}

const load = (root) => {
  const f = path.join(root, SCOPE_FILE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
};

/** The rows, or a thrown error naming each fault. */
export function scopeRows(root) {
  const rows = load(root).rows ?? [], faults = scopeFaults(rows);
  if (faults.length) throw new Error(faults.join("; "));
  return rows;
}

/** Ids of fact-class entries every service carries all the same. */
export function carriedIds(root) {
  const rows = load(root).carry ?? [];
  const bad = rows.filter((r) => !r.id || !RULING.test(r.why ?? ""));
  if (bad.length) throw new Error(`${SCOPE_FILE}: carry rows need an `
    + "id and a why naming the owner's ruling");
  return new Set(rows.map((r) => r.id));
}
