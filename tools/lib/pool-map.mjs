// The map of the knowledge pool (LEDGER 4tu-4tx): services, each with
// the same six segments, and the generated copies under
// pool/<service>/<segment>/<source path>. One source file, many
// copies; the copy carries a header naming the source and its sha.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SERVICES, SEGMENTS, SOURCES } from "./pool-seed.mjs";
import { namedServices } from "./pool-names.mjs";
import { DIGEST_FILE } from "./ledger-digest.mjs";
import { serviceDigest } from "./ledger-scope.mjs";

export { SERVICES, SEGMENTS };
export const MAP_FILE = "org/knowledge-map.json";
export const POOL_DIR = "pool";
// Directories whose .md/.txt files are knowledge (4tv): packs, the
// standards, the studies, the research and the references agents read.
export const KNOWLEDGE_DIRS = ["skills", "docs/standards", "docs/research",
  "docs/benchmarks", "docs/references"];
// Single files that are knowledge too: the owner's rulings and the
// rule data the door reads. JSON cannot carry a header line, so its copy
// is byte-identical and a `.pool` file beside it names the source.
export const KNOWLEDGE_FILES = ["LEDGER.md", "docs/ledger/rules-in-force.md",
  "org/cd-rubric.json", "org/copy-gate.json", "org/gen-models.json",
  "org/mistakes-of-agents.json", "org/pre-make.json",
  "org/product-names.json", "org/service-scope.json"];
const TEXT = new Set([".md", ".txt"]);
export const isJson = (rel) => rel.endsWith(".json");
const SKIP = new Set(["node_modules", "dist", ".git"]);
const CHUNK = 50;
export const sha16 = (b) => crypto.createHash("sha256").update(b)
  .digest("hex").slice(0, 16);

export function walkKnowledge(root) {
  const out = [];
  const go = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP.has(e.name) || e.name.startsWith(".")) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) go(p);
      else if (TEXT.has(path.extname(e.name))) {
        out.push(path.relative(root, p).split(path.sep).join("/"));
      }
    }
  };
  for (const d of KNOWLEDGE_DIRS) go(path.join(root, d));
  for (const f of KNOWLEDGE_FILES) {
    if (fs.existsSync(path.join(root, f))) out.push(f);
  }
  return out.sort();
}

/** Does a rule's `match` cover a source? A pack's own path covers only
 * whole names below it. This runs for every rule against every source,
 * so the prefix is tried first and nothing is built. */
function covers(match, rel) {
  if (!rel.startsWith(match)) return false;
  if (rel.length === match.length) return true;
  const next = rel[match.length];
  return next === "/" || next === "." || match.endsWith("/")
    || !match.startsWith("skills/");
}

/** The rule of a source: the longest `match` that covers it. */
export function ruleFor(sources, rel) {
  let best = null;
  const rank = (r) => r.match.length * 2 + (r.pattern ? 1 : 0);
  for (const r of sources) {
    if (covers(r.match, rel)
      && (!r.pattern || new RegExp([].concat(r.pattern).join("")).test(rel))
      && (!best || rank(r) > rank(best))) best = r;
  }
  return best;
}

/** Whether a source is carried whole by every call of its services:
 * the rules segment, and any file a rule names `inline: true` (the
 * order steps). A rule may also say `inline: false` (listed only). */
export function inlineOf(rule, segment, root, service) {
  const own = rule?.in?.[service]?.inline ?? rule?.inline;
  if (own === "if-under" || own === "if-over") {
    const f = path.join(root, rule.of ?? rule.match);
    const big = fs.existsSync(f) && fs.statSync(f).size > (rule.max
      ?? Infinity);
    return own === "if-over" ? big : !big;
  }
  return own ?? segment === "rules";
}

const BAN = /(^|[-_/])(bans?|slop|ai-tells|defaults|cliches)([-_.]|$)/;

/** The segment of a file: forced by its rule, else by where it sits. */
export function segmentOf(rel, rule, service) {
  if (service && rule?.in?.[service]?.segment) {
    return rule.in[service].segment;
  }
  if (/^skills\/taste\//.test(rel)) {
    return BAN.test(rel.slice(13)) || /slop-|ai-tells|defaults|cliches/
      .test(rel) ? "rules" : "taste";
  }
  if (rule?.segment) return rule.segment;
  const low = rel.toLowerCase();
  if (/(^|\/)(checklists?|rubrics?)(\/|[-.])/.test(low)) return "review-bar";
  if (/(^|\/)(examples|library|studies|references)\/|\/sources\.md$/
    .test(low)) return "studies";
  if (BAN.test(low)) return "rules";
  if (/(^|[-_.])(orders?|steps?|workflow|hand-?offs?)([-_.]|$)/
    .test(path.basename(low))) {
    return "order-steps";
  }
  return "craft";
}

export const servicesOf = (rule) => rule.services === "all"
  ? SERVICES : rule.services;

/** A rule's `match` may be written as pieces (a long path); it is one
 * string in memory. */
const joinMatch = (r) => Array.isArray(r.match)
  ? { ...r, match: r.match.join("") } : r;

/** The craft files the map's `byName` seats by the work their path
 * names (LEDGER 4tw, 4tx), as one explicit rule each. Of the services
 * of its pack that seat a file in craft: the ones its name speaks for
 * keep it, the others do not carry it. When the name speaks for none
 * of them, or the owner's own rule names the file (4on, file level),
 * the services keep it but as reference (`byName.crossing`, by folder:
 * studies unless the map says otherwise), not as their own craft. A
 * file whose name speaks for no service stays as its pack seats it. */
export function byNameRules(root, map) {
  const { folders = [], except = [], crossing = {} } = map.byName ?? {};
  const out = [];
  for (const rel of walkKnowledge(root)) {
    if (!folders.some((f) => rel.startsWith(`${f}/`))
      || except.includes(rel)) continue;
    const rule = ruleFor(map.sources, rel), named = namedServices(rel);
    if (!rule || !named.length) continue;
    const crafts = servicesOf(rule).filter((s) => segmentOf(rel, rule, s)
      === "craft");
    const outside = crafts.filter((s) => !named.includes(s));
    if (!outside.length) continue;
    const own = rule.match === rel;
    const drop = !own && outside.length < crafts.length ? outside : [];
    const folder = Object.keys(crossing).find((f) => rel.startsWith(
      `${f}/`));
    const seat = { segment: crossing[folder] ?? "studies", inline: false };
    const mine = crafts.filter((s) => !drop.includes(s)
      && !named.includes(s));
    const { pattern, ...rest } = rule;
    out.push({ ...rest, match: rel, byName: true, services:
      servicesOf(rule).filter((s) => !drop.includes(s)),
    ...(mine.length ? { in: { ...rule.in, ...Object.fromEntries(mine.map(
      (s) => [s, seat])) } } : {}) });
  }
  return out;
}

/** The map as written (`raw`), or as the pool reads it: with the rules
 * `byName` makes of its craft files. */
export function loadMap(root, raw = false) {
  const f = path.join(root, MAP_FILE);
  if (!fs.existsSync(f)) return null;
  const m = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!m.sources) return m;
  const out = { ...m, sources: m.sources.map(joinMatch) };
  if (raw) return out;
  // expanding walks every knowledge file (about half a second): once
  // per build of the pool, a copy each time so no caller shares state
  const key = `${root}\0${poolStamp(root)}`;
  if (!expanded.has(key)) expanded.set(key, expandMap(root, out));
  return structuredClone(expanded.get(key));
}

const expanded = new Map();
const INDEX_FILE = "org/knowledge-pool.json";

/** The build hash of the pool: the map and the index as they are on
 * disk. A rebuilt pool or an edited map gives another stamp, so every
 * per-process cache keyed on it refreshes (LEDGER 4ut). */
export function poolStamp(root) {
  const text = (rel) => {
    const f = path.join(root, rel);
    return fs.existsSync(f) ? fs.readFileSync(f) : "";
  };
  return `${sha16(text(MAP_FILE))}${sha16(text(INDEX_FILE))}`;
}

/** Forgets what the pool caches hold (a test that rewrites files). */
export const clearPoolCache = () => expanded.clear();

/** The map as the pool reads it: its sources and the byName rules. */
export function expandMap(root, map) {
  if (!map.byName || !map.sources) return map;
  const made = new Map(byNameRules(root, map).map((r) => [r.match, r]));
  const sources = map.sources.map((r) => made.get(r.match) ?? r);
  const have = new Set(map.sources.map((r) => r.match));
  return { ...map, sources: [...sources, ...[...made.values()].filter(
    (r) => !have.has(r.match))] };
}

/** The map as written: a match too long for a line goes in pieces. */
export function splitMatches(map) {
  if (!map.sources) return map;
  const piece = (m) => m.length <= 50 ? m : m.match(/.{1,50}/g);
  return { ...map, sources: map.sources.map((r) => ({ ...r,
    match: piece(r.match) })) };
}

export function copyPath(service, segment, rel) {
  return `${POOL_DIR}/${service}/${segment}/${rel}`;
}

/** The `.pool` file beside a JSON copy. */
export const sidecar = (rel, hash) => `pool-copy sha256:${hash}\n`
  + `source: ${rel}\n`;

export function header(rel, hash) {
  const lines = [`<!-- pool-copy sha256:${hash} -->`];
  for (let i = 0, n = 0; i < rel.length; i += CHUNK, n++) {
    lines.push(`<!-- source[${n}]: ${rel.slice(i, i + CHUNK)} -->`);
  }
  return `${lines.join("\n")}\n\n`;
}

/** Splits a copy into { source, sha, body }, or null if no header. */
export function parseCopy(text) {
  const m = /^<!-- pool-copy sha256:([0-9a-f]{16}) -->\n/.exec(text);
  if (!m) return null;
  let rest = text.slice(m[0].length), src = "";
  for (let r; (r = /^<!-- source\[\d+\]: (.*) -->\n/.exec(rest));) {
    src += r[1];
    rest = rest.slice(r[0].length);
  }
  return rest.startsWith("\n") ? { sha: m[1], source: src,
    body: rest.slice(1) } : null;
}

/** The file's text without the items that bind only services outside
 * `scope` (map.scoped): an item is its bullet or numbered line and the
 * lines under it, up to the next item, blank line or heading. */
export function stripScoped(text, rel, scope, map) {
  const cuts = (map?.scoped ?? []).filter((c) => c.file === rel
    && !c.services.some((s) => scope.includes(s)));
  if (cuts.length === 0) return text;
  const out = [];
  let skipping = false;
  for (const line of text.split("\n")) {
    if (cuts.some((c) => line.startsWith(c.item))) {
      skipping = true;
      continue;
    }
    if (skipping && (/^(- |\d+\. |#|\s*$)/.test(line))) skipping = false;
    if (!skipping) out.push(line);
  }
  return out.join("\n");
}

/** The places of a source: one group per distinct (segment, inline)
 * among its services, so a rule may seat a file differently for one
 * service (`in: { service: { segment, inline } }`). A rule with no
 * service gives one place with none: the file is in the index and
 * reached by `read`, carried by no service. */
export function groupsOf(rule, rel, root) {
  const by = new Map(), all = servicesOf(rule);
  if (!all.length) return [{ segment: segmentOf(rel, rule), inline: false,
    services: [] }];
  for (const s of all) {
    const segment = segmentOf(rel, rule, s);
    const inline = inlineOf(rule, segment, root, s);
    const k = `${segment}|${inline}`;
    if (!by.has(k)) by.set(k, { segment, inline, services: [] });
    by.get(k).services.push(s);
  }
  return [...by.values()];
}

/** What a service carries of a source, in bytes: the source less its
 * cut items, and a digest as the service's own rule cards (4vn). */
function sizeOf(root, rel, text, cuts, services) {
  const own = rel === DIGEST_FILE && services.length === 1
    ? serviceDigest(root, services[0]) : null;
  if (own) return Buffer.byteLength(own);
  return cuts.length && !isJson(rel) ? Buffer.byteLength(stripScoped(
    text.toString("utf8"), rel, services, { scoped: cuts })) : text.length;
}

/** Every source with its services, segment and copy paths. Orphans
 * (no rule) are listed apart. A source seated differently for some
 * services is one entry per place. */
export function plan(root, map) {
  const sources = map.sources ?? SOURCES;
  const entries = [], orphans = [];
  for (const rel of walkKnowledge(root)) {
    const rule = ruleFor(sources, rel);
    if (!rule) { orphans.push(rel); continue; }
    const text = fs.readFileSync(path.join(root, rel));
    const cuts = (map.scoped ?? []).filter((c) => c.file === rel);
    for (const g of groupsOf(rule, rel, root)) {
      // a source with cut items has one entry a service: its size is
      // what that service carries, not the source's
      const own = (cuts.length && !isJson(rel))
        || (rel === DIGEST_FILE && serviceDigest(root, g.services[0]));
      for (const services of own
        ? g.services.map((s) => [s]) : [g.services]) {
        entries.push({ source: rel, sha: sha16(text), size: sizeOf(root,
          rel, text, cuts, services),
        segment: g.segment, services, inline: g.inline, cuts,
        copies: services.map((s) => copyPath(s, g.segment, rel)) });
      }
    }
  }
  return { entries, orphans };
}

/** Knowledge-looking files the map neither carries nor leaves out with
 * a reason: org/*.json and everything under docs/standards. */
export function coverageFaults(root, map) {
  const carried = new Set(walkKnowledge(root));
  const out = map.leftOut ?? [];
  const faults = [];
  const hit = (rel) => out.find((o) => o.match === rel
    || (o.match.endsWith("/") && rel.startsWith(o.match)));
  const files = [];
  const go = (dir) => {
    const d = path.join(root, dir);
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (dir.startsWith("docs/")) go(rel); }
      else if (dir.startsWith("docs/") || e.name.endsWith(".json")) {
        files.push(rel);
      }
    }
  };
  go("org");
  go("docs/standards");
  for (const rel of files) {
    if (carried.has(rel)) {
      if (hit(rel)) faults.push(`${rel}: both in the pool and left out`);
    } else if (!hit(rel)) {
      faults.push(`${rel}: neither in the pool nor left out with a reason`);
    }
  }
  for (const o of out) {
    if (!o.why || String(o.why).trim().length < 8) {
      faults.push(`leftOut ${o.match}: no reason`);
    }
  }
  return faults;
}

/** Left-out entries that name no file of the root (stale rows). */
export const staleLeftOut = (root, map) => (map.leftOut ?? []).filter((o) =>
  !fs.existsSync(path.join(root, o.match))).map((o) => o.match);
