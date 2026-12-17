// LEDGER 4mn: the second check of Arabic is Claude Opus, read from
// org/runtime.json, and no Arabic code reaches the Gemini relay.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

/** The files that make or serve the Arabic check. */
export function arabicFiles(root = ROOT) {
  const walk = (d) => fs.readdirSync(path.join(root, d), {
    withFileTypes: true }).flatMap((e) => e.isDirectory()
    ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  return [...walk("packages/arabic-gate/src"),
    ...walk("packages/arabic-gate/py"), "tools/arabic-gate.mjs",
    "tools/claude-seat.mjs", "tools/lib/arabic-apply.mjs",
    "packages/domain-connect/src/guide-arabic.ts",
    "apps/web/src/i18n/arabic-gate.ts"];
}

export const geminiMentions = (root = ROOT) => arabicFiles(root)
  .filter((f) => /gemini|generativelanguage|gemini-review|google/i
    .test(fs.readFileSync(path.join(root, f), "utf8")));

test("org/runtime.json names an Opus second check and a Sonnet editor", () => {
  const r = JSON.parse(rd("org/runtime.json"));
  assert.match(r.seats["arabic-second"], /^claude-opus-/);
  assert.match(r.models["arabic-editor"], /^claude-sonnet-/);
});

test("no Arabic code names Gemini or the relay (4mn)", () => {
  assert.deepEqual(geminiMentions(), []);
});

test("the seats read their models from the file, not from a name", () => {
  const live = rd("packages/arabic-gate/src/seats-live.ts");
  assert.match(live, /seats\?\.\["arabic-second"\]/);
  assert.doesNotMatch(live, /claude-(opus|sonnet)-\d/);
  const tool = rd("tools/arabic-gate.mjs");
  assert.match(tool, /org\/runtime\.json/);
  assert.match(tool, /rt\.second/);
});
