import { describe, expect, it } from "vitest";
import { spendAlarms, spendFindings, spendWatch }
  from "../../src/marketing/spend-watch";
import { paceStanding } from "../../src/marketing/spend-watch-checks";
import { SPEND_RULES } from "../../src/marketing/spend-watch-types";
import type { SpendDay, SpendPlan }
  from "../../src/marketing/spend-watch-types";

const plan: SpendPlan = { campaignId: "c1", currency: "AED",
  totalBudget: 1000, startDate: "2026-03-01", endDate: "2026-03-10",
  dailyCap: 150, lifetimeCap: 1000 };
const day = (date: string, spend: number,
  conversions: number | null = 2): SpendDay => ({
  date, platform: "tiktok" as const, campaignId: "c1", campaignName: "Spring",
  spend, currency: "AED", impressions: 1000, clicks: 50, conversions });
const run = (n: number, spend: number, conv = 2) => Array.from(
  { length: n }, (_, i) => day(`2026-03-${String(i + 1).padStart(2, "0")}`,
    spend, conv));
const kinds = (rows: SpendDay[], today: string, p = plan) =>
  spendFindings([p], rows, today).map((f) => f.kind);

describe("pacing", () => {
  it("is on inside the margin", () => {
    expect(paceStanding(plan, run(5, 100), "2026-03-05", SPEND_RULES)
      ?.standing).toBe("on");
  });
  it("is ahead and behind outside it, with the figures", () => {
    expect(kinds(run(5, 140), "2026-03-05")).toContain("spend-pace");
    const f = spendFindings([plan], run(5, 40), "2026-03-05")
      .find((x) => x.kind === "spend-pace")!;
    expect(f.figures).toContain("behind: spent 200.00 AED, due 500.00");
  });
  it("skips a plan with no total budget or before it starts", () => {
    expect(kinds(run(5, 40), "2026-03-05",
      { ...plan, totalBudget: undefined })).not.toContain("spend-pace");
    expect(paceStanding(plan, [], "2026-02-20", SPEND_RULES)).toBeNull();
  });
});

describe("caps", () => {
  it("flags the worst day above the daily cap", () => {
    const rows = [day("2026-03-01", 100), day("2026-03-02", 180),
      day("2026-03-03", 160)];
    const f = spendFindings([plan], rows, "2026-03-03")
      .find((x) => x.kind === "spend-daily-cap")!;
    expect(f.figures).toContain("2 day(s)");
    expect(f.figures).toContain("worst 2026-03-02: 180.00");
  });
  it("is quiet at exactly the cap and flags above lifetime", () => {
    expect(kinds([day("2026-03-01", 150)], "2026-03-01"))
      .not.toContain("spend-daily-cap");
    const f = spendFindings([{ ...plan, dailyCap: undefined }],
      run(8, 130), "2026-03-08").find((x) => x.kind === "spend-lifetime-cap")!;
    expect(f.figures).toContain("over by 40.00");
  });
  it("sums without float drift", () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      day(`2026-03-${String(i + 1).padStart(2, "0")}`, 100.1));
    expect(kinds(rows, "2026-03-10", { ...plan, dailyCap: undefined }))
      .toContain("spend-lifetime-cap");
  });
});

describe("cost per result", () => {
  const base = run(5, 100, 5); // 20 per result
  it("flags a rise over baseline", () => {
    const rows = [...base, day("2026-03-06", 100, 2)]; // 50 per result
    const f = spendFindings([plan], rows, "2026-03-06")
      .find((x) => x.kind === "spend-cost-rise")!;
    expect(f.figures).toContain("50.00 AED on 2026-03-06 against baseline "
      + "20.00");
    expect(f.figures).toContain("rise 150%");
  });
  it("is quiet for a small rise or a thin baseline", () => {
    expect(kinds([...base, day("2026-03-06", 100, 4)], "2026-03-06"))
      .not.toContain("spend-cost-rise");
    expect(kinds([day("2026-03-01", 100, 1), day("2026-03-02", 100, 1)],
      "2026-03-02")).not.toContain("spend-cost-rise");
  });
});

describe("no conversions", () => {
  it("flags spend past the threshold since the last conversion", () => {
    const rows = [day("2026-03-01", 100, 3), day("2026-03-02", 300, 0),
      day("2026-03-03", 300, 0)];
    const f = spendFindings([plan], rows, "2026-03-03")
      .find((x) => x.kind === "spend-no-conversions")!;
    expect(f.figures).toContain("600.00 AED spent over 2 day(s)");
  });
  it("is quiet at the threshold", () => {
    expect(kinds([day("2026-03-01", 500, 0)], "2026-03-01"))
      .not.toContain("spend-no-conversions");
  });
});

describe("conversions not given", () => {
  it("is never read as zero", () => {
    const rows = [day("2026-03-01", 300, null), day("2026-03-02", 300, null)];
    expect(kinds(rows, "2026-03-02")).not.toContain("spend-no-conversions");
  });
  it("leaves unknown days out of the baseline and today", () => {
    const base = run(5, 100, 5);
    expect(kinds([...base, day("2026-03-06", 500, null)], "2026-03-06"))
      .not.toContain("spend-cost-rise");
    const mixed = [day("2026-03-00", 900, null), ...base,
      day("2026-03-06", 100, 2)].slice(1);
    expect(kinds([day("2026-02-28", 900, null), ...mixed], "2026-03-06"))
      .toContain("spend-cost-rise");
  });
});

describe("alarms", () => {
  const rows = [day("2026-03-01", 300, 0), day("2026-03-02", 300, 0)];
  it("has the alarm shape, with figures and an owner", () => {
    const [a] = spendWatch("acme-co", [plan], rows, "2026-03-02",
      "2026-03-02T08:00:00.000Z")
      .filter((x) => x.kind === "spend-no-conversions");
    expect(a).toMatchObject({ client: "acme-co", subject: "c1",
      owner: "performance-lead", raisedAt: "2026-03-02T08:00:00.000Z" });
    expect(a!.answerBy).toBe("2026-03-03T08:00:00.000Z");
    expect(a!.figures).toContain("Spring:");
    expect(a!.figures.length).toBeLessThanOrEqual(400);
  });
  it("raises once for a kind and subject", () => {
    const f = spendFindings([plan], rows, "2026-03-02");
    expect(spendAlarms("acme-co", f, "2026-03-02T08:00:00.000Z",
      ["spend-no-conversions/c1"]).map((x) => x.kind))
      .not.toContain("spend-no-conversions");
  });
  it("moves a weekend answer to Monday", () => {
    const [a] = spendAlarms("acme-co", spendFindings([plan], rows,
      "2026-03-02"), "2026-03-06T08:00:00.000Z");
    expect(a!.answerBy).toBe("2026-03-09T08:00:00.000Z");
  });
});
