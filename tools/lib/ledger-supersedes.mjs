// Superseded rules (docs/plan/pool-knowledge-upgrade.md, unit 7). The
// ledger drops an entry when a later one replaces it, but an entry can
// be replaced in part, and its card keeps stating the old half. The
// reviewed map org/ledger-supersedes.json names each such entry, the
// later ids that replace it and what no door card of it may say any
// more. The check fails when a door still carries that.
//
// Row: { "<old id>": { by: [later ids], gone: "all" | [regex source,
// ...], why } }. `gone` "all": no card of the old id reaches any door.
// Otherwise no card text of the old id may match a regex (case blind).
import fs from "node:fs";
import path from "node:path";
import { ledgerIds } from "./ledger-digest.mjs";
import { cardsFor, mapServices } from "./ledger-scope.mjs";

export const SUPERSEDES_FILE = "org/ledger-supersedes.json";

/** The rows of the map: {} when the file is missing or unreadable. */
export function loadSupersedes(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, SUPERSEDES_FILE),
      "utf8")).supersedes ?? {};
  } catch { return {}; }
}

/** Ids ruled to state no rule (only a quoted aside or an opening):
 * {id: why}. The list leaves them out. */
function noRuleFaults(root, ids) {
  const f = path.join(root, SUPERSEDES_FILE);
  const { noRule = {} } = JSON.parse(fs.readFileSync(f, "utf8"));
  return Object.entries(noRule).flatMap(([id, why]) => [
    ids.includes(id) ? null : "not in LEDGER.md",
    why ? null : "no reason",
  ].filter(Boolean).map((t) => `${SUPERSEDES_FILE} noRule ${id}: ${t}`));
}

/** The patterns of a row ([] for "all"). Throws on a bad regex. */
const patterns = (row) => row.gone === "all" ? []
  : row.gone.map((g) => new RegExp(g, "i"));

/** Faults of the map itself: every id is in the ledger, the replacing
 * ids come later in it, and `gone` is "all" or sound patterns. */
export function mapFaults(root, rows = loadSupersedes(root)) {
  const f = path.join(root, "LEDGER.md"), out = [];
  if (!fs.existsSync(path.join(root, SUPERSEDES_FILE))) return [
    `${SUPERSEDES_FILE} is missing`];
  const ids = fs.existsSync(f) ? ledgerIds(fs.readFileSync(f, "utf8")) : [];
  const at = (id) => ids.indexOf(id);
  out.push(...noRuleFaults(root, ids));
  for (const [old, row] of Object.entries(rows)) {
    const w = `${SUPERSEDES_FILE} ${old}`;
    if (at(old) < 0) out.push(`${w}: not in LEDGER.md (the entry is gone: `
      + "drop the row)");
    if (!row.by?.length) out.push(`${w}: "by" names no later id`);
    for (const b of row.by ?? []) {
      if (at(b) < 0) out.push(`${w}: "${b}" is not in LEDGER.md`);
      else if (at(b) <= at(old)) out.push(`${w}: "${b}" is not later `
        + "than the entry it replaces");
    }
    if (!row.why) out.push(`${w}: "why" is empty`);
    if (row.gone !== "all" && !(Array.isArray(row.gone)
      && row.gone.length)) {
      out.push(`${w}: "gone" is "all" or a list of patterns`);
      continue;
    }
    try { patterns(row); } catch (e) {
      out.push(`${w}: a "gone" pattern is not a regex (${e.message})`);
    }
  }
  return out;
}

/** Whether a clause of the old entry is one that was replaced (so a
 * card may leave it out: card fidelity does not flag it). */
export function isReplaced(id, clause, rows) {
  const row = rows[id];
  return !!row && (row.gone === "all" || patterns(row).some((p) =>
    p.test(clause)));
}

/** Faults of the doors: a card of a replaced entry that still states
 * what a later entry replaced. One line each, service first. */
export function supersededFaults(root, services = mapServices(root)) {
  if (!fs.existsSync(path.join(root, "LEDGER.md"))) return [];
  const rows = loadSupersedes(root), out = mapFaults(root, rows);
  if (out.length) return out;
  for (const service of services) {
    for (const c of cardsFor(root, service) ?? []) {
      const row = rows[c.id];
      if (!row) continue;
      const by = row.by.join(", ");
      if (row.gone === "all") out.push(`${service}: the card of ${c.id} `
        + `is in the door, but ${by} replaced the rule: "${c.text}"`);
      else if (patterns(row).some((p) => p.test(c.text))) out.push(
        `${service}: the card of ${c.id} states what ${by} replaced `
        + `(${row.why}): "${c.text}"`);
    }
  }
  return out;
}
