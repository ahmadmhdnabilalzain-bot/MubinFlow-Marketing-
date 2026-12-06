import { describe, expect, it } from "vitest";
import { MarketingLifecycleMap } from "../src/marketing-art-lifecycle-map";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("lifecycle-map");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLifecycleMap, withPath(good, p, v));

describe("lifecycle-map", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLifecycleMap.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing goal", "body.scope.goal", undefined],
    ["an unknown business model", "body.scope.businessModel", "retail"],
    ["a limit that is a float", "body.scope.levelAndLimit.limit", 900],
    ["a time-out in words", "body.stages.rows.1.timeOut", "90 d"],
    ["a funnel rate above 100", "body.scope.funnel.0.percent", 120],
    ["a stage size that is text", "body.stages.rows.1.size", "1,900"],
    ["a stage without an owner", "body.stages.rows.0.owner", undefined],
    ["a counted date that is words", "body.stages.counted", "today"],
    ["a standing release end date in words",
      "body.flows.standingRelease.endDate", "March"],
    ["a gate threshold that is text", "body.flows.releaseGate.threshold",
      "300"],
    ["a segment minimum that is text",
      "body.segments.segments.0.minimumContacts", "100"],
    ["a segment without a rule", "body.segments.segments.0.rule",
      undefined],
    ["a missing sensitive-data line", "body.segments.sensitiveData",
      undefined],
    ["a fit total that is not 20", "body.leadScoring.fit.total", 19],
    ["a channel that is a number", "body.channelsAndConsent.sms", 0],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a fit criterion with text points, at the section", () => {
    const p = "body.leadScoring.fit.criteria.0.points";
    expect(path(p, "10")).toBe("body.leadScoring");
  });
  it("rejects fit points that do not add up to the total", () => {
    const p = "body.leadScoring.fit.criteria.0.points";
    expect(path(p, 9)).toBe("body.leadScoring.fit.total");
  });
});
