// The scan behind the loop's test (LEDGER 4ty): finds every file that
// makes a generation call (a model seat, a picture, film, voice or 3D
// render) and names those that org/gen-loop.json does not classify,
// and routes that no longer go through `generate()`. Each file is one
// of: a `route` (calls generate), `notGeneration` (a read, a judge, a
// transport, a proof script: with its reason), `infra` (the gateway
// and the seams the loop itself uses) or `open` (a generation site not
// yet routed: listed, with what is needed, so none is silent).
import fs from "node:fs";
import path from "node:path";

const CALL = new RegExp("(?<![.\\w])(gatedCommand|gatedFetch|gatedHttp|"
  + "doorSession|spawnClaude|runClaude|sdkSession|runFalOp|elevenCall|"
  + "assertPremake)\\(|queue\\.fal\\.run|claude-ask\\.mjs|"
  + "api\\.elevenlabs\\.io|packages/media-gen|claude-agent-sdk");
const LOOP = new RegExp("gen-loop[\\w-]*\\.mjs|(?<![.\\w])(generate(With)?|"
  + "loopSession|chatSession|chatAsk|loopWriter|lifecycleOf|poolBlock)\\(");
// files that only list paths (the Arabic and Gemini path scans)
const PATH_LISTS =
  /(arabic-scope|no-gemini-arabic|door-scan-pool|model-places)\.mjs$/;
const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/
  .test(l)).join("\n");

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^(node_modules|dist|tests?|lab|\.)/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(mjs|ts)$/.test(e.name)
      && !/\.(test|d)\.|\.d\.m?ts$/.test(e.name)) out.push(p);
  }
  return out;
}

/** The files that make a call, by repo-relative name. */
export function callSites(root) {
  const out = [];
  for (const d of ["tools", "packages", "engines", "apps"]) {
    for (const f of walk(path.join(root, d))) {
      const rel = path.relative(root, f);
      if (PATH_LISTS.test(rel)) continue;
      if (CALL.test(code(fs.readFileSync(f, "utf8")))) out.push(rel);
    }
  }
  return out.sort();
}

/** The site lists of org/gen-loop-sites.json and gen-loop-skip.json. */
export function loopSites(root) {
  const r = (f) => JSON.parse(fs.readFileSync(path.join(root, "org", f),
    "utf8"));
  return { ...r("gen-loop-sites.json"), ...r("gen-loop-skip.json") };
}

const names = (xs) => (xs ?? []).flatMap((x) => x.files ?? []);

/** Every problem: a call site no list names, a route that does not call
 * the loop, a list entry that is not a file, a file in two lists. */
export function loopProblems(root, cfg) {
  const out = [];
  const lists = { routes: names(cfg.routes), notGeneration:
    names(cfg.notGeneration), infra: names(cfg.infra),
  open: names(cfg.open) };
  const seen = new Map();
  for (const [kind, files] of Object.entries(lists)) {
    for (const f of files) {
      if (seen.has(f)) out.push(`${f}: listed as ${seen.get(f)} and ${kind}`);
      seen.set(f, kind);
      if (!fs.existsSync(path.join(root, f))) out.push(`${f}: listed `
        + `as ${kind} but not a file`);
    }
  }
  for (const f of callSites(root)) {
    if (!seen.has(f)) out.push(`${f}: makes a generation call outside `
      + "generate() and is in no list of org/gen-loop.json");
  }
  for (const f of lists.routes) {
    const p = path.join(root, f);
    if (fs.existsSync(p) && !LOOP.test(code(fs.readFileSync(p, "utf8")))) {
      out.push(`${f}: is a route but does not call generate()`);
    }
  }
  return out;
}
