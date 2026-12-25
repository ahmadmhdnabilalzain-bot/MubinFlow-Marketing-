// What each service's copy of the rules digest drops (LEDGER 4ut, 4uy):
// every entry reaches every agent service, unless it is cut for a
// stated reason. The digest keeps one line for every entry of
// LEDGER.md; the copies cut, as `scoped` items of the map, only:
//  - an entry that is a fact or superseded, by its record in
//    org/ledger-map/ (unless the reviewed file `carry`s it), or a
//    rule of the lead's conduct or of the repository: the
//    pseudo-service "lead";
//  - an entry the reviewed file org/pool-rule-scope.json limits to
//    some services, with the owner's ruling as its why.
// An entry with no record is carried by every service.
import fs from "node:fs";
import path from "node:path";
import { DIGEST_FILE, digestOf, ledgerRows, ruleInputs }
  from "./ledger-digest.mjs";
import { recordClasses, isLeadRule } from "./pool-audit-ledger.mjs";
import { scopeRows, carriedIds } from "./pool-rule-scope.mjs";

export const LEAD = "lead";

/** The record class of a ledger row: rule, fact, ... or undefined. */
export const classOf = (row, classes) => classes.get(row.id)
  ?? classes.get(`${row.id}-c`);

/** { services, why } for a row the agents do not all carry, or null. */
export function cutOf(row, classes, scope = new Map(),
  carry = new Set()) {
  const cls = classOf(row, classes);
  if (cls && cls !== "rule" && !carry.has(row.id)) return { services: [LEAD],
    why: `a ${cls} entry, not a rule: for the lead (4ut)` };
  if (!carry.has(row.id) && isLeadRule(`${row.title} ${row.rule}`)) return {
    services: [LEAD],
    why: "the lead's conduct or the repository (4ut)" };
  const s = scope.get(row.id);
  return s ? { services: s.services, why: s.why } : null;
}

/** The scoped items of the digest copies, in ledger order. */
export function ledgerCuts(root) {
  const f = path.join(root, "LEDGER.md");
  if (!fs.existsSync(f)) return [];
  const classes = recordClasses(root), seen = new Set(), out = [];
  const scope = new Map(scopeRows(root).map((r) => [r.id, r]));
  const carry = carriedIds(root);
  const text = fs.readFileSync(f, "utf8");
  const list = digestOf(text, ruleInputs(root));
  for (const row of ledgerRows(text)) {
    // an entry with nothing in force has no line to cut
    if (seen.has(row.id) || !list.includes(`\n- ${row.id}: `)) continue;
    seen.add(row.id);
    const cut = cutOf(row, classes, scope, carry);
    if (cut) out.push({ file: DIGEST_FILE, item: `- ${row.id}:`, ...cut });
  }
  return out;
}

const idOf = (item) => item.replace(/^- /, "").replace(/:$/, "");

/** Ids the reviewed rules cut from one service's digest copy. */
export const expectedCuts = (root, svc) => new Set(ledgerCuts(root)
  .filter((c) => !c.services.includes(svc)).map((c) => idOf(c.item)));

/** Ids the map's scoped items cut from one service's digest copy. */
export const mappedCuts = (map, svc) => new Set((map?.scoped ?? [])
  .filter((c) => c.file === DIGEST_FILE && !c.services.includes(svc))
  .map((c) => idOf(c.item)));
