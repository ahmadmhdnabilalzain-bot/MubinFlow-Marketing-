// An agent has no command line: a guide must not tell one to run a
// script. It says the gate runs it, or how to apply it by reading.
// A record of a run already made ("Own run on …") stays.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SC = String.raw`scripts/[\w-]+\.mjs`;
const TELLS = [
  new RegExp(String.raw`\b[Rr]un\b[^.;]*${SC}`),
  new RegExp(String.raw`(^|[\x60$(]\s*)node\s+\S*${SC}`),
  new RegExp(String.raw`\b([Ss]cored? with|[Cc]heck with|[Ee]xecute)\b[^.;]*`
    + SC),
];
const PREV = /\b[Rr]un( it| the script| the check)?:?\s*$/;
const PAST = new RegExp(String.raw`\b(host to run|was run|were run|[Rr]un here`
  + String.raw`|[Oo]wn run`
  + String.raw`|run 20\d\d|run on 20\d\d|run through|was checked|ran)\b`
  + String.raw`|\b(gave|printed|returned|gives|prints):?\s*$`);

export function telling(lines) {
  const out = [];
  lines.forEach((line, i) => {
    const prev = lines[i - 1] ?? "";
    if (!new RegExp(SC).test(line) || PAST.test(line) || PAST.test(prev))
      return;
    if (PREV.test(prev) || TELLS.some((r) => r.test(line))) out.push(i + 1);
  });
  return out;
}

test("the detector sees a line that tells an agent to run", () => {
  assert.deepEqual(telling(["1. Run `scripts/a.mjs` on it."]), [1]);
  assert.deepEqual(telling(["then run", "  `scripts/a.mjs x`."]), [2]);
  assert.deepEqual(telling(["node scripts/a.mjs x.json"]), [1]);
  assert.deepEqual(telling(["Own run: `node scripts/a.mjs`."]), []);
});

test("no guide tells an agent to run a script", () => {
  const files = execFileSync("git", ["ls-files", "skills/**/*.md",
    "skills/*/*.md"], { encoding: "utf8" }).split("\n").filter(Boolean);
  const bad = files.flatMap((f) => telling(readFileSync(f, "utf8")
    .split("\n")).map((n) => `${f}:${n}`));
  assert.deepEqual(bad, []);
});
