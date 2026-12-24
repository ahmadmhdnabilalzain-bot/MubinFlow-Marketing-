// 5bc: a pack's check script is run by a gate, or a reason excuses it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), "utf8");
const reg = JSON.parse(read("org/pack-script-gates.json"));

const scripts = () => readdirSync(new URL("skills/", ROOT))
  .filter((p) => existsSync(new URL(`skills/${p}/scripts/`, ROOT)))
  .flatMap((p) => readdirSync(new URL(`skills/${p}/scripts/`, ROOT))
    .filter((f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs"))
    .map((f) => `${p}/${f.slice(0, -4)}`));

const gated = reg.gates.map((g) => g.script);
const excused = reg.excused.flatMap((e) => e.scripts);

test("every pack script has a gate or a reason", () => {
  const listed = new Set([...gated, ...excused]);
  assert.deepEqual(scripts().filter((s) => !listed.has(s)), [],
    "add the script to org/pack-script-gates.json");
});

test("the registry names only scripts that exist, each once", () => {
  const have = new Set(scripts());
  const all = [...gated, ...excused];
  assert.deepEqual(all.filter((s) => !have.has(s)), []);
  assert.equal(new Set(all).size, all.length);
  for (const e of reg.excused) assert.ok(e.reason.length > 20);
});

test("every gate has a runner, and the submit checks call them", () => {
  const dir = "packages/marketing/src/marketing/services/";
  const runners = read(`${dir}pack-gate-words.ts`)
    + read(`${dir}pack-gate-other.ts`) + read(`${dir}pack-gate-builds.ts`);
  for (const s of gated) assert.ok(runners.includes(`"${s}":`), s);
  assert.match(read(`${dir}toolhost-submit-checks.ts`),
    /run: marketingPackGateCheck/);
});
