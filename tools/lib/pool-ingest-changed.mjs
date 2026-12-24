// The batch road of the ingest (LEDGER 4uv): every changed pack file is
// judged at once. The pool with all of them at their last recorded text
// (git's copy) is measured, then the pool with all of them as they are.
// Same judgement and refusal as one ingest; one record a file; a refusal
// names the file at fault and records nothing.
import fs from "node:fs";
import path from "node:path";
import { render } from "../build-pool.mjs";
import { Journal } from "./pool-ingest-journal.mjs";
import { totals, rises, prefixChanges } from "./pool-ingest-audit.mjs";
import { placeOf, withRow } from "./pool-ingest-place.mjs";
import { MAP_FILE, loadMap, sha16, SEGMENTS } from "./pool-map.mjs";
import { addRecord, generatedOf } from "./pool-ingest-check.mjs";
import { settle, measure, judge } from "./pool-ingest.mjs";

function check(root, items) {
  const map = loadMap(root);
  for (const r of items) {
    const known = r.unserved || r.service === "common"
      || map.services[r.service];
    if (!known || !SEGMENTS.includes(r.segment)) throw new Error(`${r.file}:`
      + ` no seat "${r.service}/${r.segment}" in the map`);
    if (generatedOf(root, r.file)) throw new Error(`${r.file} is generated`);
  }
  if (!fs.existsSync(path.join(root, "pool"))) throw new Error(
    "the pool is not built: run node tools/build-pool.mjs first");
}

const placed = (root, r) => ({ ...r, incoming: fs.readFileSync(path.join(
  root, r.file)), place: placeOf(root, path.join(root, r.file), r.service) });

/** The pool with every file as git has it, and its measure. */
async function atPrior(root, j, ctx, batch, opts) {
  for (const { place } of batch) {
    if (place.prior) j.write(place.target, place.prior);
    else j.remove(place.target);
  }
  settle(root, j, ctx);
  return measure(root, ctx, opts);
}

/** The pool with every file in, and its measure. */
async function apply(root, j, ctx, batch, opts) {
  let raw = loadMap(root, true);
  for (const r of batch) {
    j.write(r.place.target, r.incoming);
    if (r.unserved) continue;
    const map = withRow(raw, r.place.target, r.service, r.segment, root,
      loadMap(root));
    if (map !== raw) j.write(MAP_FILE, render(map));
    raw = map;
  }
  settle(root, j, ctx);
  return measure(root, ctx, opts);
}

const names = (item, file) => String(typeof item === "string" ? item
  : JSON.stringify(item)).includes(file);

/** The files that alone add more findings than they remove: one file's
 * new fault is not paid for by another file's mend. */
export function atFault(before, after, files) {
  const out = new Map();
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const old = before.get(key) ?? [], now = after.get(key) ?? [];
    const had = new Set(old), has = new Set(now);
    for (const f of files) {
      const fresh = now.filter((i) => !had.has(i) && names(i, f));
      const gone = old.filter((i) => !has.has(i) && names(i, f));
      if (fresh.length <= gone.length) continue;
      out.set(f, [...out.get(f) ?? [], `check ${key.split("|")[0]} (${
        key.split("|")[1]}): ${fresh[0]}`]);
    }
  }
  return out;
}

function verdict(before, after, ctx, batch) {
  const lines = [];
  const over = judge(before, after, ctx, lines);
  const fault = atFault(before.items, after.items,
    batch.map((r) => r.place.target));
  for (const [f, why] of fault) {
    lines.push(`${f}: at fault`, ...why.slice(0, 5).map((w) => `  ${w}`));
  }
  if (over && !fault.size && rises(before.items, after.items).length) {
    lines.push("no finding names one file: ingest the files of the failing "
      + "service one at a time to find it");
  }
  return { refused: over || fault.size > 0, lines };
}

/** Records every file of `items` ([{ file, service, segment }]), or none.
 * Returns { ok, dry, lines, records }. The files are left as the author
 * wrote them either way. */
export async function ingestChanged(opts) {
  const { root, items } = opts;
  if (!items.length) return { ok: true, dry: !!opts.dry, lines: [],
    records: [] };
  check(root, items);
  const batch = items.map((r) => placed(root, r));
  const [first, ...more] = batch.map((r) => r.place.target);
  const ctx = { target: first, more, seen: new Set(), services: new Set() };
  const j = new Journal(root);
  try {
    const before = await atPrior(root, j, ctx, batch, opts);
    const after = await apply(root, j, ctx, batch, opts);
    const { refused, lines } = verdict(before, after, ctx, batch);
    const date = opts.date ?? new Date().toISOString().slice(0, 10);
    const moved = prefixChanges(before.prefix, after.prefix)
      .map((c) => c.service);
    const records = batch.map((r) => ({ file: r.place.target,
      sha: sha16(r.incoming), ...(r.unserved ? { services: [] }
        : { service: r.service }), segment: r.segment, date,
      before: totals(before.items), after: totals(after.items),
      prefixChanged: moved }));
    if (refused || opts.dry) j.restore();
    else addRecord(root, ...records);
    return { ok: !refused, dry: !!opts.dry, lines, records };
  } catch (e) { j.restore(); throw e; }
}
