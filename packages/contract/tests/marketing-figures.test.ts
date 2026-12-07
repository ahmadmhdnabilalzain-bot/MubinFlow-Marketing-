import { describe, expect, it } from "vitest";
import {
  MarketingAlarm, MarketingDailyReading, MarketingLearningNote,
  MarketingPostReading, marketingAlarmKey, marketingDailyKey,
  marketingHiddenNameIn,
} from "../src";

const FIG = { reach: 1, views: 2, profileVisits: { notGiven: "ended" },
  followers: 3, likes: 0, comments: 0, shares: 0, saves: 0,
  interactions: 0, linkTaps: 0 };
const day = { client: "demo-bakery", platform: "instagram",
  day: "2026-11-02", readAt: "2026-11-03T02:00:00.000Z",
  source: { platform: "instagram", via: "results read" } };

describe("daily readings", () => {
  it("holds every figure by name, or why the day failed", () => {
    expect(MarketingDailyReading.safeParse({ ...day, state: "read",
      figures: FIG }).success).toBe(true);
    expect(MarketingDailyReading.safeParse({ ...day, state: "failed",
      failure: { code: "x", reason: "down", attempts: 1 } }).success)
      .toBe(true);
  });
  it("refuses a failed day with a figure, and a read day without", () => {
    expect(MarketingDailyReading.safeParse({ ...day, state: "failed",
      figures: FIG, failure: { code: "x", reason: "r", attempts: 1 } })
      .success).toBe(false);
    expect(MarketingDailyReading.safeParse({ ...day, state: "read" })
      .success).toBe(false);
  });
  it("refuses a figure left out: not given says why", () => {
    const { reach: _r, ...rest } = FIG;
    expect(MarketingDailyReading.safeParse({ ...day, state: "read",
      figures: rest }).success).toBe(false);
    expect(MarketingDailyReading.safeParse({ ...day, state: "read",
      figures: { ...FIG, reach: -1 } }).success).toBe(false);
  });
  it("keys a day by platform and date, one range for a platform", () => {
    expect(marketingDailyKey("instagram", "2026-11-02"))
      .toBe("instagram/2026-11-02");
  });
});

describe("post readings, notes and alarms", () => {
  it("a post reading holds figures or a failure, by its state", () => {
    const base = { client: "demo-bakery", platform: "instagram",
      post: "00000000-0000-4000-8000-000000000001", kind: "short-video",
      postedAt: "2026-11-02T15:30:00.000Z", mark: "72h",
      dueAt: "2026-11-05T15:30:00.000Z", readAt: "2026-11-05T16:00:00.000Z",
      source: { platform: "instagram", via: "x" } };
    expect(MarketingPostReading.safeParse({ ...base, state: "failed" })
      .success).toBe(false);
    expect(MarketingPostReading.safeParse({ ...base, state: "read",
      figures: { reach: 5, views: 5, likes: 0, comments: 0, shares: 0,
        saves: 0, interactions: 0, linkTaps: { notGiven: "none" } } })
      .success).toBe(true);
  });
  it("a note's finding needs five posts or is an early sign", () => {
    const ids = (n: number) => Array.from({ length: n }, (_, i) =>
      `00000000-0000-4000-8000-00000000000${i + 1}`);
    const note = (strength: string, n: number) => ({ client: "demo-bakery",
      week: "2026-W48", signedBy: "marketing-analyst",
      signedAt: "2026-12-07T06:00:00.000Z", findings: [{ about: "hook",
        label: "question", direction: "better", strength, posts: ids(n),
        figures: "5 posts", says: "questions did better" }] });
    expect(MarketingLearningNote.safeParse(note("finding", 4)).success)
      .toBe(false);
    expect(MarketingLearningNote.safeParse(note("finding", 5)).success)
      .toBe(true);
    expect(MarketingLearningNote.safeParse(note("early-sign", 3)).success)
      .toBe(true);
  });
  it("an alarm is keyed by kind and subject", () => {
    const a = { client: "demo-bakery", kind: "post-behind", subject: "p1",
      raisedAt: "2026-11-20T02:00:00.000Z",
      answerBy: "2026-11-23T02:00:00.000Z", figures: "reach 30 of 100",
      clientWords: "A post did less than usual.", owner: "account-manager" };
    expect(MarketingAlarm.safeParse(a).success).toBe(true);
    expect(marketingAlarmKey(a)).toBe("post-behind/p1");
    expect(MarketingAlarm.safeParse({ ...a, kind: "other" }).success)
      .toBe(false);
  });
});

describe("totals, derived days, closed alarms and the names rule", () => {
  const FIG2 = { reach: { notGiven: "totals only" }, views: 60, likes: 0,
    comments: 0, shares: 0, saves: { notGiven: "x" }, interactions: 0,
    profileVisits: { notGiven: "x" }, followers: 1200,
    linkTaps: { notGiven: "x" } };
  it("a day may be derived from two named readings, with the totals", () => {
    const r = MarketingDailyReading.safeParse({ ...day, state: "read",
      figures: FIG2, derived: { figures: ["views", "likes"], between: [
        "tiktok/2026-11-01", "tiktok/2026-11-02"], how: "the gain of each "
        + "listed video, summed" }, totals: { followers: 1200, videos: [{
        id: "111", views: 160 }] } });
    expect(r.success).toBe(true);
    expect(MarketingDailyReading.safeParse({ ...day, state: "failed",
      failure: { code: "x", reason: "r", attempts: 1 }, derived: {
        figures: ["views"], between: ["a", "b"], how: "x" } }).success)
      .toBe(false);
  });
  it("an alarm may say it closed itself", () => {
    expect(MarketingAlarm.safeParse({ client: "demo-bakery",
      kind: "days-not-read", subject: "instagram/2026-11-01",
      raisedAt: "2026-11-04T02:00:00.000Z",
      answerBy: "2026-11-05T02:00:00.000Z", figures: "3 days of instagram",
      clientWords: "We could not read your figures.",
      owner: "account-manager", closedAt: "2026-11-06T02:00:00.000Z" })
      .success).toBe(true);
  });
  it("a tool is hidden only by its own underscore name", () => {
    expect(marketingHiddenNameIn("call learning_note now"))
      .toBe("learning_note");
    expect(marketingHiddenNameIn("the learning note of the week"))
      .toBeNull();
    expect(marketingHiddenNameIn("document learning-note/2026-W48"))
      .toBeNull();
    expect(marketingHiddenNameIn("learning_notes")).toBeNull();
    expect(marketingHiddenNameIn("Seedance")).toBe("seedance");
  });
});
