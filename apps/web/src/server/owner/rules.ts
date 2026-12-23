// The state of the rules: the rows of `org/ledger-map`, read as they
// are filed. Files only; nothing is written.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { RuleFact } from "../../owner/facts";

/** The repository's root: the nearest folder above here that holds
 * `org/ledger-map`. */
export function repoRoot(from = process.cwd()): string | null {
  let dir = from;
  for (let i = 0; i < 8; i++) {
    try {
      if (readdirSync(path.join(dir, "org", "ledger-map")).length > 0) {
        return dir;
      }
    } catch { /* not here */ }
    dir = path.dirname(dir);
  }
  return null;
}

/** No VAT wording on any screen (LEDGER 4ru): a ledger row that
 * still names it is shown without the word. */
const noVat = (t: string) => t.replace(/\s*\bVAT\b(\s+and)?/gi, "")
  .replace(/\s{2,}/g, " ");

type Row = { id: string; title: string; class: string; grade: string;
  evidence?: string[] };

export function readRules(root = repoRoot()): RuleFact[] {
  if (!root) return [];
  const dir = path.join(root, "org", "ledger-map");
  const out: RuleFact[] = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    try {
      const j = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as
        { rows?: Row[] };
      for (const r of j.rows ?? []) {
        out.push({ id: r.id, title: noVat(r.title), cls: r.class,
          grade: r.grade, evidence: (r.evidence ?? []).map(noVat) });
      }
    } catch { /* a file that is not a map is skipped */ }
  }
  return out;
}

/** The seats of the agency: one folder of `agents/` each. */
export function readAgents(root = repoRoot()): string[] {
  if (!root) return [];
  try {
    return readdirSync(path.join(root, "agents"), { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => e.name).sort();
  } catch { return []; }
}
