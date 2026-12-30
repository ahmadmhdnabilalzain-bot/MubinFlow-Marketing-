// The short page of lines that bind a talk reply or a maker's write (4zn):
// each line is still in its source, and no source is of the old pool.
import test from "node:test";
import assert from "node:assert/strict";
import { ROOT } from "./lib/actions.mjs";
import { staleLines, bindingPage } from "./lib/rule-binding.mjs";

test("every line of the binding page is still in its source", () => {
  assert.deepEqual(staleLines(ROOT), []);
});

test("the binding page has lines, none from the old pool", () => {
  const page = bindingPage(ROOT);
  assert.match(page, /Lines that bind every film and picture/);
  assert.ok(page.split("\n").length > 10);
  assert.doesNotMatch(page, /skills\/|knowledge-index\//);
});
