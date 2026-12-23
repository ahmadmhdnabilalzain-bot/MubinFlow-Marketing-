// A slash-star inside a string does not hide the lines after it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { doorProblemsOf } from "./lib/no-gemini-arabic.mjs";

const src = (first) => [first,
  "import { x } from './gemini-door.mjs';",
  "const u = 'https://generativelanguage.example';",
  "await fetch(u);"].join("\n");

test("a bare request after a MIME pattern is still seen", () => {
  for (const s of ["const a = 'image/*';", "const a = '*/*';",
    'const g = "skills/*.md";']) {
    assert.equal(doorProblemsOf(src(s), "tools/x.mjs").length, 1, s);
  }
});

test("a real block comment still does not count", () => {
  assert.deepEqual(doorProblemsOf("/* fetch(generativelanguage) */\n"
    + "const a = 1; /* mf-gemini-relay\n fetch( */", "tools/x.mjs"), []);
});

test("globalThis.fetch is a bare request too", () => {
  assert.equal(doorProblemsOf(src("const a = 1;").replace("await fetch",
    "await globalThis.fetch"), "tools/x.mjs").length, 1);
});
