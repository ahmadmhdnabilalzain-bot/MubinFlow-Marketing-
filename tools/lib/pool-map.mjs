// The map of the knowledge pool (LEDGER 4tu-4tx): services, each with
// the same six segments, and the generated copies under
// pool/<service>/<segment>/<source path>. One source file, many
// copies; the copy carries a header naming the source and its sha.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SERVICES, SEGMENTS, SOURCES } from "./pool-seed.mjs";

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
export const KNOWLEDGE_FILES = ["LEDGER.md", "org/mistakes-of-agents.json",
  "org/product-names.json"];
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

/** The rule of a source: the longest `match` that covers it. */
export function ruleFor(sources, rel) {
  let best = null;
  const rank = (r) => r.match.length * 2 + (r.pattern ? 1 : 0);
  for (const r of sources) {
    const under = r.match.endsWith("/") || !r.match.startsWith("skills/");
    const ok = rel === r.match || (under ? rel.startsWith(r.match)
      : rel.startsWith(`${r.match}/`) || rel.startsWith(`${r.match}.`));
    if (ok && (!r.pattern || new RegExp([].concat(r.pattern).join(""))
        .test(rel))
      && (!best || rank(r) > rank(best))) best = r;
  }
  return best;
}

/** Whether a source is carried whole by every call of its services:
 * the rules segment, and any file a rule names `inline: true` (the
 * order steps). A rule may also say `inline: false` (listed only). */
export const inlineOf = (rule, segment) =>
  rule?.inline ?? segment === "rules";

const BAN = /(^|[-_/])(bans?|slop|ai-tells|defaults|cliches)([-_.]|$)/;

/** The segment of a file: forced by its rule, else by where it sits. */
export function segmentOf(rel, rule) {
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
  if (/(order|steps?|workflow|hand-?off)/.test(path.basename(low))) {
    return "order-steps";
  }
  return "craft";
}

export const servicesOf = (rule) => rule.services === "all"
  ? SERVICES : rule.services;

export function loadMap(root) {
  const f = path.join(root, MAP_FILE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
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

/** Every source with its services, segment and copy paths. Orphans
 * (no rule) are listed apart. */
export function plan(root, map) {
  const sources = map.sources ?? SOURCES;
  const entries = [], orphans = [];
  for (const rel of walkKnowledge(root)) {
    const rule = ruleFor(sources, rel);
    if (!rule) { orphans.push(rel); continue; }
    const text = fs.readFileSync(path.join(root, rel));
    const segment = segmentOf(rel, rule);
    const services = servicesOf(rule);
    entries.push({ source: rel, sha: sha16(text), size: text.length,
      segment, services, inline: inlineOf(rule, segment),
      copies: services.map((s) => copyPath(s, segment, rel)) });
  }
  return { entries, orphans };
}
