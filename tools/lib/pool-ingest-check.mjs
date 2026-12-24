// The record of what entered the pool, the baseline it entered after,
// and the check that fails on any knowledge file that is neither at
// the baseline nor ingested (LEDGER 4uv).
import fs from "node:fs";
import path from "node:path";
import { render } from "../build-pool.mjs";
import { digestOf } from "./ledger-digest.mjs";
import { loadScope, mapServices, scopeFaults } from "./ledger-scope.mjs";
import { MAP_FILE, loadMap, sha16, walkKnowledge } from "./pool-map.mjs";

export const INGESTS = "org/pool-ingests.json";
export const BASELINE = "org/pool-baseline.json";
/** Generated from the ledger by the build, never ingested by hand:
 * the audit's staleness check holds it to the ledger. */
export const GENERATED = ["docs/ledger/rules-in-force.md"];
/** Pool sources written by a generator, not by a person (LEDGER 4uv):
 * the folder, the command that writes it, the generator file (a
 * missing one is skipped, not an error) and the command that exits 1
 * when a file differs from what the generator writes. */
export const GENERATED_SOURCES = [
  { folder: "skills/studio-catalogue", command: "npm run gen:studio",
    generator: "tools/gen-studio.mjs",
    check: "npm run gen:studio -- --check" },
  { folder: "skills/web-blocks", command: "node tools/gen-web-blocks.mjs",
    generator: "tools/gen-web-blocks.mjs",
    check: "node tools/gen-web-blocks.mjs --check" }];
/** The owner's record: guarded by the ledger map and the digest, not
 * by an ingest. It passes when the generated files are current. */
export const LEDGER = "LEDGER.md";

const read = (root, rel) => {
  const f = path.join(root, rel);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
};
/** JSON with one space of indent; a line too long for the 80 character
 * rule (a long file name and its sha) is broken after the colon. */
export const jsonOf = (o) => JSON.stringify(o, null, 1).split("\n")
  .map((l) => l.length <= 80 ? l : l.replace(/^(\s*"[^"]+"):( .+)$/,
    (_, k, v) => `${k}:\n${" ".repeat(k.search(/\S/) + 1)}${v.trim()}`))
  .join("\n");
const write = (root, rel, o) => fs.writeFileSync(path.join(root, rel),
  `${jsonOf(o)}\n`);

// A path too long for one line is kept split, as {"join": [...]}.
const LONG = 68;
const splitFile = (r) => typeof r.file !== "string" || r.file.length <= LONG
  ? r : { ...r, file: { join: r.file.match(/.{1,60}/g) } };
const wholeFile = (r) => r.file?.join
  ? { ...r, file: r.file.join.join("") } : r;

export const loadIngests = (root) => (read(root, INGESTS)?.ingests ?? [])
  .map(wholeFile);

export function addRecord(root, ...recs) {
  const old = read(root, INGESTS);
  write(root, INGESTS, shape([...(old?.ingests ?? []), ...recs]));
}

/** The file's content for a list of records. */
export const shape = (ingests) => ({ note: [
  "Every file that entered the knowledge pool after its baseline:",
  "where, when, and the audit counts before and after (LEDGER 4uv).",
  "Written by node tools/pool.mjs ingest and ingest-generated."],
ingests: ingests.map(splitFile) });

/** The generated sources whose generator exists in the repo. */
export const liveSources = (root, sources = GENERATED_SOURCES) =>
  sources.filter((s) => fs.existsSync(path.join(root, s.generator)));

/** The live generated source a file belongs to, or undefined. */
export const generatedOf = (root, rel, sources = GENERATED_SOURCES) =>
  liveSources(root, sources).find((s) => rel.startsWith(`${s.folder}/`));

/** The services of a record: old records name one `service`, new
 * ones a `services` list. */
export const recordServices = (r) => r.services
  ?? (r.service ? [r.service] : []);

/** The pool's source files with their shas. */
export function sourceShas(root) {
  return Object.fromEntries(walkKnowledge(root).filter((f) =>
    !GENERATED.includes(f)).map((f) => [f, sha16(fs.readFileSync(
    path.join(root, f)))]));
}

const nest = (flat) => {
  const tree = {};
  for (const [f, sha] of Object.entries(flat)) {
    const parts = f.split("/");
    let node = tree;
    for (const p of parts.slice(0, -1)) node = node[p] ??= {};
    node[parts.at(-1)] = sha;
  }
  return tree;
};

const flatten = (tree, base = "", out = {}) => {
  for (const [k, v] of Object.entries(tree)) {
    if (typeof v === "string") out[base + k] = v;
    else flatten(v, `${base}${k}/`, out);
  }
  return out;
};

/** Writes the baseline once; `force` writes it again. */
export function writeBaseline(root, { force = false, date } = {}) {
  if (fs.existsSync(path.join(root, BASELINE)) && !force) {
    throw new Error(`${BASELINE} exists: it is written once (--force)`);
  }
  const files = sourceShas(root);
  write(root, BASELINE, { note: ["The pool's source files and their shas",
    "when the pool was green (LEDGER 4uv). A file not here must have an",
    "ingest record in org/pool-ingests.json with its current sha."],
  date: date ?? new Date().toISOString().slice(0, 10),
  files: nest(files) });
  leaveOut(root);
  return Object.keys(files).length;
}

/** The baseline is a gate's data, not guidance: the map leaves it out. */
function leaveOut(root) {
  const map = loadMap(root);
  if ((map.leftOut ?? []).some((o) => o.match === BASELINE)) return;
  map.leftOut = [...(map.leftOut ?? []), { match: BASELINE, why: "a gate "
    + "or hold of the checker, not guidance for making" }];
  fs.writeFileSync(path.join(root, MAP_FILE), render(map));
}

/** Faults of the owner's record: the digest generated from the ledger
 * must be current (the test of audit check 6), else `npm run gen`. */
export function ledgerFaults(root) {
  const l = path.join(root, LEDGER), d = path.join(root, GENERATED[0]);
  if (!fs.existsSync(l) || !fs.existsSync(d)) return [];
  const text = fs.readFileSync(l, "utf8");
  const stale = digestOf(text) === fs.readFileSync(d, "utf8") ? []
    : [`${LEDGER}: changed while ${GENERATED[0]} is stale: `
      + "run npm run gen and node tools/build-pool.mjs"];
  return [...stale, ...scopeGaps(root, text)];
}

/** A new ledger id enters the pool with a scope (LEDGER 4vn, 4uv): the
 * ids of the ledger with no entry in org/ledger-scope.json. */
function scopeGaps(root, text) {
  const scope = loadScope(root);
  if (!scope) return [];
  return scopeFaults(scope, text, mapServices(root))
    .filter((f) => /: no scope$|not an id/.test(f))
    .map((f) => `${LEDGER}: ${f.replace(/^org\/ledger-scope\.json /, "")}; `
      + "add the id to org/ledger-scope.json (lead, all or services)");
}

/** The source files that are neither at the baseline nor recorded at
 * their current sha, or null when there is no baseline. */
export function changedFiles(root) {
  const base = read(root, BASELINE);
  if (!base) return null;
  const at = flatten(base.files), recs = loadIngests(root);
  const known = new Set(recs.map((r) => `${r.file}@${r.sha}`));
  return Object.entries(sourceShas(root)).filter(([f, sha]) =>
    at[f] !== sha && !known.has(`${f}@${sha}`)).map(([f]) => f);
}

/** Faults: files added or changed outside an ingest. The ledger is
 * not ingested: its change passes while its generated files are
 * current. A generated file enters by its generator, so a change to
 * one that no record holds was a hand edit. Every other source is at
 * the baseline or ingested. */
export function ingestFaults(root) {
  const changed = changedFiles(root);
  if (changed === null) return null;
  const base = flatten(read(root, BASELINE).files);
  const had = new Set(loadIngests(root).map((r) => r.file));
  const fault = (f) => {
    const g = generatedOf(root, f);
    if (g) return `${f}: generated file changed outside its generator: `
      + `run ${g.command}`;
    return base[f] || had.has(f) ? `${f}: changed outside an ingest`
      : `${f}: added outside an ingest`;
  };
  return [...changed.filter((f) => f !== LEDGER).map(fault),
    ...(changed.includes(LEDGER) ? ledgerFaults(root) : [])];
}
