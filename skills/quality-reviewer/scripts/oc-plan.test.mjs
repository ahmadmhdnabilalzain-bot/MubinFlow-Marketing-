import test from "node:test";
import assert from "node:assert/strict";
import { accept, findPlan } from "./oc-plan.mjs";

test("a plan that takes nothing accepts a clean lot always", () => {
  assert.equal(accept(500, 50, 0, 0), 1);
  const p = accept(500, 50, 1, 0.02); // 10 faulty in 500
  assert.ok(p > 0.7 && p < 0.8, `got ${p}`);
});

test("edge: sampling the whole lot is all or nothing", () => {
  assert.equal(accept(40, 40, 0, 0.025), 0); // one faulty item, all seen
  assert.equal(accept(40, 40, 1, 0.025), 1);
  assert.throws(() => accept(40, 41, 0, 0.1));
});

test("findPlan meets both risks and refuses reversed points", () => {
  const { n, c } = findPlan(500, 0.01, 0.08);
  assert.ok(accept(500, n, c, 0.01) >= 0.95);
  assert.ok(accept(500, n, c, 0.08) <= 0.1);
  assert.throws(() => findPlan(500, 0.08, 0.01));
});
