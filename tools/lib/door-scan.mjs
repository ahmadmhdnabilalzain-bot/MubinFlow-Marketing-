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
const CARRIES = /withKnowledge\(|\bk\.text\b|\.\.\.k\b/;
const CMD = /(?<![.\w])gatedCommand\(/;
const SPAWN = /(?<![.\w])spawnClaude\(/;

/** Stand-ins that make no model call (and why). */
export const NOT_CALLS = {
  "tools/lib/concept-testkit.mjs": "scripted answers for tests",
  "tools/lib/usage.mjs": "the gateway itself",
  "tools/lib/claude-spawn.mjs": "starts the process; callers carry",
};

const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/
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
  const bare = [...t.matchAll(/sdkSession\(/g)].filter((m) =>
    !/doorSession\(\s*$/.test(t.slice(Math.max(0, m.index - 14),
      m.index)));
  const door = CMD.test(t) && CARRIES.test(t);
  if (bare.length && !door && !/^packages\/runner\/src\//.test(name)) {
    out.push(`${name}: runs a model session with sdkSession outside `
      + "doorSession");
  }
  if (CMD.test(t) && !CARRIES.test(t)) {
    out.push(`${name}: calls through gatedCommand but never puts the `
      + "door's knowledge into the call");
  }
  return out;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^(node_modules|dist|tests?|lab|\.)/.test(e.name)) continue;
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
