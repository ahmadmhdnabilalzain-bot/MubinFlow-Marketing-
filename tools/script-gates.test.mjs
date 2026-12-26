// 5bc: every check script in tools/gates is run by a gate, on what an
// agent makes; nothing is read from the old pool (5dt).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), "utf8");
const reg = JSON.parse(read("org/script-gates.json"));
const DIR = "packages/marketing/src/marketing/services/";

// Modules a check script imports: rule tables, not gates of their own.
const PARTS = /(-rules|^platform-flag)\.mjs$/;
const scripts = () => readdirSync(new URL("tools/gates/", ROOT))
  .filter((f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs")
    && !PARTS.test(f))
  .map((f) => f.slice(0, -4)).sort();
const gated = reg.gates.map((g) => g.script);

test("every check script has one gate, every gate a script", () => {
  assert.equal(new Set(gated).size, gated.length);
  assert.deepEqual([...gated].sort(), scripts());
});

test("every gate has a runner, and the submit checks call them", () => {
  const runners = read(`${DIR}pack-gate-words.ts`)
    + read(`${DIR}pack-gate-other.ts`) + read(`${DIR}pack-gate-builds.ts`);
  for (const s of gated) assert.ok(runners.includes(`"${s}":`), s);
  assert.match(read(`${DIR}toolhost-submit-checks.ts`),
    /run: marketingPackGateCheck/);
});
