// Unit G5 (production and licence costing): its exam keeps its floor.
// Run: lab/w-services-landed/landed-g5.txt
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("5 at least 30 questions, a third expert, 6 selection", () => {
  const qs = read("evals/costing/g5-questions.md");
  const heads = qs.match(/^### G5-Q\d+ \((basic|expert|selection)\)/gm);
  assert.ok(heads.length >= 30, `only ${heads.length} questions`);
  const n = (w) => heads.filter((h) => h.includes(`(${w})`)).length;
  assert.ok(n("expert") * 3 >= heads.length, "under a third expert");
  assert.ok(n("selection") >= 6, "under 6 selection questions");
  assert.equal((qs.match(/^Expected: /gm) || []).length, heads.length);
});
