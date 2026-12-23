// New knowledge enters the pool through here and nowhere else (LEDGER
// 4uv): the file is placed, the pool is rebuilt for the services it
// serves, and the audit and the cached prefixes are measured before
// and after. A change that raises any audit count, or moves the prefix
// of a service it does not serve, is rolled back.
import fs from "node:fs";
import path from "node:path";
import { everything, render } from "../build-pool.mjs";
import { refreshService } from "./pool-copies.mjs";
import { Journal } from "./pool-ingest-journal.mjs";
import { auditItems, totals, rises, describeRise, realPrefixes,
  prefixChanges } from "./pool-ingest-audit.mjs";
import { placeOf, withRow } from "./pool-ingest-place.mjs";
import { MAP_FILE, loadMap, plan, sha16, SEGMENTS } from "./pool-map.mjs";
import { addRecord, generatedOf } from "./pool-ingest-check.mjs";

const copiesOf = (entries, source) => entries.filter((e) =>
  e.source === source).flatMap((e) => e.copies.flatMap((c) => [c,
  `${c}.pool`]));

/** Rebuilds the map's files and the copies of `sources` (the index and
 * the digest included). `seen` keeps every copy path met, so a copy
 * that no longer belongs is removed. */
export function settle(root, j, ctx) {
  const { files, plan: p } = everything(root);
  const text = (f) => fs.existsSync(path.join(root, f)) ? fs.readFileSync(
    path.join(root, f), "utf8") : null;
  const changed = files.filter((f) => text(f.file) !== f.text);
  for (const f of changed) j.write(f.file, f.text);
  const srcs = new Set([ctx.target, ...(ctx.more ?? []),
    ...changed.map((f) => f.file)]);
  const now = new Set();
  for (const s of srcs) for (const c of copiesOf(p.entries, s)) now.add(c);
  for (const c of now) { j.save(c); ctx.seen.add(c); }
  for (const c of ctx.seen) if (!now.has(c)) j.remove(c);
  for (const e of p.entries.filter((x) => srcs.has(x.source))) {
    for (const s of e.services) ctx.services.add(s);
  }
  const mine = p.entries.filter((e) => srcs.has(e.source));
  for (const s of ctx.services) refreshService(root, mine, s);
}

const need = (root, opts) => {
  const map = loadMap(root);
  const ok = opts.service === "common" || map.services[opts.service];
  if (!ok) throw new Error(`"${opts.service}" is not a service in the map`
    + " (or common)");
  if (!SEGMENTS.includes(opts.segment)) throw new Error(`"${opts.segment}"`
    + ` is not a segment (${SEGMENTS.join(", ")})`);
  if (!fs.existsSync(path.join(root, "pool"))) throw new Error(
    "the pool is not built: run node tools/build-pool.mjs first");
};

/** Measures the pool as it stands. */
export async function measure(root, ctx, opts) {
  const names = Object.keys(loadMap(root).services);
  const get = opts.prefixOf ?? realPrefixes;
  return { items: auditItems(root), prefix: await get(root, names) };
}

/** Puts the file into the pool, or refuses and rolls back. Returns
 * { ok, dry, lines, record }. Nothing is changed when it is refused or
 * `dry` is set. */
export async function ingest(opts) {
  const root = opts.root, lines = [];
  need(root, opts);
  const incoming = fs.readFileSync(opts.file);
  const place = placeOf(root, opts.file, opts.service);
  const gen = generatedOf(root, place.target);
  if (gen) throw new Error(`${place.target} is generated: run `
    + `${gen.command}, then node tools/pool.mjs ingest-generated`);
  const j = new Journal(root);
  const ctx = { target: place.target, seen: new Set(),
    services: new Set() };
  try {
    const before = await atPrior(root, j, ctx, place, opts);
    const after = await apply(root, j, ctx, place, incoming, opts);
    const refusal = judge(before, after, ctx, lines);
    const record = { file: place.target, sha: sha16(incoming),
      service: opts.service, segment: opts.segment,
      date: opts.date ?? new Date().toISOString().slice(0, 10),
      before: totals(before.items), after: totals(after.items),
      prefixChanged: prefixChanges(before.prefix, after.prefix)
        .map((c) => c.service) };
    if (refusal || opts.dry) j.restore();
    // a dry run only looks: the author's file is never touched by it
    if (refusal && place.inRepo && !opts.dry) stash(root, place, incoming);
    if (!refusal && !opts.dry) addRecord(root, record);
    return { ok: !refusal, dry: !!opts.dry, lines, record };
  } catch (e) { j.restore(); throw e; }
}

/** The pool with the file as it was, and its measure. */
async function atPrior(root, j, ctx, place, opts) {
  if (place.inRepo) {
    if (place.prior) j.write(place.target, place.prior);
    else j.remove(place.target);
  }
  if (place.prior) settle(root, j, ctx);
  return measure(root, ctx, opts);
}

/** The pool with the file in, and its measure. */
async function apply(root, j, ctx, place, incoming, opts) {
  // judged by the map as the pool reads it, written to the map as kept:
  // the rows byName derives stay out of the file
  const raw = loadMap(root, true);
  const map = withRow(raw, place.target, opts.service, opts.segment, root,
    loadMap(root));
  if (map !== raw) j.write(MAP_FILE, render(map));
  j.write(place.target, incoming);
  settle(root, j, ctx);
  return measure(root, ctx, opts);
}

/** The refusal lines of a change, or none: audit counts that rose, and
 * prefixes that moved for services the file does not serve. */
export function judge(before, after, ctx, lines) {
  const bad = rises(before.items, after.items);
  const moved = prefixChanges(before.prefix, after.prefix);
  const cold = moved.filter((m) => !ctx.services.has(m.service));
  for (const r of bad) lines.push(...describeRise(r));
  for (const m of cold) lines.push(`cache: ${m.service} is not served `
    + `by this file but its prefix changed at byte ${m.at}`);
  for (const m of moved.filter((x) => ctx.services.has(x.service))) {
    lines.push(`cache: ${m.service} prefix changes at byte ${m.at} `
      + `(${m.before} -> ${m.after} bytes)`);
  }
  lines.push(`served: ${[...ctx.services].join(", ") || "none"}`);
  lines.push(`cache kept for: ${[...after.prefix.keys()].filter((s) =>
    !moved.some((m) => m.service === s)).join(", ") || "none"}`);
  return bad.length > 0 || cold.length > 0;
}

/** A refused in-repo file goes back to its prior (git's copy, or
 * gone) and is kept where the lead can read it. */
function stash(root, place, incoming) {
  const f = path.join(root, "lab/private/pool-ingest",
    `${path.basename(place.target)}.rejected`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, incoming);
  const t = path.join(root, place.target);
  if (place.prior) fs.writeFileSync(t, place.prior);
  else fs.rmSync(t, { force: true });
}
