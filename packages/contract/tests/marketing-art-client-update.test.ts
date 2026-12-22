import { describe, expect, it } from "vitest";
import { MarketingClientUpdate } from "../src/marketing-art-client-update";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-update");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingClientUpdate, withPath(good, p, v));

describe("client-update", () => {
  it("accepts the pack's example", () => {
    const r = MarketingClientUpdate.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no headline", "body.headline", undefined],
    ["a status outside the four", "body.progressAgainstThePlan.milestones.0"
      + ".status", "ok"],
    ["a due date that is words", "body.progressAgainstThePlan.dueNextWeek.0"
      + ".date", "next week"],
    ["a window that is words", "body.resultsThisWeek.0.window.from", "June"],
    ["a time that is words", "body.meeting.nextMeeting.time", "ten"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["two deliverables, not three", "body.progressAgainstThePlan.dueNextWeek",
      [{ deliverable: "a", date: "2026-06-12" },
        { deliverable: "b", date: "2026-06-13" }]],
    ["six results", "body.resultsThisWeek",
      Array.from({ length: 6 }, () => good.body.resultsThisWeek[0])],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
