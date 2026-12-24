// Owner rule 4wk: this period beside the previous one, the pacing
// watch and the report's causes. Fixture figures are invented.
import { describe, expect, it } from "vitest";
import {
  COMPARE_MIN_DAYS, marketingChangeTone, marketingChangeWords,
  marketingComparePeriods, marketingCorrectivePlan, marketingPeriodPacing,
  marketingPeriodReport, marketingSeasonsOver, marketingWeeklyPacingText,
  PACING_MARGIN,
} from "../../src/marketing";

const add = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`)
  + n * 86_400_000).toISOString().slice(0, 10);
/** Invented days: `n` days from `from`, each giving `reach`. */
const days = (from: string, n: number, reach: number) => Array.from({
  length: n }, (_, i) => ({ day: add(from, i), state: "read" as const,
  figures: { reach } }));

describe("this period beside the previous one", () => {
  const prev = days("2026-09-01", 30, 100);
  it("a fall is shown as a fall, never in a neutral tone", () => {
    const c = marketingComparePeriods([...prev, ...days("2026-10-01", 30,
      80)], "reach", "2026-10-30", 30);
    expect(c.direction).toBe("fell");
    expect(c.change).toBe(-600);
    expect(marketingChangeTone(c.direction)).toBe("warn");
    expect(marketingChangeWords(c)).toMatch(/^Down 600 \(20%\)/);
  });
  it("a rise is good and level is neutral", () => {
    const up = marketingComparePeriods([...prev, ...days("2026-10-01", 30,
      130)], "reach", "2026-10-30", 30);
    expect(up.direction).toBe("rose");
    expect(marketingChangeTone(up.direction)).toBe("accent");
    const lv = marketingComparePeriods([...prev, ...days("2026-10-01", 30,
      101)], "reach", "2026-10-30", 30);
    expect(lv.direction).toBe("level");
  });
  it("draws no comparison on too little data and names the minimum", () => {
    const c = marketingComparePeriods([...prev, ...days("2026-10-01", 5,
      50)], "reach", "2026-10-30", 30);
    expect(c.direction).toBe("not-compared");
    expect(c.change).toBeNull();
    expect(c.why).toContain(`at least ${COMPARE_MIN_DAYS} are needed`);
    const none = marketingComparePeriods(days("2026-10-01", 30, 80),
      "reach", "2026-10-30", 30);
    expect(none.why).toContain("the previous period has 0 days read");
  });
});

describe("the pacing watch", () => {
  const prev = days("2026-09-01", 30, 100);
  const pace = (reach: number) => marketingPeriodPacing([...prev,
    ...days("2026-10-01", 15, reach)], "reach", "2026-10-01", 30,
  "2026-10-15");
  it("is behind only beyond the margin, at the same day", () => {
    expect(PACING_MARGIN).toBe(0.15);
    expect(pace(90).state).toBe("on-pace");
    const b = pace(70);
    expect(b.state).toBe("behind");
    expect(b.behindBy).toBeCloseTo(0.3, 5);
    expect(b.why).toContain("At day 15");
  });
  it("is not judged on too few days", () => {
    const p = marketingPeriodPacing([...prev, ...days("2026-10-01", 2, 10)],
      "reach", "2026-10-01", 30, "2026-10-02");
    expect(p.state).toBe("not-judged");
  });
  const facts = { platform: "instagram", periodStart: "2026-10-01",
    length: 30, today: "2026-10-15", winningFormats: ["reel-15s"],
    losingFormats: ["carousel-5"], winnerPost: "p-7", adsCapLeft: 500 };
  it("adds corrective steps before the period ends, in plain words", () => {
    const r = marketingCorrectivePlan(pace(70), facts)!;
    expect(r.steps.map((s) => s.kind)).toEqual(["more-of-winning-format",
      "rework-losing-format", "boost-winner"]);
    expect(r.clientWords).toContain("30% behind");
    expect(r.clientWords).toContain("before the period ends");
  });
  it("tells the weekly message in the same words", () => {
    const r = marketingCorrectivePlan(pace(70), facts)!;
    expect(marketingWeeklyPacingText([r])).toBe(r.clientWords);
    expect(marketingWeeklyPacingText([])).toContain("on pace");
  });
  it("holds a boost when the ads cap is spent; adds none when late", () => {
    const r = marketingCorrectivePlan(pace(70), { ...facts,
      adsCapLeft: 0 })!;
    expect(r.steps.some((s) => s.kind === "boost-winner")).toBe(false);
    expect(r.held[0]).toContain("nothing is spent");
    expect(marketingCorrectivePlan(pace(70), { ...facts,
      today: "2026-10-30" })).toBeNull();
    expect(marketingCorrectivePlan(pace(95), facts)).toBeNull();
  });
});

describe("the report names seasons only when they apply", () => {
  it("names National Day for early December, summer for July", () => {
    const n = marketingSeasonsOver("2026-11-25", "2026-12-24");
    expect(n.map((s) => s.id)).toContain("national-day");
    expect(n.map((s) => s.id)).not.toContain("summer");
    expect(marketingSeasonsOver("2026-07-01", "2026-07-30")
      .map((s) => s.id)).toEqual(["summer"]);
    expect(marketingSeasonsOver("2026-10-01", "2026-10-30")).toEqual([]);
  });
  it("finds Ramadan and Eid on their dates", () => {
    const r = marketingSeasonsOver("2027-02-01", "2027-03-14");
    expect(r.map((s) => s.id)).toEqual(expect.arrayContaining(["ramadan",
      "eid"]));
  });
  it("marks Ramadan and Eid as estimates until announced", () => {
    const r = marketingSeasonsOver("2027-02-01", "2027-03-14");
    const by = (id: string) => r.find((s) => s.id === id)!;
    expect(by("ramadan").estimate).toBe(true);
    expect(by("eid").estimate).toBe(true);
    expect(marketingSeasonsOver("2026-07-01", "2026-07-30")[0]!.estimate)
      .toBe(false);
  });
  it("drops the mark once the UAE announcement is recorded", () => {
    const said = (event: "ramadan-start" | "eid-al-fitr", date: string) => ({
      country: "ae" as const, event, hijriYear: 1448, date,
      source: "invented announcement", announcedOn: "2027-02-07" });
    const r = marketingSeasonsOver("2027-02-01", "2027-03-14", [
      said("ramadan-start", "2027-02-08"),
      { ...said("eid-al-fitr", "2027-03-09"), announcedOn: "2027-03-08" }]);
    expect(r.filter((s) => s.id === "ramadan" || s.id === "eid")
      .map((s) => s.estimate)).toEqual([false, false]);
  });
  it("the report says a moving date is an estimate", () => {
    const c = marketingComparePeriods([...days("2027-01-01", 30, 100),
      ...days("2027-02-15", 30, 80)], "reach", "2027-03-16", 30);
    const [l] = marketingPeriodReport([{ platform: "instagram",
      compare: c }]);
    expect(l!.cause).toContain("an estimate until the official UAE "
      + "announcement");
  });
  const fell = marketingComparePeriods([...days("2026-09-01", 30, 100),
    ...days("2026-10-01", 30, 80)], "reach", "2026-10-30", 30);
  it("never invents a cause", () => {
    const [l] = marketingPeriodReport([{ platform: "instagram",
      compare: fell }]);
    expect(l!.cause).toBe("Cause: not known from our records; we do not "
      + "guess.");
  });
  it("uses a known fact and an applying season, nothing else", () => {
    const sum = marketingComparePeriods([...days("2026-06-01", 30, 100),
      ...days("2026-07-01", 30, 80)], "reach", "2026-07-30", 30);
    const [l] = marketingPeriodReport([{ platform: "instagram",
      compare: sum }], [{ figure: "reach",
      words: "the best post of last period was not repeated" }]);
    expect(l!.cause).toContain("the best post of last period");
    expect(l!.cause).toContain("the summer months");
    expect(l!.direction).toBe("fell");
  });
});
