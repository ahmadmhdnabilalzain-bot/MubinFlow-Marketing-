import { describe, expect, it } from "vitest";
import { MarketingPublishingLog } from "../src/marketing-art-publishing-log";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("publishing-log");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPublishingLog, withPath(good, p, v));

describe("publishing-log", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPublishingLog.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing calendar id", "body.publishedPosts.0.calendarId",
      undefined],
    ["a missing method", "body.publishedPosts.0.method", undefined],
    ["a carousel measured in seconds",
      "body.contentAsPublished.1.formatAndLength.length",
      { value: 5, unit: "seconds" }],
    ["a time without the year", "body.publishedPosts.0.planned",
      "04-14 19:00"],
    ["a reach that is text", "body.reading.0.reach", "14,900"],
    ["caption languages not listed",
      "body.contentAsPublished.0.captionLanguages", "urdu"],
    ["a failed check with nothing fixed", "body.checks.0.thirtyMinuteCheck",
      { result: "fail" }],
    ["a log id that was never published", "body.reading.1.logId",
      "pub_dal_202704_099"],
    ["a log id logged twice", "body.publishedPosts.1.logId",
      "pub_dal_202704_031"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const moved: Record<string, string> = {
      "body.checks.0.thirtyMinuteCheck":
        "body.checks.0.thirtyMinuteCheck.fixed",
      "body.contentAsPublished.1.formatAndLength.length":
        "body.contentAsPublished.1.formatAndLength.length.unit",
    };
    const want = moved[p] ?? p;
    expect(path(p, value)).toBe(want);
  });
  it("accepts a French order", () => {
    expect(MarketingPublishingLog.safeParse(withPath(good,
      "body.contentAsPublished.0.captionLanguages", "fr")).success)
      .toBe(true);
  });
});
