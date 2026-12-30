// The scan behind the knowledge door's test (LEDGER 4sk): finds every
// model call site in the product's source and names those that do not
// go through the one door (`gatedCommand` / `gatedFetch`, which
// assemble knowledge and rules and refuse when any is missing), or go
// through it without carrying what it hands over.
import fs from "node:fs";
import path from "node:path";

import { PAID_HOSTS } from "./usage-meter.mjs";

const hosts = Object.entries(PAID_HOSTS).filter(([, p]) =>
  p === "anthropic" || p === "google").map(([h]) => h.replace(/\./g,
  "\\."));
const MODEL_HOST = new RegExp(hosts.join("|"));
const RAW_FETCH = /(?<![.\w])fetch\(/;
const DOOR = /gated(Fetch|Http)\b/;
const CARRIES = /withKnowledge\(|knowledgeSystem\(|\bk\.text\b|\.\.\.k\b/;
const CMD = /(?<![.\w])gatedCommand\(/;
const SPAWN = /(?<![.\w])(spawnClaude|runClaude)\(/;

/** Stand-ins that make no model call (and why). */
export const NOT_CALLS = {
  "tools/lib/concept-testkit.mjs": "scripted answers for tests",
  "tools/lib/motion-model-testkit.mjs": "scripted answers for tests",
  "tools/lib/sector-bar-live-make-testkit.mjs": "scripted answers for tests",
  "tools/lib/motion-model-kit.mjs": "scripted answers for tests",
  "tools/lib/prompt-pair-testkit.mjs": "scripted answers for tests",
  "tools/lib/usage.mjs": "the gateway itself",
  "tools/lib/claude-spawn.mjs": "starts the process; callers carry",
  "tools/lib/claude-run.mjs": "runs the process; callers carry",
};

/** Door callers that send no task text to retrieve from (and why). */
export const NO_QUERY = {
  "packages/runner/src/floor-seats.ts": "a council question holds 2,000 "
    + "characters, so no passages ride in it; its rules ride in the system",
};

/** Files that pass a caller's usage context on: the caller names the
 * service (LEDGER 4tz). */
export const SERVICE_FROM_CALLER = {
  "tools/lib/motion-voice.mjs": "usage comes from motion-notes",
  "tools/lib/motion-gemini.mjs": "usage comes from motion-notes",
  "tools/lib/preview-preflight.mjs": "a free check, no model call",
  "tools/lib/gen-loop-talk.mjs": "the loop's caller names it",
  // loads the gateway and passes the caller's context on; every caller
  // of it is scanned by the same rule
  "apps/web/src/server/usage-context.ts": "passes the caller's context",
  // the caller's own context stands; only a missing role is filled
  "packages/runner/src/door-session.ts": "passes the caller's context",
};

/** SDK files whose callers wrap them (and where). */
export const SDK_WRAPPED = {
  "packages/runner/src/sdk-session.ts": "doorSession at every caller",
  "packages/runner/src/council-member.ts": "marketingMeteredSeat",
};

export const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/
  .test(l)).join("\n");

/** The problems of one file, given its repo-relative name and text. */
export function fileProblems(name, text) {
  if (NOT_CALLS[name]) return [];
  const t = code(text);
  const out = [];
  if (MODEL_HOST.test(t) && RAW_FETCH.test(t) && !DOOR.test(t)) {
    out.push(`${name}: calls a model host with a raw fetch, past the door`);
  }
  if (SPAWN.test(t) && !CMD.test(t)) {
    out.push(`${name}: starts the Claude command outside gatedCommand`);
  }
  if (/claude-agent-sdk/.test(t) && /(?<![.\w])query\(/.test(t)
    && !CMD.test(t) && !SDK_WRAPPED[name]) {
    out.push(`${name}: queries the Claude SDK outside the door`);
  }
  const bare = [...t.matchAll(/sdkSession\(/g)].filter((m) =>
    !/doorSession\(\s*$/.test(t.slice(Math.max(0, m.index - 14),
      m.index)));
  const door = CMD.test(t) && CARRIES.test(t);
  if (bare.length && !door && !/^packages\/runner\/src\//.test(name)) {
    out.push(`${name}: runs a model session with sdkSession outside `
      + "doorSession");
  }
  if (CMD.test(t) && !/\bquery\b/.test(t) && !NO_QUERY[name]) {
    out.push(`${name}: calls through gatedCommand without a \`query\`: `
      + "the door retrieves passages from the task it sends (4tz)");
  }
  if (CMD.test(t) && !CARRIES.test(t)) {
    out.push(`${name}: calls through gatedCommand but never puts the `
      + "door's knowledge into the call");
  }
  // a path that files empty units drops the cache read and write from
  // the meter (W-CACHE): the call must say what it read and wrote
  if (CMD.test(t) && /\bunits:\s*\{\s*\}/.test(t)) {
    out.push(`${name}: files a call with empty units, so the cache read `
      + "and write are not in the meter");
  }
  // a wrapper is not trusted by its name: the CALL SITE of a council
  // member must meter it itself (W-DOOR, 4tz)
  if (/marketingClaudeCouncilMember\(/.test(t)
    && !/marketingMeteredSeat\(/.test(t)
    && !/council-member\.ts$/.test(name)) {
    out.push(`${name}: builds a council member and never meters it `
      + "(marketingMeteredSeat) at this call site");
  }
  if (/(?<![.\w])(\w+\.)?withUsage\(/.test(t) && !/service/i.test(t)
    && !SERVICE_FROM_CALLER[name]) {
    out.push(`${name}: opens a usage context without a service (4tz)`);
  }
  return out;
}

export function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^((node_modules|dist|tests?|lab)$|\.)/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(mjs|ts)$/.test(e.name) && !/\.(test|d)\./.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

/** Every problem in the product's source under `root`. */
export function scan(root) {
  return ["tools", "packages", "engines", "apps"].flatMap((d) =>
    walk(path.join(root, d))).flatMap((f) => fileProblems(
    path.relative(root, f), fs.readFileSync(f, "utf8")));
}

// ---- raw calls to the picture and model hosts, lab/ and scripts/ too ----

const FAL_HOSTS = ["queue.fal.run", "queue.falrun.com", "fal.run"];
const RAW_HOST = new RegExp([...FAL_HOSTS.map((h) => h.replace(/\./g,
  "\\.")), MODEL_HOST.source].map((x) => `(?<![\\w.])${x}`)
  .join("|"));
const RAW_CALL = /(?<![.\w])fetch\(|https?\.request\(|\bcurl\b/;

/** Files that only name a host (planted fault text, the meter). */
export const NOT_RAW = {
  "lab/w-rules-u06/faults.mjs": "text of a planted fault",
  "lab/w-arabic-fix/plant.py": "plants raw fetches, to prove tests",
};

/** The problem of one file that calls a fal or model host itself,
 * outside the usage gateway; [] when it goes through `gatedFetch`. */
export function rawHostProblems(name, text) {
  if (NOT_RAW[name] || NOT_CALLS[name]) return [];
  const t = code(text);
  return RAW_HOST.test(t) && RAW_CALL.test(t) && !DOOR.test(t)
    ? [`${name}: calls a fal or model host outside the usage gateway`]
    : [];
}

function walkAll(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^((node_modules|dist)$|\.)/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkAll(p, out);
    else if (/\.(mjs|js|ts|sh|py)$/.test(e.name)
      && !/\.(test|d)\./.test(e.name)) out.push(p);
  }
  return out;
}

/** Every raw host call anywhere in the repository: tools, packages,
 * apps, engines, lab and scripts. */
export function scanRaw(root) {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !/^((node_modules|dist)$|\.)/
      .test(e.name)).flatMap((e) => walkAll(path.join(root, e.name)))
    .flatMap((f) => rawHostProblems(path.relative(root, f),
      fs.readFileSync(f, "utf8")));
}
