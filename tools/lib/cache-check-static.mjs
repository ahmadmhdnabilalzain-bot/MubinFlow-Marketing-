// The static half of the prompt-cache guard (LEDGER 4vb): fails when
// a model call path builds its request without the door's cache
// boundary, when the cache's life is not 1 hour, or when anything that
// varies (a date, an id, the task, the role's words) sits before the
// boundary.
import fs from "node:fs";
import path from "node:path";
import { walk, code, NOT_CALLS, SDK_WRAPPED, SERVICE_FROM_CALLER }
  from "./door-scan.mjs";
import { assemble, inject, REPO } from "./model-door.mjs";
import { SERVICES } from "./rules-kinds.mjs";
import { CACHE_BOUNDARY, CACHE_ENV, CACHE_TTL, cacheMark, firstDifference,
  systemWith, volatileIn } from "./prompt-cache.mjs";

/** What a file must name to put the door's boundary in its request. */
// a model call site, and the folders that hold them
const SITE = new RegExp("(?<![.\\w])(gatedCommand|doorSession|"
  + "marketingMeteredSeat|spawnClaude|sdkSession)\\(", "g");
const DIRS = ["tools", "packages", "engines", "apps"];
const CARRIER = new RegExp("withKnowledge\\(|knowledgeSystem\\(|"
  + "systemWith\\(|sdkSystem\\(|CACHE_BOUNDARY");
const EXEMPT = { ...NOT_CALLS, ...SDK_WRAPPED, ...SERVICE_FROM_CALLER };

/** Every file with a model call site, as { name, text } (check 5's
 * finder: the same directories, the same call pattern). */
export function callPathFiles(root = REPO) {
  const found = [];
  for (const f of DIRS.flatMap((d) => walk(path.join(root, d)))) {
    const text = fs.readFileSync(f, "utf8");
    const hit = new RegExp(SITE.source, "g").test(code(text));
    if (hit) found.push({ name: path.relative(root, f), text });
  }
  return found;
}

/** Whether a file's own code names what puts the door's boundary
 * into the request. A file that only imports one that does is not
 * enough: the call must be built here, or by a named wrapper. */
const carries = (text) => CARRIER.test(code(text));

const WRAPPERS = ["doorSession", "marketingMeteredSeat"];
const DIRECT = ["gatedCommand", "spawnClaude", "runClaude"];
const used = (t, n) => new RegExp(`(?<![.\\w])${n}\\(`).test(code(t));
const bare = (t) => /(?<![.\w])sdkSession\(/.test(code(t).replace(
  /doorSession\(\s*sdkSession\(/g, ""));

/** The file that defines each wrapper of the door (a seat that puts
 * the door's text into its calls for its callers), by name. */
export function definers(root = REPO) {
  const out = {};
  for (const f of DIRS.flatMap((d) => walk(path.join(root, d)))) {
    const text = fs.readFileSync(f, "utf8");
    for (const n of WRAPPERS) {
      if (new RegExp(`export (async )?(function|const) ${n}\\b`)
        .test(code(text))) out[n] = { name: path.relative(root, f), text };
    }
  }
  return out;
}

/** Call paths that build a request without the door's boundary: a
 * file that calls the command line itself must carry it; one that
 * goes through a wrapper needs the wrapper's file to carry it. */
export function boundaryProblems(files, root = REPO,
  defs = definers(root)) {
  const gap = (f) => [
    ...(DIRECT.some((n) => used(f.text, n)) || bare(f.text)
      ? [carries(f.text) ? null : "its own request"] : []),
    ...WRAPPERS.filter((n) => used(f.text, n)).map((n) => defs[n]
      && carries(defs[n].text) ? null
      : `the wrapper ${n} (${defs[n]?.name ?? "not found"})`)]
    .filter(Boolean);
  return files.filter((f) => !EXEMPT[f.name]).flatMap((f) =>
    gap(f).map((what) => `${f.name}: a model call path; ${what} never `
      + "carries the door's cache boundary (withKnowledge / "
      + "knowledgeSystem / systemWith)"));
}

/** A call path that reads the door's guides or passages itself places
 * them itself: they go where `withKnowledge` and `withPassages` put
 * them, or they are written again on every call (call-cost). */
const HAND = /(?<![\w.])(?:k|\(k as [^)]*\))\.(guides|passageBlock)\b/;
export const handPlacedProblems = (files) => files
  .filter((f) => !EXEMPT[f.name] && !BUILDERS.includes(f.name)
    && HAND.test(code(f.text)))
  .map((f) => `${f.name}: places the door's guides or passages itself, `
    + "not through the shared builder");
const BUILDERS = ["tools/lib/model-door.mjs", "tools/lib/usage.mjs",
  "packages/runner/src/door-session.ts"];

/** The cache's life must be 1 hour, on the mark and in the command
 * line's environment. */
export function ttlProblems({ ttl = CACHE_TTL, mark = cacheMark(),
  env = CACHE_ENV } = {}) {
  const out = [];
  if (ttl !== "1h") out.push(`the cache TTL is "${ttl}", not "1h"`);
  if (mark?.ttl !== "1h") out.push(`the cache mark's ttl is "${mark?.ttl}"`
    + ', not "1h"');
  if (env?.ENABLE_PROMPT_CACHING_1H !== "1") out.push("the Claude "
    + "process is not told to write the 1 hour cache");
  return out;
}

/** The boundary must come right after the prefix; the role's words,
 * the pack list and the task come after it. */
export function layoutProblems(build = systemWith) {
  const k = { prefix: "PREFIX", tail: "TAIL", order: "ORDER" };
  const text = build(k, "ROLE-WORDS");
  const at = text.indexOf(CACHE_BOUNDARY);
  if (at < 0) return ["the system text has no cache boundary"];
  const before = text.slice(0, at).trim();
  const out = before === "PREFIX" ? [] : [`before the boundary: "${before
    }", not the stable prefix alone`];
  const after = text.slice(at);
  for (const w of ["ROLE-WORDS", "TAIL", "ORDER"]) {
    if (!after.includes(w)) out.push(`${w} is not after the boundary`);
  }
  return out;
}

/** Two prefixes of one service must be the same bytes and carry no
 * date, id or clock time. */
export function prefixProblems(a, b = a) {
  const at = firstDifference(a, b);
  const out = at < 0 ? [] : [`the prefix differs between two calls at `
    + `byte ${at}`];
  const date = /\b20\d\d-\d\d-\d\d[T ]\d\d:\d\d/.test(a)
    || /\bnow\b\s*[:=]\s*20\d\d/i.test(a);
  return [...out, ...volatileIn(a), ...(date ? ["the prefix carries a "
    + "date and time"] : [])];
}

/** The door's marks on a real Anthropic body: the prefix block has the
 * 1 hour mark, and no mark in the body has another life. */
export function requestProblems(body) {
  const j = typeof body === "string" ? JSON.parse(body) : body;
  const marks = (j.system ?? []).map((b) => b.cache_control)
    .filter(Boolean);
  const out = [];
  if (j.system?.[0]?.cache_control?.ttl !== "1h") out.push("the first "
    + "system block does not carry the 1 hour mark");
  for (const m of marks) if (m.ttl !== "1h") out.push(`a cache mark has `
    + `ttl "${m.ttl}"`);
  return out;
}

/** One service's prefix against a twin assembled from another role
 * and task, and the door's request for it. */
export function serviceProblems(service, root = REPO, twin = null) {
  const a = assemble("account-manager", root, { service,
    query: "one task" });
  const b = twin ?? a;
  const put = inject("anthropic", JSON.stringify({ model: "m", system:
    "role words", messages: [] }), a);
  return [...prefixProblems(a.prefix, b.prefix),
    ...(put.delivered ? requestProblems(put.body)
      : [put.why ?? "the door did not fill the request"])]
    .map((p) => `${service}: ${p}`);
}

/** The prefix of each service (7 seconds an assembly, so once each),
 * and the first service against a second role and task. */
function doorProblems(root) {
  const twin = assemble("copywriter", root, { service: SERVICES[0],
    query: "another task entirely" });
  return SERVICES.flatMap((s) => serviceProblems(s, root,
    s === SERVICES[0] ? twin : null));
}

const CLOCK = /new Date\(|Date\.now\(|randomUUID\(|Math\.random\(|nowUae\(/;

/** A clock or a random value in the code that builds the prefix. */
export const clockProblems = (name, text) => CLOCK.test(code(text))
  ? [`${name}: reads a clock or a random value, so the prefix could `
    + "vary"] : [];

/** The files that build the door's prefix, read for clocks. */
export const sourceProblems = (root = REPO) => ["tools/lib/model-door.mjs",
  "tools/lib/prompt-cache.mjs"].flatMap((f) => clockProblems(f,
  fs.readFileSync(path.join(root, f), "utf8")));

/** Every static problem, one line each; [] when the cache is wired. */
export function staticProblems(root = REPO) {
  const paths = callPathFiles(root);
  return [...boundaryProblems(paths, root), ...handPlacedProblems(paths),
    ...ttlProblems(), ...layoutProblems(), ...sourceProblems(root),
    ...doorProblems(root)];
}
