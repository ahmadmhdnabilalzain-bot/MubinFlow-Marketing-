import { describe, expect, it } from "vitest";
import {
  communityItems, communityWindowFor, type CommunityItem,
} from "../../src/marketing/community-record";
import {
  communityMedian, communityMetrics, communityMetricsByClass,
  communityPercentile, communityResponseMinutes,
} from "../../src/marketing/community-metrics";
import {
  communityFigureProblems, communityFigureWords,
} from "../../src/marketing/community-check";

const T0 = "2026-12-01T10:00:00.000Z";
const plus = (m: number) => new Date(Date.parse(T0) + m * 60_000)
  .toISOString();
const item = (id: string, cls: CommunityItem["cls"], reply: number | null,
  extra: Partial<CommunityItem> = {}): CommunityItem => ({ id,
  platform: "instagram", cls, receivedAt: T0, outOfHours: false,
  ...(reply === null ? {} : { firstReply: { at: plus(reply),
    kind: "answer" as const } }), ...extra });

describe("percentiles", () => {
  it("median is the middle, or the mean of the two middle", () => {
    expect(communityMedian([5, 1, 3])).toBe(3);
    expect(communityMedian([4, 1, 2, 3])).toBe(2.5);
    expect(communityMedian([])).toBeNull();
  });
  it("p90 is nearest rank at ceil(0.9 n)", () => {
    const v = Array.from({ length: 10 }, (_, i) => i + 1);
    expect(communityPercentile(v, 0.9)).toBe(9);
    expect(communityPercentile([7], 0.9)).toBe(7);
    expect(communityPercentile([], 0.9)).toBeNull();
  });
});

describe("share inside window", () => {
  const now = plus(600);
  it("counts inside, late and unanswered-past-window", () => {
    const m = communityMetrics([
      item("a", "complaint", 30), item("b", "complaint", 90),
      item("c", "question", null), item("d", "praise", 1000),
    ], now);
    expect(m.due).toBe(4);
    expect(m.inside).toBe(2);
    expect(m.missed).toBe(2);
    expect(m.missedIds).toEqual(["b", "c"]);
    expect(m.shareInside).toBe(0.5);
    expect(m.belowFloor).toBe(true);
    expect(m.medianMinutes).toBe(90);
    expect(m.p90Minutes).toBe(1000);
    expect(m.indicative).toBe(true);
  });
  it("leaves an item still inside its window as pending", () => {
    const m = communityMetrics([item("a", "complaint", null)], plus(30));
    expect(m.pending).toBe(1);
    expect(m.due).toBe(0);
    expect(m.shareInside).toBeNull();
  });
  it("ignores items received after now", () => {
    const m = communityMetrics([item("a", "complaint", 5)], plus(-10));
    expect(m.due).toBe(0);
  });
  it("uses the out-of-hours window", () => {
    const i = item("a", "complaint", 200, { outOfHours: true });
    expect(communityWindowFor(i)).toBe(240);
    expect(communityMetrics([i], now).inside).toBe(1);
  });
  it("acknowledgement stops the clock for praise only", () => {
    const ack = { at: plus(5), kind: "acknowledgement" as const };
    const c = item("c", "complaint", null, { firstReply: ack });
    const p = item("p", "praise", null, { firstReply: ack });
    expect(communityResponseMinutes(c)).toBeNull();
    expect(communityResponseMinutes(p)).toBe(5);
    expect(communityMetrics([c], now).missed).toBe(1);
  });
  it("is not indicative from 20 answered items", () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      item(`i${i}`, "question", i + 1));
    const m = communityMetrics(many, now);
    expect(m.indicative).toBe(false);
    expect(m.p90Minutes).toBe(18);
  });
  it("splits by class", () => {
    const by = communityMetricsByClass([item("a", "complaint", 30),
      item("b", "question", 500)], now);
    expect(by.complaint?.shareInside).toBe(1);
    expect(by.question?.shareInside).toBe(0);
  });
});

describe("records", () => {
  it("names a bad record", () => {
    expect(() => communityItems([{ id: "x" }])).toThrow(/record 0/);
  });
  it("accepts good ones and defaults out of hours", () => {
    const [i] = communityItems([{ id: "x", platform: "x", cls: "praise",
      receivedAt: T0 }]);
    expect(i!.outOfHours).toBe(false);
  });
});

describe("written figures are compared with computed", () => {
  const m = communityMetrics([item("a", "complaint", 30),
    item("b", "complaint", 90)], plus(600));
  it("passes figures that match", () => {
    expect(communityFigureProblems({ shareInsidePercent: 50, due: 2,
      missed: 1, medianMinutes: 60, p90Minutes: 90 }, m)).toEqual([]);
  });
  it("names each figure that differs", () => {
    const p = communityFigureProblems({ shareInsidePercent: 95,
      p90Minutes: 12, due: 2 }, m);
    expect(p.map((x) => x.figure)).toEqual(["shareInsidePercent",
      "p90Minutes"]);
    expect(communityFigureWords(p[0]!)).toContain("written 95");
  });
  it("flags a figure written where nothing can be computed", () => {
    const empty = communityMetrics([], plus(600));
    const p = communityFigureProblems({ medianMinutes: 5 }, empty);
    expect(communityFigureWords(p[0]!)).toContain("nothing to compute");
  });
});
