// Plants one fault at a time, runs the test that must fail, records
// the failure, restores the file. Run from the repository root:
//   node lab/w-gemini-cache/faults/run-faults.mjs > faults.md
import fs from "node:fs";
import { execSync } from "node:child_process";

const M = "tools/lib/usage-meter.mjs";
const U = "tools/lib/usage.mjs";
const R = "packages/media-gen/src/gemini-review.ts";
const P = "packages/marketing/src/marketing/services/council-prompts.ts";
const NODE = (f) => `node --test ${f}`;
const VT = (pkg, f) => `cd packages/${pkg} && npx vitest run ${f}`;
const faults = [
  ["the cached row is left out of priceRows", M,
    "rows: [...e.rows, ...(cached ? [`google/${model}:cached`] : [])]",
    "rows: e.rows", NODE("tools/usage-truth.test.mjs")],
  ["tool-use prompt tokens are not counted as input", M,
    "+ (u.toolUsePromptTokenCount ?? 0);", ";",
    NODE("tools/usage-truth.test.mjs")],
  ["no pending line is written before the call", U,
    "append(dir, toLine(c, r, e, { micros: null, outcome: \"pending\",",
    "void (c, r, e, { micros: null, outcome: \"pending\",",
    NODE("tools/usage-truth.test.mjs")],
  ["a lost call is held at nothing", U,
    "return charged ? { micros: capMicros(e, r.provider),",
    "return false ? { micros: capMicros(e, r.provider),",
    NODE("tools/usage-truth.test.mjs")],
  ["the cap is held against the estimate, not the worst case", M,
    "return e.worstMicros ?? e.micros ??", "return e.micros ??",
    NODE("tools/usage-truth.test.mjs")],
  ["a review call goes out without the thinking limit", R,
    "generationConfig: REVIEW_GENERATION_CONFIG", "generationConfig: {}",
    VT("media-gen", "tests/gemini-review.test.ts tests/council-member"
      + ".test.ts")],
  ["the question goes before the pictures", R,
    "  const out: object[] = [];\n  let size",
    "  const out: object[] = [{ text: i.task }];\n  let size",
    VT("media-gen", "tests/gemini-review.test.ts")],
  ["round 3 opens with a different block", P,
    "return [packet(i, kept, reads), \"\",\n    data(\"drafts, drafter",
    "return [\"Round 3 first.\", \"\",\n    data(\"drafts, drafter",
    VT("marketing", "tests/marketing/council.test.ts")],
];
let ok = true;
console.log("# Planted faults (w-gemini-cache)\n");
for (const [name, file, from, to, cmd] of faults) {
  const src = fs.readFileSync(file, "utf8");
  if (!src.includes(from)) { console.log(`- ${name}: NOT PLANTED`); ok = false; continue; }
  fs.writeFileSync(file, src.replace(from, to));
  let out = ""; let failed = false;
  try { out = execSync(`${cmd} 2>&1`, { encoding: "utf8" }); } catch (e) {
    failed = true; out = String(e.stdout ?? e);
  } finally { fs.writeFileSync(file, src); }
  const line = out.split("\n").find((l) => /not ok|FAIL|AssertionError/
    .test(l)) ?? "";
  console.log(`- **${name}**: ${failed ? "test FAILED (good)" : "test PASSED (bad)"}\n  - \`${line.trim().slice(0, 160)}\``);
  if (!failed) ok = false;
}
console.log(`\nAll faults caught: ${ok}`);
