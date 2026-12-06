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
    ["no headline text", "body.headline.text", undefined],
    ["a status outside the four", "body.progressAgainstThePlan.milestones.0"
      + ".status", "ok"],
    ["a due date that is words", "body.progressAgainstThePlan.dueNextWeek.0"
      + ".date", "next week"],
    ["two deliverables, not three", "body.progressAgainstThePlan.dueNextWeek",
      [{ deliverable: "a", date: "2026-06-12" },
        { deliverable: "b", date: "2026-06-13" }]],
    ["six results", "body.resultsThisWeek.numbers",
      Array.from({ length: 6 }, () => ({ name: "n", value: "1.00",
        target: "1.00", window: "w", meaning: "m" }))],
    ["a time that is words", "body.meeting.nextMeeting.time", "ten"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
