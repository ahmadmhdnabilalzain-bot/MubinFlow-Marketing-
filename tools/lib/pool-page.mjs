// One page a service of the pool report (LEDGER 4vo): what was
// upgraded (from git), what the section includes, the common knowledge
// copied into it, how an agent uses it (door, rule cards, retrieval),
// what cannot be used and why, and the size of the context. Every
// number comes from the pool, the door and the live cache record;
// only the git block is of its day, and a test leaves it out.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { REPO, SERVICES, SEGMENTS, open } from "./knowledge-pool.mjs";
import { assemble } from "./model-door.mjs";
import { cardsFor, isActive, loadScope } from "./ledger-scope.mjs";
import { reportFor, wrap } from "./pool-report.mjs";

export const PAGE_DIR = "docs/pool-report";
export const LIVE_FILE = "org/pool-cache-live.json";
export const GIT_HEAD = "## What was upgraded (from git)";
const ROLE = "account-manager";
// what twelve retrieved passages measure in a message, in characters
const PASSAGES = 25000;
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const row = (...c) => `| ${c.join(" | ")} |`;
const pct = (x) => `${(x * 100).toFixed(1)} per cent`;

export const pagePath = (service) => `${PAGE_DIR}/${service}.md`;

/** The door of a service as sizes: the stable prefix every call of
 * the service carries, its rule files and its rule cards. */
export function doorOf(service, root = REPO) {
  const k = assemble(ROLE, root, { service });
  const cards = cardsFor(root, service) ?? [];
  const files = [...k.prefix.matchAll(/^### (\S+\.(?:md|json))$/gm)]
    .map((m) => m[1]);
  return { chars: k.prefix.length, tokens: Math.round(k.prefix.length / 4),
    tail: k.tail.length, files, cards: cards.length,
    cardIds: new Set(cards.map((c) => c.id)).size,
    cardChars: cards.reduce((n, c) => n + c.text.length, 0),
    active: isActive(loadScope(root)) };
}

/** Sources of a service by how many services carry them. */
function shared(service, root) {
  const all = SEGMENTS.flatMap((s) => open(service, s, { root }).files);
  const every = all.filter((f) => f.services.length === SERVICES.length);
  const some = all.filter((f) => f.services.length > 1
    && f.services.length < SERVICES.length);
  const sum = (a) => a.reduce((n, f) => n + f.size, 0);
  return { all: all.length, every: every.length, everyBytes: sum(every),
    some: some.length, someBytes: sum(some),
    own: all.length - every.length - some.length,
    ownBytes: sum(all) - sum(every) - sum(some),
    top: every.sort((a, b) => b.size - a.size).slice(0, 5) };
}

const liveFile = (root) => {
  const f = path.join(root, LIVE_FILE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
};

/** The measured cache figures of a service, by call path, or {}. */
export const liveOf = (service, root = REPO) => liveFile(root)
  .services?.[service] ?? {};

/** The measured warm calls of a service that fell under the bar. */
export const belowOf = (service, root = REPO) => (liveFile(root).below
  ?? []).filter((m) => m.service === service);

/** The git block: what changed in the pool's own files in the last
 * day (the map, the scope, the cards, the pool tools). */
export function gitBlock(root = REPO, since = "24 hours ago") {
  const files = ["org/knowledge-map.json", "org/ledger-scope.json",
    "org/door-size.json", "org/pool-ingests.json", "tools/lib/pool-map.mjs",
    "tools/lib/ledger-scope.mjs", "tools/lib/model-door.mjs",
    "tools/lib/pool-page.mjs"];
  let log = "";
  try {
    log = execFileSync("git", ["log", "--no-merges", `--since=${since}`,
      "--format=%s",
      "--", ...files], { cwd: root, encoding: "utf8" });
  } catch { /* no git: the block says so */ }
  const subjects = [...new Set(log.split("\n").filter(Boolean))];
  if (!subjects.length) return ["No commit touched the pool's map, scope "
    + "or door in the last day."];
  return [`${subjects.length} commits touched the pool's map, scope, `
    + "cards or door in the last day:",
  ...subjects.slice(0, 12).flatMap((s) => wrap(s, "- "))];
}

function sizeLines(service, d, r, root) {
  const live = liveOf(service, root);
  const share = d.chars / (d.chars + d.tail + 2000 + PASSAGES);
  const out = [row("part", "characters", "tokens (about)"),
    row("---", "---", "---"),
    row("stable door prefix (cached)", d.chars, d.tokens),
    row("pack list after it", d.tail, Math.round(d.tail / 4)), "",
    ...wrap(`By size, ${pct(share)} of a call is the stable prefix, `
      + "which a warm call reads from the cache; the rest is a 2,000 "
      + `character message and about ${PASSAGES} characters of passages `
      + "found for the task."), ""];
  const paths = Object.entries(live);
  if (!paths.length) return [...out, ...wrap("No live cache measurement is "
    + "filed for this service; the figures of the measured services are in "
    + "their pages.")];
  return [...out, "Measured live (warm call, tokens):", "",
    row("call path", "input", "from cache", "share"),
    row("---", "---", "---", "---"),
    ...paths.map(([p, m]) => row(p, m.tokensIn, m.cacheRead,
      pct(m.cacheRead / m.tokensIn))), "",
    ...wrap(`Measured on ${[...new Set(paths.map(([, m]) => m.day))]
      .join(", ")}. The part not read from the cache is the task's own `
      + "passages, the role's words and the message."),
    ...belowOf(service, root).flatMap((m) => ["", ...wrap("Below the 90 "
      + `per cent target: a ${m.path} call read ${m.cacheRead} of `
      + `${m.tokensIn} tokens (${pct(m.cacheRead / m.tokensIn)}). `
      + m.why)])];
}

/** The page of one service; `git` is the lines of its git block. */
export function renderPage(service, git, root = REPO) {
  const r = reportFor(service, root);
  const d = doorOf(service, root);
  const s = shared(service, root);
  return [`# Pool report: ${service} (LEDGER 4vo)`, "",
    ...wrap("Generated by `node tools/pool.mjs report "
      + `${service}\`; never edited by hand. A token is counted as four `
      + "characters unless a line says it was measured."), "",
    GIT_HEAD, "", ...git, "",
    ...wrap(`Ingest journal: ${r.upgraded.count} ingests on ${r.upgraded
      .dates.join(", ") || "no day"}.`), "",
    "## What it includes", "",
    `${r.files} sources, ${kb(r.bytes)}.`, "",
    row("segment", "sources", "size"), row("---", "---", "---"),
    ...r.includes.map((x) => row(x.id, x.files, kb(x.bytes))), "",
    ...r.includes.flatMap((x) => wrap(x.holds, `- ${x.id}: `)), "",
    "## Common knowledge copied into it", "",
    ...wrap(`${s.every} sources (${kb(s.everyBytes)}) are common to every `
      + `service and copied into this one; ${s.some} (${kb(s.someBytes)}) `
      + `are shared with some services; ${s.own} (${kb(s.ownBytes)}) are `
      + "this service's own."),
    ...s.top.flatMap((f) => wrap(`${f.path} (${kb(f.size)})`, "- ")), "",
    "## How an agent uses it", "",
    ...wrap(`The door: every call of the service carries ${d.files.length} `
      + "rule and order-step files whole, then the map of the six "
      + "segments, as one stable prefix before the cache boundary. Maker, "
      + "reviewer, judge and chat seats carry the same prefix."),
    ...wrap(`Rule cards: ${d.cards} cards of ${d.cardIds} owner rules `
      + `(${d.cardChars} characters) bind this service; the doors `
      + `${d.active ? "carry the cards" : "still carry the whole digest"}.`),
    ...wrap("Retrieval: the passages that match the task ride in the "
      + "message, after the cached prefix; a seat with a shell may open a "
      + "segment or read a source."), "",
    row("step", "size", "tokens (about)"), row("---", "---", "---"),
    ...r.calls.map((c) => row(c.kind, kb(c.bytes), c.tokens)), "",
    ...r.calls.flatMap((c) => wrap(c.segments.join(", "),
      `- ${c.kind} opens: `)), "",
    "## What cannot be used", "",
    ...wrap(`Empty segments: ${r.unusable.empty.join(", ") || "none"}.`),
    "Left out of the pool on purpose:",
    ...r.unusable.leftOut.flatMap((x) => wrap(`${x.why} (${x.files})`,
      "- ")), "",
    "## Context size", "", ...sizeLines(service, d, r, root), ""].join("\n");
}

/** The git block of a stored page, or null when it has none. */
export function storedGit(page) {
  const at = page.indexOf(`${GIT_HEAD}\n`);
  const end = page.indexOf("\nIngest journal:", at);
  if (at < 0 || end < 0) return null;
  return page.slice(at + GIT_HEAD.length + 2, end).replace(/\n+$/, "")
    .split("\n");
}

/** Writes the pages of `services`; `fresh` reads git anew, otherwise a
 * stored page keeps its git block. Returns the paths written. */
export function writePages(services = SERVICES, root = REPO, fresh = true) {
  fs.mkdirSync(path.join(root, PAGE_DIR), { recursive: true });
  return services.map((s) => {
    const f = path.join(root, pagePath(s));
    const kept = !fresh && fs.existsSync(f)
      ? storedGit(fs.readFileSync(f, "utf8")) : null;
    fs.writeFileSync(f, renderPage(s, kept ?? gitBlock(root), root));
    return pagePath(s);
  });
}

/** Pages that are not what the pool renders now (git block aside). */
export function stalePages(root = REPO) {
  return SERVICES.filter((s) => {
    const f = path.join(root, pagePath(s));
    if (!fs.existsSync(f)) return true;
    const page = fs.readFileSync(f, "utf8");
    const git = storedGit(page);
    return !git || page !== renderPage(s, git, root);
  });
}

export const CALL_PATHS = ["maker", "reviewer", "judge", "chat"];
export const MIN_WARM_SHARE = 0.9;

/** Faults of the live cache record (LEDGER 4ut): a warm call that read
 * under 90 per cent of its input from the cache, or a call path that
 * no service has measured. `live` is the parsed LIVE_FILE. */
export function liveFaults(live) {
  const out = [];
  const seen = new Set();
  for (const [s, paths] of Object.entries(live?.services ?? {})) {
    for (const [p, m] of Object.entries(paths)) {
      seen.add(p);
      const share = m.cacheRead / m.tokensIn;
      if (!(share >= MIN_WARM_SHARE)) out.push(`${s} ${p}: a warm call `
        + `read ${(share * 100).toFixed(1)} per cent from the cache`);
    }
  }
  for (const p of CALL_PATHS) {
    if (!seen.has(p)) out.push(`no live measurement of the ${p} path`);
  }
  // a measured warm call under the bar is filed in `below`, never left
  // out: it needs its cause, and must really be under the bar
  for (const m of live?.below ?? []) {
    const at = `below ${m.service} ${m.path}`;
    if (!m.why) out.push(`${at}: no cause is given`);
    if (m.cacheRead / m.tokensIn >= MIN_WARM_SHARE) out.push(`${at}: `
      + "it is at the bar, so it belongs with the services");
  }
  return out;
}
