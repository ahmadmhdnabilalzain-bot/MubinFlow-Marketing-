import { describe, expect, it } from "vitest";
import {
  MarketingTargetRow, type MarketingPublishedFigures,
} from "@payroll/contract";
import {
  projectTargets, targetDay, targetLine, targetPublished, targetStanding,
  type ProjectionInput, type Ranged,
} from "../../src/marketing";

// A made-up client: 28 days of readings, two tiers.
const own = (note: string) => ({ kind: "own-reading" as const, note });
const read = "account reading, 28 days to 2026-12-01, scaled to 30";
const table: MarketingPublishedFigures = { version: 1,
  updatedOn: "2026-12-01", rows: [{ measure: "cost for a thousand reached",
    platform: "instagram", low: 12, high: 20, unit: "aed",
    address: "https://example.com/rates", readOn: "2026-12-01",
    validDays: 90, note: "a made-up rate page" }] };
const cost = targetPublished(table, "cost for a thousand reached",
  "instagram", "2026-12-06");

const tier = (img: number, vid: number, aed: number,
  over: Partial<ProjectionInput> = {}): ProjectionInput => ({
  platform: "instagram",
  postsPerWeek: [{ kind: "image", perWeek: img },
    { kind: "short-video", perWeek: vid }],
  reachPerPost: {
    image: { low: 400, high: 900, source: own("own images, 28 days") },
    "short-video": { low: 900, high: 2400,
      source: own("own films, 28 days") } },
  boostingAed: aed, costPerThousand: cost,
  visitRatio: { low: 0.02, high: 0.035, source: own("visits over reach") },
  baselines: { unpaidReach: { value: 6000, spanDays: 28, reading: read },
    visits: { value: 140, spanDays: 28, reading: read } },
  readBy: "the analyst, weekly", ...over,
});

describe("projection: arithmetic with its inputs", () => {
  const lean = projectTargets(tier(2, 1, 500));
  const big = projectTargets(tier(3, 2, 1500));
  const row = (p: typeof lean, m: string) =>
    p.rows.find((r) => r.measure === m)!;

  it("gives unpaid reach by posts a week and reach of one post", () => {
    // 2 images * 30/7 * 400 + 1 film * 30/7 * 900 = 3428.57 + 3857.14
    expect(row(lean, "unpaid reach").low.d30).toBe(7286);
    // the best: 2 * 30/7 * 900 + 1 * 30/7 * 2400 = 18000
    expect(row(lean, "unpaid reach").high.d30).toBe(18000);
  });
  it("gives paid reach from the sum and the cost of a thousand", () => {
    expect(row(lean, "paid reach").low.d30).toBe(25000);
    expect(row(lean, "paid reach").high.d30).toBe(41667);
  });
  it("gives visits from reach by the client's own ratio, in parts", () => {
    const v = row(lean, "profile visits");
    expect(v.low.d30).toBe(Math.round((7285.71 + 25000) * 0.02));
    expect(v.paidPart?.low.d30).toBe(500);
    expect(v.unpaidPart?.low.d30).toBe(146);
  });
  it("reaches further with a larger sum", () => {
    expect(row(big, "paid reach").low.d30)
      .toBeGreaterThan(row(lean, "paid reach").low.d30);
    expect(row(big, "profile visits").high.d90)
      .toBeGreaterThan(row(lean, "profile visits").high.d90);
  });
  it("shows every input with its source", () => {
    const w = lean.workings.find((x) => x.measure === "paid reach")!;
    expect(w.inputs.map((i) => i.name)).toContain(
      "AED for a thousand people reached");
    expect(w.inputs.at(-1)?.source).toContain("https://example.com/rates");
    expect(row(lean, "paid reach").basis).toContain("read 2026-12-01");
  });
  it("compounds a sourced monthly gain, and holds flat without", () => {
    const g = projectTargets(tier(2, 1, 500, { monthlyGain: { low: 0.1,
      high: 0.1, source: own("the leaders' median") } }));
    expect(row(g, "unpaid reach").low.d90)
      .toBe(Math.round(7285.714 * 1.21));
    expect(row(lean, "unpaid reach").low.d90).toBe(7286);
  });
  it("says 'no basis yet' and writes no number without a source", () => {
    const p = projectTargets(tier(2, 1, 500, { costPerThousand: undefined }));
    expect(p.rows.map((r) => r.measure)).toEqual(["unpaid reach"]);
    expect(p.noBasisYet.map((o) => o.measure))
      .toEqual(["paid reach", "profile visits"]);
    expect(p.noBasisYet[0]?.says).toBe("no basis yet");
  });
  it("refuses a stale published figure like a price table", () => {
    expect(targetPublished(table, "cost for a thousand reached",
      "instagram", "2027-03-15")).toBeUndefined();
  });
  it("refuses a range that is out of order or has no source", () => {
    const bad: Ranged = { low: 9, high: 2, source: own("x") };
    const p = projectTargets(tier(2, 1, 500, { visitRatio: bad }));
    expect(p.noBasisYet.map((o) => o.measure)).toEqual(["profile visits"]);
  });
  it("says 'no reading yet' for a baseline not read", () => {
    const p = projectTargets(tier(2, 1, 0, { baselines: {} }));
    expect(p.rows[0]?.baseline).toEqual({
      noReading: "no reading yet: the first reading is the baseline" });
  });
});

describe("a target row is refused", () => {
  const good = projectTargets(tier(2, 1, 500)).rows[0]!;
  const bad = (edit: (r: any) => void) => {
    const r: any = structuredClone(good);
    edit(r);
    return MarketingTargetRow.safeParse(r).success;
  };
  it.each([
    ["no basis", (r: any) => { delete r.basis; }],
    ["an empty basis", (r: any) => { r.basis = " "; }],
    ["no baseline", (r: any) => { delete r.baseline; }],
    ["a baseline that is neither", (r: any) => { r.baseline = {}; }],
    ["low above high", (r: any) => { r.low.d60 = r.high.d60 + 1; }],
    ["a guarantee", (r: any) => { r.basis = "We guarantee this."; }],
    ["a promise in words", (r: any) => { r.basis = "It will double."; }],
    ["one part only", (r: any) => { r.paidPart = r.low && {
      low: r.low, high: r.high }; }],
  ])("with %s", (_n, edit) => {
    expect(bad(edit)).toBe(false);
  });
  it("accepts the row as projected", () => {
    expect(MarketingTargetRow.safeParse(good).success).toBe(true);
  });
});

describe("standing on day 14", () => {
  const row = MarketingTargetRow.parse({ ...projectTargets(
    tier(2, 1, 500)).rows[0]!, baseline: { value: 6000, spanDays: 28,
    reading: read }, low: { d30: 7500, d60: 9000, d90: 10500 },
    high: { d30: 9000, d60: 11000, d90: 13000 } });

  it("draws a straight line from the baseline to low", () => {
    expect(targetLine(6000, row.low, 0)).toBe(6000);
    expect(targetLine(6000, row.low, 15)).toBe(6750);
    expect(targetLine(6000, row.low, 45)).toBe(8250);
    expect(targetLine(6000, row.low, 200)).toBe(10500);
  });
  it("is behind by the stated amount on day 14", () => {
    const s = targetStanding(row, targetDay("2026-12-01", "2026-12-15"),
      6500);
    // the line to low on day 14: 6000 + 1500 * 14 / 30 = 6700
    expect(s).toMatchObject({ state: "behind", day: 14,
      expectedLow: 6700, shortfall: 200, unit: "count" });
  });
  it("is on course between the two lines, ahead at the high line", () => {
    expect(targetStanding(row, 14, 6700).state).toBe("on-course");
    expect(targetStanding(row, 14, 7400).state).toBe("ahead");
  });
  it("judges nothing without a baseline or a usable reading", () => {
    const none = { ...row, baseline: { noReading:
      "no reading yet: the first reading is the baseline" as const } };
    expect(targetStanding(none, 14, 6700).state).toBe("not-judged");
    expect(targetStanding(row, -1, 6700).state).toBe("not-judged");
    expect(targetStanding(row, 14, Number.NaN).state).toBe("not-judged");
  });
});
