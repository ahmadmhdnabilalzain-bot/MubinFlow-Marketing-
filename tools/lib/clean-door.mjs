// The clean pool's door (LEDGER 5cn): the one list of website steps
// whose knowledge is clean-pool/websites and nothing beside it, what
// such a call carries, and the refusal of every old-pool page. A step
// not listed here keeps the old pool until its turn comes.
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { baseOf } from "./action-steps.mjs";

export const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
export const POOL = "clean-pool/websites";
export const DOCS = ["rules", "blacklist", "cheap-look", "standard",
  "finder"];
/** The working pages of each family, served first, in this order. */
export const HOW = {
  concept: ["how-to-think", "how-to-move"],
  design: ["how-to-think", "how-to-move"],
  motion: ["how-to-move"],
  build: ["how-to-build", "how-to-move"],
};
/** The maker's manual for the site's pictures: how to drive the tool,
 * not how a site should look. */
export const NANO = "docs/benchmarks/makers/picture-nano-banana-3.md";

/** Why a clean step was not made. */
export class CleanRefusal extends Error {
  constructor(message) { super(`clean pool: ${message}`); }
}

// by family: the maker and its reviewer open the same cases
const FAMILIES = [
  ["concept", new RegExp("^(creative-direction|website-concept.*|council|"
    + "cards?-preview|bar-fresh|bar-judge|concept-(cards|new|judge|preview|"
    + "select|card-pick|create|edit|distinct|bench|independent|fresh|"
    + "adjust|adjustment))$")],
  ["design", new RegExp("^website-((design|design-moments|visuals)|"
    + "build-(system|design-pass))$")],
  ["motion", new RegExp("^(website-motion|website-film-script|film-prepare|"
    + "scene|website-interaction(?!-module)(-.*)?)$")],
  ["build", new RegExp("^(website-build(-.*)?|build-match|bar-compare|"
    + "screen-choice|website-interaction-module-.*)$")],
];
const CHOICE = /-case-choice$/;

export const isChoice = (step) => CHOICE.test(step ?? "");

/** The family of a clean step, or null when the step is not clean. */
export function familyOf(step, services) {
  if (![].concat(services ?? []).includes("website") || !step) return null;
  const name = baseOf(step.replace(CHOICE, ""));
  return FAMILIES.find(([, re]) => re.test(name))?.[0] ?? null;
}

let seams = {};
/** A test's planted pool (`root`), sheet loader (`load`) and answer to
 * the case choice (`ask`); `{}` restores the real ones. */
export const useCleanSeams = (s) => { seams = s ?? {}; };
export const cleanSeams = () => seams;
export const rootOfPool = () => seams.root ?? REPO;

const whole = (root, f) => {
  const p = path.join(root, f);
  const t = fs.existsSync(p) ? fs.readFileSync(p, "utf8").trim() : "";
  if (!t) throw new CleanRefusal(`${f} is missing or empty`);
  return t;
};

/** The sites that have a case. */
export function caseSites(root = rootOfPool()) {
  const dir = path.join(root, POOL, "cases");
  return fs.existsSync(dir) ? fs.readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "finder.md")
    .map((f) => f.slice(0, -3)).sort()
    : [];
}

/** Every case, site -> whole text: what a card may quote. */
export const caseStudies = (root = rootOfPool()) => new Map(caseSites(root)
  .map((s) => [s, caseText(s, root)]));

export const caseText = (site, root = rootOfPool()) =>
  whole(root, `${POOL}/cases/${site}.md`);

const HEAD = [
  "## Your knowledge for this step: the clean website pool",
  "",
  "These pages and the cases opened for this work are all you know of",
  "how a website looks, moves and is built. No other page applies.",
];

const TABLE = /^## Who opens what[\s\S]*/m;

/** The pages of one entry of the table: a folder whole, or one page. */
function entryPages(root, entry) {
  if (!entry.endsWith("/")) return [`${POOL}/${entry}`];
  const dir = path.join(root, POOL, entry);
  const pages = fs.existsSync(dir) ? fs.readdirSync(dir)
    .filter((f) => f.endsWith(".md")).sort() : [];
  if (!pages.length) throw new CleanRefusal(`${entry} has no page`);
  return pages.map((f) => `${POOL}/${entry}${f}`);
}

/** MAP.md's "Who opens what" table for a family, or null on a pool that
 * has no table. */
function tablePages(family, root) {
  const map = path.join(root, POOL, "MAP.md");
  const table = fs.existsSync(map)
    && TABLE.exec(fs.readFileSync(map, "utf8"))?.[0];
  if (!table) return null;
  const row = table.split("\n").map((l) => l.split("|").map((c) => c.trim()))
    .find((c) => c[1] === family);
  if (!row) throw new CleanRefusal(`MAP.md has no row for ${family}`);
  const pages = row[2].split(",").map((e) => e.trim()).filter(Boolean)
    .flatMap((e) => entryPages(root, e));
  return [...new Set([...pages, `${POOL}/cases/finder.md`])];
}

/** What a clean call of `family` carries, whole: the pages its row of the
 * table names (else its working pages and the pool's pages), and the
 * maker manual. */
export function cleanPrefix(family, root = rootOfPool(), repo = REPO) {
  const pages = tablePages(family, root)
    ?? [...HOW[family], ...DOCS].map((d) => `${POOL}/${d}.md`);
  const blocks = [...pages.map((f) => [f, whole(root, f)]),
    [NANO, whole(repo, NANO)]];
  return { files: blocks.map(([f]) => f), text: [...HEAD, "",
    ...blocks.flatMap(([f, t]) => [`### ${f}`, t, ""])].join("\n") };
}

const shut = new AsyncLocalStorage();
/** Runs a clean call: inside it, an old-pool page cannot be read. */
export const inCleanStep = (fn) => shut.run(true, fn);

/** Every road that reads the old pool asks this first. */
export function refuseOld(what) {
  if (shut.getStore()) {
    throw new CleanRefusal(`${what} is a page of the old pool: this step `
      + `reads ${POOL}/ only`);
  }
}

const OLD_DIRS = ["skills", "docs/standards", "docs/benchmarks"];
const LINE = 60; // a shorter line is too common to name its page
const lines = (t) => t.split("\n").map((l) => l.trim())
  .filter((l) => l.length >= LINE);

function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out);
    else if (p.endsWith(".md")) out.push(p);
  }
  return out;
}

const OLD = new Map();
function oldLines(repo) {
  if (!OLD.has(repo)) {
    const kept = new Set([NANO, ...caseSites().map((s) =>
      `${POOL}/cases/${s}.md`)]);
    const set = new Map();
    for (const f of OLD_DIRS.flatMap((d) => walkMd(path.join(repo, d)))) {
      const rel = path.relative(repo, f);
      if (kept.has(rel) || rel.startsWith("docs/benchmarks/makers/")) continue;
      for (const l of lines(fs.readFileSync(f, "utf8"))) set.set(l, rel);
    }
    OLD.set(repo, set);
  }
  return OLD.get(repo);
}

/** A caller's text with the lines of old pages taken out, and which
 * pages they were: what a step pasted in is cut here, never sent. */
export function cutOld(text, repo = REPO) {
  const old = oldLines(repo);
  const from = new Set();
  const kept = String(text).split("\n").filter((l) => {
    const page = old.get(l.trim());
    if (page) from.add(page);
    return !page;
  });
  return { text: kept.join("\n"), cut: [...from].sort() };
}
