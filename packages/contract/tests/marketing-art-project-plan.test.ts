import { describe, expect, it } from "vitest";
import {
  MarketingProjectPlan,
} from "../src/marketing-art-project-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("project-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingProjectPlan, withPath(good, p, v));

describe("project-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingProjectPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing budget", "body.objectiveAndCommitments.monthlyMediaBudget",
      undefined],
    ["a deliverable owner that is an abbreviation",
      "body.deliverables.parties.0.owner", "ana"],
    ["a deliverable that is not owned", "body.deliverables.parties",
      []],
    ["a task class outside the seven", "body.taskSchedule.tasks.0.class",
      "meeting"],
    ["a due date in words", "body.deliverables.list.0.due", "21 January"],
    ["a week that is not a Monday", "body.capacity.rows.0.week",
      "2027-01-19"],
    ["a percent over 100", "body.criticalPathAndBuffers.projectBuffer"
      + ".percentOfPath", 125],
    ["a task that ends before it starts",
      "body.taskSchedule.dates.1.end", "2027-01-10"],
    ["a predecessor that is no task", "body.taskSchedule.dates.2.after",
      ["T99"]],
    ["a planning window that ends before it starts",
      "body.objectiveAndCommitments.planningWindow.end", "2027-01-01"],
    ["a report time that is words", "body.cadenceAndEscalation.weekly"
      + ".reportTime", "noon"],
    ["a dated task that is not scheduled", "body.taskSchedule.dates.0.id",
      "T99"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p.endsWith(".after") ? `${p}.0` : p;
    expect(path(p, value)).toBe(want);
  });

  it("takes three consulted in a matrix row (rule 4za)", () => {
    const c = good.body.responsibilityMatrix[0].c[0];
    expect(path("body.responsibilityMatrix.0.c", [c, c, c]))
      .not.toBe("body.responsibilityMatrix.0.c");
  });
});
