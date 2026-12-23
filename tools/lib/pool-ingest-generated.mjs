// Generated knowledge enters the pool by its generator (LEDGER 4uv):
// the generator step records every file it wrote, with every service
// the map gives it. The audit is measured before and after, as in an
// ingest, and a rise refuses. A person never records these files.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Journal } from "./pool-ingest-journal.mjs";
import { settle, measure, judge } from "./pool-ingest.mjs";
import { totals, prefixChanges } from "./pool-ingest-audit.mjs";
import { headOf } from "./pool-ingest-place.mjs";
import { GENERATED_SOURCES, addRecord, changedFiles, generatedOf,
  liveSources } from "./pool-ingest-check.mjs";
import { loadMap, plan, sha16 } from "./pool-map.mjs";

/** The generated files with no record at their current sha. */
export function pendingGenerated(root, sources = GENERATED_SOURCES) {
  return (changedFiles(root) ?? []).filter((f) => generatedOf(root, f,
    sources));
}

const runIn = (cmd, root) => execSync(cmd, { cwd: root, stdio: "pipe" });

/** Faults of the generators the pending files come from: a generator
 * whose check fails did not write them (a hand edit). */
function notCurrent(root, todo, sources, run) {
  const out = [];
  for (const s of liveSources(root, sources)) {
    if (!todo.some((f) => f.startsWith(`${s.folder}/`))) continue;
    try { run(s.check, root); } catch {
      out.push(`${s.folder}: a file differs from what its generator `
        + `writes (edited by hand?): run ${s.command}`);
    }
  }
  return out;
}

/** Writes each file as given (bytes, or null to remove) and measures. */
export async function measureAt(root, j, ctx, files, opts) {
  for (const [rel, bytes] of files) {
    if (bytes) j.write(rel, bytes); else j.remove(rel);
  }
  settle(root, j, ctx);
  return measure(root, ctx, opts);
}

/** Where the map seats a file: its services and its segment. */
function seatOf(root, rel) {
  const mine = plan(root, loadMap(root)).entries.filter((e) =>
    e.source === rel);
  return { services: [...new Set(mine.flatMap((e) => e.services))],
    segment: mine[0]?.segment ?? "none" };
}

export function recordsOf(root, todo, now, before, after, moved, opts) {
  const date = opts.date ?? new Date().toISOString().slice(0, 10);
  return todo.map((rel) => {
    const { services, segment } = seatOf(root, rel);
    return { file: rel, sha: sha16(now.get(rel)),
      service: services[0] ?? "none", services, segment, date,
      before: totals(before.items), after: totals(after.items),
      prefixChanged: moved };
  });
}

/** Records the generated files that no record holds, or refuses and
 * puts the pool back. Returns { ok, dry, lines, records }. */
export async function ingestGenerated(opts) {
  const { root } = opts, sources = opts.sources ?? GENERATED_SOURCES;
  const todo = pendingGenerated(root, sources);
  if (!todo.length) return { ok: true, lines: ["generated pool files: "
    + "every file is recorded"], records: [] };
  const lines = notCurrent(root, todo, sources, opts.run ?? runIn);
  if (lines.length) return { ok: false, lines, records: [] };
  if (!fs.existsSync(path.join(root, "pool"))) throw new Error(
    "the pool is not built: run node tools/build-pool.mjs first");
  const now = new Map(todo.map((f) => [f, fs.readFileSync(path.join(root,
    f))]));
  const j = new Journal(root);
  const ctx = { target: todo[0], more: todo, seen: new Set(),
    services: new Set() };
  try {
    const before = await measureAt(root, j, ctx, todo.map((f) => [f,
      headOf(root, f)]), opts);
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
