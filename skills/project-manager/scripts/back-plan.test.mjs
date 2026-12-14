import { test } from "node:test";
import assert from "node:assert/strict";
import { backPlan, stepBack, makeCalendar } from "./back-plan.mjs";

test("holiday is skipped when counting back", () => {
  const r = backPlan({ due: "2027-03-12", days: 10,
    holidays: ["2027-03-09"], briefStart: "2027-02-25" });
  assert.equal(r.preview, "2027-03-04");
  assert.equal(r.latestStart, "2027-02-18");
  assert.equal(r.briefGapDays, 7);
});

test("preview never shortened across a weekend", () => {
  const r = backPlan({ due: "2027-03-08", days: 2 });
  assert.equal(r.preview, "2027-03-01");
  assert.equal(r.latestStart, "2027-02-25");
});

test("custom weekend (Friday to Sunday)", () => {
  const w = makeCalendar([], ["fri", "sat", "sun"]);
  assert.equal(stepBack("2027-03-08", 1, w), "2027-03-04");
});
