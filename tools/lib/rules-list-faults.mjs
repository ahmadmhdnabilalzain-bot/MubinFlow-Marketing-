// Faults of the generated rules-in-force list: a line that states what
// a later entry replaced, or a line with no rule text (a bare title, a
// cut sentence, a pointer to another file).
import fs from "node:fs";
import path from "node:path";
import { DIGEST_FILE, ledgerRows } from "./ledger-digest.mjs";
import { loadSupersedes } from "./ledger-supersedes.mjs";

const BARE = /(\.\.\.|:)$|^The owner's words are in `[^`]*`\.?$/;

/** [{id, text}] the lines of the list, continuation lines joined. */
export function listLines(list) {
  const joined = list.replace(/\n {2}(?=\S)/g, " ");
  return [...joined.matchAll(/^- (\w+(?:-[a-z])?): (.*)$/gm)]
    .map((m) => ({ id: m[1], text: m[2].trim() }));
}

function replacedFault({ id, text }, row) {
  if (!row) return null;
  const by = row.by.join(", ");
  if (row.gone === "all") return `${id}: replaced by ${by}, still listed`;
  const old = row.gone.some((g) => new RegExp(g, "i").test(text));
  return old ? `${id}: states what ${by} replaced` : null;
}

/** The faults of the root's list; [] when it has none. */
export function listFaults(root) {
  const f = path.join(root, DIGEST_FILE);
  const ledger = path.join(root, "LEDGER.md");
  if (!fs.existsSync(f) || !fs.existsSync(ledger)) return [];
  const rows = loadSupersedes(root);
  const titles = new Map(ledgerRows(fs.readFileSync(ledger, "utf8"))
    .filter((r) => !r.derived).map((r) => [r.id, r.title]));
  return listLines(fs.readFileSync(f, "utf8")).flatMap((line) => {
    const bare = BARE.test(line.text) || line.text === titles.get(line.id);
    return [replacedFault(line, rows[line.id]),
      bare ? `${line.id}: no rule text` : null].filter(Boolean);
  });
}
