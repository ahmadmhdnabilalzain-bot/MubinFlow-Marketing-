import test from "node:test";
import assert from "node:assert/strict";
import { checkBudget, grossFromNet } from "./budget-check.mjs";

const TODAY = Date.parse("2026-12-13T00:00:00Z");
const ok = {
  scope: "mixed", contingency: 1000,
  lines: [
    { name: "crew", amount: 6000, supplier: "A", quoteDate: "2026-12-10",
      validDays: 14 },
    { name: "talent", amount: 4000, usage: { end: "2027-06-01",
      territory: "UAE" } },
  ],
};

test("a sound budget has no findings", () => {
  assert.deepEqual(checkBudget(ok, TODAY), []);
});

test("thin contingency and a lapsed quote are findings", () => {
  const b = { ...ok, contingency: 500, lines: [{ ...ok.lines[0],
    quoteDate: "2026-11-01" }, ok.lines[1]] };
  const f = checkBudget(b, TODAY);
  assert.equal(f.length, 2);
  assert.match(f.join(), /contingency/);
  assert.match(f.join(), /lapsed/);
});

test("edge: usage with no end or territory, unknown scope", () => {
  const b = { scope: "x", contingency: 0, lines: [
    { name: "talent", amount: 100, usage: {} }] };
  const f = checkBudget(b, TODAY);
  assert.equal(f.length, 3);
});

test("edge: gross-up is 15% of gross, not of net", () => {
  assert.equal(grossFromNet(8500), 10000);
  assert.notEqual(grossFromNet(8500), 9775);
});
