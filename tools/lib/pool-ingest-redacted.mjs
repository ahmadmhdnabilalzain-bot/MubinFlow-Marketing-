// Redacted study files enter the pool in one batch (LEDGER 4uv): one
// audit before, one after, roll back on a rise. A file passes only when
// its change since `since` is details replaced by placeholders; one
// other change refuses the whole batch and nothing is recorded.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { Journal } from "./pool-ingest-journal.mjs";
import { judge } from "./pool-ingest.mjs";
import { prefixChanges } from "./pool-ingest-audit.mjs";
import { measureAt, recordsOf } from "./pool-ingest-generated.mjs";
import { onlyRedacted } from "./pool-redaction.mjs";
import { GENERATED_SOURCES, LEDGER, addRecord, changedFiles, generatedOf }
  from "./pool-ingest-check.mjs";

/** The names being taken out, one a line: kept out of git. */
export const NAMES = "lab/private/redacted-names.txt";
const namesOf = (root) => fs.existsSync(path.join(root, NAMES))
  ? fs.readFileSync(path.join(root, NAMES), "utf8").split("\n")
    .map((l) => l.trim()).filter(Boolean) : [];

function fileAt(root, since, rel) {
  try {
    return execFileSync("git", ["show", `${since}:${rel}`], { cwd: root,
      stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
  } catch { return null; }
}

/** The pending files, their old and new bytes, and why any may not. */
function sort(root, since, sources, names) {
  // the ledger and generated files enter by their own paths
  const todo = (changedFiles(root) ?? []).filter((f) =>
    f !== LEDGER && !generatedOf(root, f, sources));
  const was = new Map(), now = new Map(), lines = [];
  for (const rel of todo) {
    const old = fileAt(root, since, rel);
    const bytes = fs.readFileSync(path.join(root, rel));
    was.set(rel, old);
    now.set(rel, bytes);
    if (!old) lines.push(`${rel}: not in ${since}`);
    else if (old.equals(bytes) || !onlyRedacted(old.toString("utf8"),
      bytes.toString("utf8"), names)) {
      lines.push(`${rel}: changed by more than a redaction since ${since}`
        + ` (a name taken out is listed in ${NAMES})`);
    }
  }
  return { todo, was, now, lines };
}

/** Records every pending redacted file, or refuses. Returns
 * { ok, dry, lines, records }. */
export async function ingestRedacted(opts) {
  const { root, since } = opts;
  if (!since) throw new Error("name the commit before the redaction");
  const { todo, was, now, lines } = sort(root, since,
    opts.sources ?? GENERATED_SOURCES, opts.names ?? namesOf(root));
  if (lines.length) return { ok: false, lines, records: [] };
  if (!todo.length) return { ok: true, records: [],
    lines: ["redacted files: nothing is waiting"] };
  if (!fs.existsSync(path.join(root, "pool"))) throw new Error(
    "the pool is not built: run node tools/build-pool.mjs first");
  const j = new Journal(root);
  const ctx = { target: todo[0], more: todo, seen: new Set(),
    services: new Set() };
  try {
    const before = await measureAt(root, j, ctx, [...was], opts);
    const after = await measureAt(root, j, ctx, [...now], opts);
    const refused = judge(before, after, ctx, lines);
    const moved = prefixChanges(before.prefix, after.prefix).map((c) =>
      c.service);
    const records = recordsOf(root, todo, now, before, after, moved, opts);
    if (refused || opts.dry) j.restore();
    else for (const r of records) addRecord(root, r);
    return { ok: !refused, dry: !!opts.dry, lines, records };
  } catch (e) { j.restore(); throw e; }
}
