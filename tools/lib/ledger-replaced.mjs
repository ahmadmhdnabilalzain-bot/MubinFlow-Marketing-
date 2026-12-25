// An entry that says it replaces an earlier id, with no row for that id
// in org/ledger-supersedes.json: the old rule would still be handed out.
import fs from "node:fs";
import path from "node:path";
import { ledgerRows } from "./ledger-digest.mjs";
import { loadSupersedes } from "./ledger-supersedes.mjs";

// the replacing words, then up to 40 characters, then the id or ids
const CLAIM = new RegExp("\\b(?:replaces|replaced|supersedes|withdraws|"
  + "narrows|in place of|changes)\\b([^.(;]{0,40}?\\b[345][a-z]{1,2}\\b"
  + "(?:(?:\\s+and\\s+|[/,]\\s*)[345][a-z]{1,2}\\b)*)", "gi");
const ID = /\b[345][a-z]{1,2}\b/g;

/** One line per replacement the ledger states and the map does not. */
export function unrecorded(root) {
  const f = path.join(root, "LEDGER.md");
  if (!fs.existsSync(f)) return [];
  const rows = ledgerRows(fs.readFileSync(f, "utf8"));
  const at = new Map(rows.map((r, i) => [r.id, i]));
  const map = loadSupersedes(root);
  const out = new Set();
  rows.forEach((r, i) => {
    for (const [, tail] of r.body.matchAll(CLAIM)) {
      for (const old of tail.match(ID) ?? []) {
        if (!(at.get(old) < i) || map[old]?.by.includes(r.id)) continue;
        out.add(`${old}: ${r.id} says it replaces it, no row says so`);
      }
    }
  });
  return [...out].sort();
}
