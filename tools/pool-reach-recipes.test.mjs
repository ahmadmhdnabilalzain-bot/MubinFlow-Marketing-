// The web recipes name only what the catalogue and the code hold (R4,
// LEDGER 4vc, 4vy): cm-b-know's recipes 2.16 (alpha) and 2.17 (hls)
// were written from the map before those blocks merged; they are
// rewritten against the merged code, and every recipe is checked.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { recipeFaults, recipesOf, optionsOf }
  from "./lib/recipe-check.mjs";

const DOC = "docs/references/website/cm-b-know.md";
const cat = JSON.parse(fs.readFileSync("org/web-blocks.json", "utf8"))
  .blocks;
const text = fs.readFileSync(DOC, "utf8");

test("every recipe's mount, options and made-by functions are held", () => {
  assert.deepEqual(recipeFaults(text, cat), []);
});

test("all seventeen recipes are read, alpha and hls included", () => {
  const titles = recipesOf(text).map((r) => r.title);
  assert.equal(titles.length, 17);
  assert.ok(titles.some((t) => /^2\.16 alpha/.test(t)));
  assert.ok(titles.some((t) => /^2\.17 hls/.test(t)));
});

test("the alpha and hls recipes no longer say 'not yet merged'", () => {
  const two = recipesOf(text).filter((r) => /^2\.1[67] /.test(r.title));
  for (const r of two) assert.doesNotMatch(r.body, /not yet merged|plan:/i);
  assert.doesNotMatch(text, /\(map\)/);
});

test("the alpha recipe's options are the merged code's", () => {
  const r = recipesOf(text).find((x) => /^2\.16/.test(x.title));
  for (const o of ["sources", "poster", "webm", "mov", "sequence", "alt"]) {
    assert.ok(optionsOf(r.call).includes(o), `${o} is named`);
  }
});

test("a recipe naming a mount the catalogue lacks fails", () => {
  const bad = text.replace("mountAlpha(", "mountAlphaLoop(");
  assert.ok(recipeFaults(bad, cat).some((f) => /mountAlphaLoop.*not in the/
    .test(f)));
});

test("a recipe naming a prop nobody holds fails", () => {
  const bad = text.replace("{ sources: { poster,",
    "{ sources: { poster, loopCount,");
  assert.ok(recipeFaults(bad, cat).some((f) => /loopCount/.test(f)));
  const bad2 = text.replace("{ host, base, film, env, lang, prefer?,",
    "{ host, base, film, env, lang, speedUp, prefer?,");
  assert.ok(recipeFaults(bad2, cat).some((f) => /speedUp/.test(f)));
});

test("a recipe naming a function code lacks fails", () => {
  const bad = text.replace("`packHls`", "`packHlsLadder`");
  assert.ok(recipeFaults(bad, cat).some((f) => /packHlsLadder/.test(f)));
});
