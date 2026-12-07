import { describe, expect, it } from "vitest";
import type { MarketingTargetRow } from "@payroll/contract";
import {
  marketingAddDays, marketingAnswerBy, marketingCalendarCitesNote,
  marketingDayFromAnswer, marketingJudgePost, marketingNoteFindings,
  marketingNoteProblems, marketingNotReadRunning, marketingPostFromAnswer,
  marketingPostHour, marketingStanding, marketingTargetPath,
  marketingWeekBehind,
} from "../../src/marketing";

const reach = (n: number) => ({ id: `p${n}`, figures: { reach: n } });
const post = (n: number) => ({ id: "me", figures: { reach: n } });
const five = [100, 110, 90, 105, 95].map(reach);

describe("the 72-hour judgement", () => {
  it("is too few to judge below five earlier posts", () => {
    const j = marketingJudgePost(post(300), five.slice(0, 4));
    expect(j.verdict).toBe("too-few-to-judge");
    expect(j.reason).toContain("4 earlier posts");
  });
  it("is too few to judge when the platform gave no figure", () => {
    const j = marketingJudgePost({ id: "me", figures: { reach:
      { notGiven: "hidden" } } }, five);
    expect(j.verdict).toBe("too-few-to-judge");
    expect(j.actual).toBeNull();
  });
  it("is ahead, as expected or behind against the median", () => {
    expect(marketingJudgePost(post(200), five).verdict).toBe("ahead");
    expect(marketingJudgePost(post(100), five).verdict).toBe("as-expected");
    const b = marketingJudgePost(post(40), five);
    expect(b.verdict).toBe("behind");
    expect(b.median).toBe(100);
    expect(b.peers).toHaveLength(5);
  });
  it("is behind when under what the plan expected", () => {
    const e = { low: 150, high: 300, basis: "the plan" };
    expect(marketingJudgePost(post(120), five, e).verdict).toBe("behind");
    expect(marketingJudgePost(post(160), five, e).verdict)
      .toBe("as-expected");
    expect(marketingJudgePost(post(320), five, e).verdict).toBe("ahead");
    expect(marketingJudgePost(post(110), five, e).verdict)
      .toBe("behind");
  });
});

describe("the hour to post", () => {
  const own = Array.from({ length: 12 }, (_, i) => ({ hour: i < 6 ? 19 : 9,
    result: i < 6 ? 500 : 100 }));
  const lead = Array.from({ length: 25 }, (_, i) => ({ hour: i % 2 ? 21 : 13,
    result: i % 2 ? 900 : 100 }));
  it("uses the audience's own hours first", () => {
    const a = marketingPostHour({ platform: "instagram", own, leaders: lead,
      audience: [{ hour: 18, active: 90 }, { hour: 7, active: 10 },
        { hour: 20, active: 80 }] });
    expect(a).toMatchObject({ route: "audience-hours", hours: [18, 20] });
  });
  it("then the account's own posts, from ten", () => {
    expect(marketingPostHour({ platform: "instagram", own, leaders: lead }))
      .toMatchObject({ route: "own-results", hours: [9, 19] });
    const nine = own.slice(0, 9);
    expect(marketingPostHour({ platform: "instagram", own: nine,
      leaders: lead }).route).toBe("leaders");
  });
  it("then the leaders, then the pack's default in Gulf time", () => {
    expect(marketingPostHour({ platform: "tiktok", leaders: lead })
      .hours).toEqual([13, 21]);
    const d = marketingPostHour({ platform: "tiktok", own: own.slice(0, 3) });
    expect(d).toMatchObject({ route: "pack-default", hours: [12, 19] });
    expect(d.rests).toContain("best-time pack");
  });
});

const row = (over: Partial<MarketingTargetRow> = {}): MarketingTargetRow => ({
  measure: "Reach", platform: "instagram", unit: "count",
  baseline: { value: 3000, spanDays: 28, reading: "28 days" },
  low: { d30: 3300, d60: 3600, d90: 3900 },
  high: { d30: 3600, d60: 4200, d90: 4800 },
  basis: "an estimate from the account's own days",
  readBy: "daily reach", ...over });
const START = "2026-11-01";
const days = (from: string, n: number, v: number | null, skip: string[] = []) =>
  Array.from({ length: n }, (_, i) => marketingAddDays(from, i))
    .filter((d) => !skip.includes(d)).map((day) => v === null
      ? { day, state: "failed" as const }
      : { day, state: "read" as const, figures: { reach: v } });

describe("targets against actuals", () => {
  it("draws the path as 91 daily lines from the baseline", () => {
    const p = marketingTargetPath(row(), START);
    expect(p.lines).toHaveLength(91);
    expect(p.lines[0]).toMatchObject({ n: 0, low: 3000, high: 3000 });
    expect(p.lines[30]).toMatchObject({ low: 3300, high: 3600 });
    expect(p.lines[90]).toMatchObject({ low: 3900, high: 4800 });
    const none = marketingTargetPath(row({ baseline: {
      noReading: "set after your first two weeks of counted figures" } }),
    START);
    expect(none.lines).toEqual([]);
    expect(none.why).toContain("set after your first");
  });
  it("is ahead, on the path or behind, with a reason", () => {
    const today = "2026-11-30";
    const d = (v: number) => days("2026-11-03", 28, v / 30);
    expect(marketingStanding(row(), START, today, d(3300)).standing)
      .toBe("on-the-path");
    expect(marketingStanding(row(), START, today, d(5000)).standing)
      .toBe("ahead");
    const b = marketingStanding(row(), START, today, d(2000));
    expect(b.standing).toBe("behind");
    expect(b.reason).toContain("against");
  });
  it("shows not read, never zero, where days are missing", () => {
    const s = marketingStanding(row(), START, "2026-11-30",
      days("2026-11-20", 5, 100));
    expect(s).toMatchObject({ standing: "not-read", actual: null });
    const failed = marketingStanding(row(), START, "2026-11-30",
      days("2026-11-03", 28, null));
    expect(failed.standing).toBe("not-read");
    expect(marketingStanding(row({ measure: "Sentiment" }), START,
      "2026-11-30", []).standing).toBe("not-read");
  });
  it("leaves failed days out of the rate, not counting them as nought", () => {
    const skip = ["2026-11-10", "2026-11-11"];
    const s = marketingStanding(row(), START, "2026-11-30",
      days("2026-11-03", 28, 110, skip));
    expect(s.actual).toBe(3300);
    expect(s.reason).toContain("26 of 28 days");
  });
  it("finds a week under the low line", () => {
    const week = Array.from({ length: 7 }, (_, i) =>
      marketingAddDays("2026-11-16", i));
    const low = marketingWeekBehind(row(), START, week,
      days("2026-11-16", 7, 80));
    expect(low.behind).toBe(true);
    const fine = marketingWeekBehind(row(), START, week,
      days("2026-11-16", 7, 120));
    expect(fine.behind).toBe(false);
    const few = marketingWeekBehind(row(), START, week,
      days("2026-11-16", 3, 80));
    expect(few.behind).toBeNull();
  });
  it("sees three days not read running", () => {
    const d = days("2026-11-01", 10, 100, ["2026-11-08", "2026-11-09",
      "2026-11-10"]);
    expect(marketingNotReadRunning(d, "2026-11-10")).toBe(true);
    expect(marketingNotReadRunning(d, "2026-11-09")).toBe(false);
    const f = [...d, ...days("2026-11-08", 3, null)];
    expect(marketingNotReadRunning(f, "2026-11-10")).toBe(true);
  });
});

describe("alarm timing", () => {
  it("is one business day, and the weekend waits", () => {
    expect(marketingAnswerBy("2026-12-07T09:00:00.000Z"))
      .toBe("2026-12-08T09:00:00.000Z");
    // Thursday 10 December: the day after is Friday, a business day.
    expect(marketingAnswerBy("2026-12-10T09:00:00.000Z"))
      .toBe("2026-12-11T09:00:00.000Z");
    // Friday: the next day is Saturday, so Monday.
    expect(marketingAnswerBy("2026-12-11T09:00:00.000Z"))
      .toBe("2026-12-14T09:00:00.000Z");
  });
});

describe("the week's note", () => {
  const p = (id: string, hook: string, ratio: number | null) => ({ id,
    hook, kind: "reel", length: "short", hour: "18:00 to 20:59", ratio });
  it("states a finding from five posts and an early sign from fewer", () => {
    const posts = [...["a", "b", "c", "d", "e"].map((i) =>
      p(i, "question", 1.6)), p("f", "price", 0.5), p("g", "price", 0.6)];
    const f = marketingNoteFindings(posts);
    const q = f.find((x) => x.about === "hook" && x.label === "question")!;
    expect(q).toMatchObject({ direction: "better", strength: "finding" });
    const pr = f.find((x) => x.about === "hook" && x.label === "price")!;
    expect(pr).toMatchObject({ direction: "worse",
      strength: "early-sign" });
  });
  it("says nothing of one post or of posts not judged", () => {
    expect(marketingNoteFindings([p("a", "x", 3), p("b", "y", null)]))
      .toEqual([]);
  });
  it("is held to its evidence", () => {
    const f = marketingNoteFindings(["a", "b", "c", "d", "e"].map((i) =>
      p(i, "question", 1.6)));
    const note = { client: "demo-bakery", week: "2026-W49", findings: f,
      signedBy: "marketing-analyst" as const,
      signedAt: "2026-12-07T09:00:00.000Z" };
    expect(marketingNoteProblems(note, ["a", "b", "c", "d", "e"]))
      .toEqual([]);
    expect(marketingNoteProblems(note, ["a", "b"]).length).toBeGreaterThan(0);
  });
  it("must be cited by the calendar, or answered with a reason", () => {
    const cal = (n: unknown) => ({ calendarHeader: { learningNote: n } });
    const line = "moved two reels to the evening window";
    expect(marketingCalendarCitesNote(cal({ week: "2026-W49",
      applied: true, line }), "2026-W49")).toBe(true);
    expect(marketingCalendarCitesNote(cal({ week: "2026-W49",
      applied: false, line: "not used: the client fixed the slots" }),
    "2026-W49")).toBe(true);
    expect(marketingCalendarCitesNote(cal({ week: "2026-W48",
      applied: true, line }), "2026-W49")).toBe(false);
    expect(marketingCalendarCitesNote(cal({ week: "2026-W49",
      applied: true, line: "ok" }), "2026-W49")).toBe(false);
    expect(marketingCalendarCitesNote({ calendarHeader: {} }, "2026-W49"))
      .toBe(false);
  });
});

describe("a platform's answer into figures", () => {
  const data = { days: [{ day: "2026-11-02", figures: { reach: 120,
    views: 300, total_interactions: 12, profile_links_taps: 3 } }],
  posts: [{ id: "99", kind: "reel", figures: { reach: 50, likes: 4 } }],
  notRead: [{ what: "profile visits, by day", why: "ended in January" }] };
  it("names every figure; one not given says why, never 0", () => {
    const d = marketingDayFromAnswer(data, "2026-11-02", "instagram")!;
    expect(d.reach).toBe(120);
    expect(d.interactions).toBe(12);
    expect(d.profileVisits).toEqual({ notGiven: "ended in January" });
    expect(d.followers).toMatchObject({ notGiven: expect.any(String) });
    expect(marketingDayFromAnswer(data, "2026-11-03", "x")).toBeUndefined();
  });
  it("reads a post by the platform's id", () => {
    const p = marketingPostFromAnswer(data, "99", "instagram")!;
    expect(p.reach).toBe(50);
    expect(p.shares).toMatchObject({ notGiven: expect.any(String) });
    expect(marketingPostFromAnswer(data, "1", "instagram")).toBeUndefined();
  });
});
