// The full pool audit (LEDGER 4uo, W-PAUDIT): twelve checks, each a
// PASS or FAIL with a count, and the items the fix units work from.
// Check 8 (door size) holds each service to a ceiling in
// org/door-size.json; check 9 (door scope) fails on a door that holds
// an owner rule scoped to another service or to the lead (4vn);
// check 10 (revision rounds) fails when two sources in one service
// give different round counts; check 11 (card fidelity) fails on a
// card that drops a rule clause of its ledger entry and is not on the
// known list; check 12 (superseded rules) fails when a door card still
// states what a later ledger entry replaced.
// Nothing here fixes the pool and no check makes a model call.
import fs from "node:fs";
import path from "node:path";
import { REPO, loadPool, flatten, mapFaults, staleScoped }
  from "./knowledge-pool.mjs";
import { loadMap, plan, staleLeftOut, walkKnowledge, sha16, ruleFor }
  from "./pool-map.mjs";
import { copyFaults } from "./pool-copies.mjs";
import { digestOf, ruleInputs } from "./ledger-digest.mjs";
import { scopeItems } from "./pool-audit-scope.mjs";
import { contradictions } from "./pool-audit-contra.mjs";
import { pathItems } from "./pool-audit-paths.mjs";
import { ruleItems } from "./pool-audit-rules.mjs";
import { doorSizes } from "./pool-audit-size.mjs";
import { doorScopeItems } from "./pool-audit-door.mjs";
import { isActive, loadScope } from "./ledger-scope.mjs";
import { roundItems } from "./pool-audit-rounds.mjs";
import { fidelityFaults } from "./card-fidelity.mjs";
import { supersededFaults } from "./ledger-supersedes.mjs";
import { listFaults } from "./rules-list-faults.mjs";

export const OUT_DIR = "lab/private/pool-audit";
const LEDGERS = ["LEDGER.md", "docs/ledger/rules-in-force.md"];

const seatsOf = (entries) => {
  const by = new Map();
  for (const e of entries) for (const s of e.services) {
    const k = `${e.source}\0${s}`;
    by.set(k, [...(by.get(k) ?? []), e.segment]);
  }
  return by;
};

/** 1, global part: faults of the map as a whole. */
function coverageGlobal(ctx) {
  const { root, map } = ctx, out = [];
  const mine = new RegExp(`^(${ctx.all.join("|")})[/:]`);
  out.push(...mapFaults(root).filter((f) => !mine.test(f)));
  out.push(...staleLeftOut(root, map).map((f) => `${f}: left-out row `
    + "names no file"));
  out.push(...staleScoped(root, map).map((f) => `${f}: scoped row `
    + "names no file"));
  for (const c of map.scoped ?? []) {
    if (!c.services?.length) out.push(`${c.file}: item "${c.item}" is `
      + "cut from every service");
  }
  const idx = new Set(flatten(loadPool(root).tree).map((f) => f.path));
  for (const f of walkKnowledge(root)) if (!idx.has(f)) out.push(
    `${f}: knowledge file missing from the index`);
  return out;
}

/** 1, one service: its map entries, and each source in one segment. */
function coverage(ctx) {
  const [s] = ctx.services, out = [];
  out.push(...mapFaults(ctx.root).filter((f) => f.startsWith(`${s}/`)
    || f.startsWith(`${s}:`)));
  for (const [k, segs] of seatsOf(ctx.entries)) {
    if (segs.length > 1) out.push(`${k.replace("\0", " in ")}: sits in `
      + `${segs.length} segments (${segs.join(", ")})`);
  }
  return out;
}

/** The bytes the ledger rules take twice in a rules segment. */
function twice(ctx) {
  const size = (rel) => fs.existsSync(path.join(ctx.root, rel))
    ? fs.statSync(path.join(ctx.root, rel)).size : 0;
  const [whole, digest] = LEDGERS.map(size);
  const out = [];
  for (const s of ctx.services) {
    const has = LEDGERS.every((l) => ctx.entries.some((e) => e.source
      === l && e.segment === "rules" && e.services.includes(s)));
    if (has) out.push(`${s}: rules carries ${LEDGERS[0]} (${whole} `
      + `bytes) and ${LEDGERS[1]} (${digest} bytes): the same owner `
      + `rules twice, ${digest} bytes carried twice`);
  }
  return out;
}

/** Common knowledge (a source the map sends to every service) must
 * be carried by each service. */
function common(ctx) {
  const [s] = ctx.services, out = [];
  const have = new Set(ctx.entries.map((e) => e.source));
  const rules = ctx.map.sources ?? [];
  for (const src of ctx.allSources) {
    const rule = ruleFor(rules, src);
    if (rule?.services === "all" && !have.has(src)) out.push(
      `${src}: common knowledge, absent from ${s}`);
  }
  return out;
}

/** 2, one service: its copies equal their sources; common knowledge
 * is present; the owner rules are not carried twice. */
function duplication(ctx) {
  const [s] = ctx.services;
  const bad = ctx.copyFaults.filter((f) => f.startsWith(`pool/${s}/`)
    && !/stale, source changed/.test(f));
  return [...bad, ...common(ctx), ...twice(ctx)];
}

/** 6. Index shas and copy shas match their sources. */
function staleness(ctx) {
  const { root } = ctx, out = [];
  out.push(...ctx.copyFaults.filter((f) =>
    /stale, source changed/.test(f)));
  for (const f of flatten(loadPool(root).tree)) {
    const p = path.join(root, f.path);
    if (!fs.existsSync(p)) out.push(`${f.path}: indexed, file is gone`);
    else if (sha16(fs.readFileSync(p)) !== f.sha) out.push(
      `${f.path}: index sha differs from the file`);
  }
  const l = path.join(root, LEDGERS[0]), d = path.join(root, LEDGERS[1]);
  if (fs.existsSync(l) && fs.existsSync(d) && digestOf(fs.readFileSync(
    l, "utf8"), ruleInputs(root)) !== fs.readFileSync(d, "utf8")) out.push(
    `${LEDGERS[1]}: differs from what ${LEDGERS[0]} generates`);
  return out;
}

/** [n, name, per-service fn, global fn]. Checks 5 and 6 are about the
 * code and the index as a whole. */
const CHECKS = [
  [1, "coverage", coverage, coverageGlobal],
  [2, "duplication", duplication], [3, "scoping", scopeItems],
  [4, "contradictions", contradictions], [5, "model call paths",
    null, pathItems], [6, "staleness", null, staleness],
  [7, "owner rules", ruleItems], [9, "door scope", doorScopeItems],
  [10, "revision rounds", roundItems],
  [11, "card fidelity", null, (ctx) => fidelityFaults(ctx.root)],
  [12, "superseded rules", null,
    (ctx) => [...supersededFaults(ctx.root, ctx.all),
      ...listFaults(ctx.root)]]];

/** The ctx of one service: only what that service's pool carries. */
const narrow = (ctx, s) => ({ ...ctx, services: [s], entries: ctx.entries
  .filter((e) => e.services.includes(s)).map((e) => ({ ...e,
    services: [s] })) });

/** Runs the checks; `only` is a list of check numbers. Each result:
 * { n, name, perService: {service: items}, items (all), count }. */
export function runFull(opts = {}) {
  const root = opts.root ?? REPO, map = loadMap(root);
  if (!map) throw new Error("org/knowledge-map.json is missing");
  const { entries } = plan(root, map), all = Object.keys(map.services);
  const base = { root, map, entries, services: all, all,
    allSources: [...new Set(entries.map((e) => e.source))],
    copyFaults: copyFaults(root, entries), shared: {} };
  const results = CHECKS.filter(([n]) => !opts.only
    || opts.only.includes(n)).map(([n, name, per, glob]) => {
    const perService = {};
    for (const s of per ? all : []) perService[s] = per(narrow(base, s));
    const global = glob ? glob(base) : [];
    const items = [...global, ...Object.values(perService).flat()];
    if (global.notes) items.notes = global.notes;
    // until the doors are switched to the cards (4vn) check 9 only
    // informs: the doors still carry the whole digest
    const info = n === 9 && !isActive(loadScope(root));
    return { n, name, perService, global, items, count: items.length,
      pass: info || !items.length, ...(info ? { info } : {}) };
  });
  if (!opts.only || opts.only.includes(8)) {
    const sizes = doorSizes(base);
    const items = Object.assign([...sizes.over], { notes: sizes.items });
    results.push({ n: 8, name: "door size", pass: !items.length,
      perService: {}, global: [], items, count: items.length,
      sizes: sizes.line });
  }
  return results.sort((a, b) => a.n - b.n);
}

export const lineOf = (r, s) => {
  if (r.info) return `check ${r.n} ${r.name}${s ? ` ${s}` : ""}: INFO `
    + `${s ? r.perService[s].length : `${r.count} (doors not switched to `
    + "the rule cards: org/ledger-scope.json active)"}`;
  if (r.n === 8) { // sizes always; a failure names service, size, ceiling
    return `check 8 door size: ${r.items.length ? "FAIL" : "PASS"} `
      + `${r.items.length}${r.items.length ? ` - ${r.items.join("; ")}`
        : ""} [${r.sizes}]`;
  }
  const items = s ? r.perService[s] : r.items;
  return `check ${r.n} ${r.name}${s ? ` ${s}` : ""}: ${items.length
    ? "FAIL" : "PASS"} ${items.length}`;
};

/** Every line to print: per service, then the total. */
export function linesOf(results) {
  return results.flatMap((r) => [...Object.keys(r.perService).map((s) =>
    lineOf(r, s)), lineOf(r)]);
}

/** Writes each check's items to <root>/lab/private/pool-audit: the
 * whole list, and one file per service. */
export function writeItems(root, results) {
  const dir = path.join(root, OUT_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const w = (f, items) => fs.writeFileSync(path.join(dir, f),
    `${items.join("\n")}\n`);
  for (const r of results) {
    w(`check-${r.n}.txt`, r.items);
    if (r.items.notes) w(`check-${r.n}-all.txt`, r.items.notes);
    for (const [s, items] of Object.entries(r.perService)) {
      w(`check-${r.n}-${s}.txt`, items);
    }
  }
}
