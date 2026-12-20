// What each service's copy of the rules digest drops (LEDGER 4ut, 4tx):
// a service carries whole only the owner rules that govern it. The
// digest keeps one line for every entry of LEDGER.md; the copies cut,
// as `scoped` items of the map, the lines that are not for agents (a
// fact, a rule of the lead's conduct or of the repository: the
// pseudo-service "lead") and the lines that name other services only.
// The classes are those of org/ledger-map/; the words are those the
// audit reads (pool-audit-ledger.mjs), so the two always agree.
import fs from "node:fs";
import path from "node:path";
import { DIGEST_FILE, ledgerRows } from "./ledger-digest.mjs";
import { ruleRecords, isLeadRule, governs } from "./pool-audit-ledger.mjs";
import { SERVICES } from "./pool-packs.mjs";

export const LEAD = "lead";

/** { services, why } for a row the agents do not all carry, or null. */
export function cutOf(row, recs) {
  const text = `${row.title} ${row.rule}`;
  const rec = recs.get(row.id) ?? recs.get(`${row.id}-c`);
  if (!rec) return { services: [LEAD], why: "not an owner rule: a fact "
    + "or a record, kept for the lead (4ut)" };
  if (isLeadRule(text)) return { services: [LEAD], why: "a rule of the "
    + "lead's conduct, sessions or the repository (4ut)" };
  const mine = SERVICES.filter((s) => governs(text, s));
  if (mine.length === SERVICES.length) return null;
  return { services: mine, why: "names the work of other services only "
    + "(4tw, 4ut)" };
}

/** The scoped items of the digest copies, in ledger order. */
export function ledgerCuts(root) {
  const f = path.join(root, "LEDGER.md");
  if (!fs.existsSync(f)) return [];
  const recs = ruleRecords(root), seen = new Set(), out = [];
  for (const row of ledgerRows(fs.readFileSync(f, "utf8"))) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const cut = cutOf(row, recs);
    if (cut) out.push({ file: DIGEST_FILE, item: `- ${row.id}:`, ...cut });
  }
  return out;
}
