// Mention and citation rates over runs, per language. The sold line
// "weekly rank and AI-answer analysis" holds this; nothing calls it yet.
import { describe, expect, it } from "vitest";
import { marketingAiRates, marketingAiTrend } from "../../src/marketing";
import type { MarketingAiRecord } from "../../src/marketing";


const rec = (date: string, i: number, lang: "en" | "ar",
  named: boolean, own = false): MarketingAiRecord => ({
  promptId: `${lang}-${i}`, language: lang, product: "p", run: 1, date,
  read: { named, position: named ? 1 : null, brandsNamed: named ? 1 : 0,
    competitors: [], ownCited: own,
    sources: own ? [{ url: "https://sahaab.example/a",
      domain: "sahaab.example", own: true }] : [] },
});

describe("rates and trend", () => {
  it("reports each language apart, with counts and plain words", () => {
    const rs = [...Array.from({ length: 10 }, (_, i) =>
      rec("2026-12-10", i, "en", i < 6, i < 2)),
    ...Array.from({ length: 10 }, (_, i) =>
      rec("2026-12-10", i, "ar", false))];
    const [ar, en] = marketingAiRates(rs);
    expect(en).toMatchObject({ language: "en", named: 6,
      mentionRate: 0.6, citationRate: 0.2, meanPosition: 1 });
    expect(ar!.line).toContain("not named in 10 of 10");
    expect(ar!.mentionRate).toBe(0);
  });
  it("says nothing when no answer came back", () => {
    const [r] = marketingAiRates([{ promptId: "a", language: "en",
      product: "p", run: 1, date: "2026-12-10", failed: "x" }]);
    expect(r).toMatchObject({ answers: 0, mentionRate: null });
    expect(r!.line).toContain("nothing can be said");
  });
  it("finds a rise, a fall and a flat change over runs", () => {
    const set = (d: string, k: number) => Array.from({ length: 10 },
      (_, i) => rec(d, i, "en", i < k));
    const up = marketingAiTrend([...set("2026-11-01", 2),
      ...set("2026-12-01", 6)]);
    expect(up[0]).toMatchObject({ direction: "up", change: 0.4 });
    const down = marketingAiTrend([...set("2026-12-01", 2),
      ...set("2026-11-01", 6)]);
    expect(down[0]).toMatchObject({ direction: "down", change: -0.4 });
    const flat = marketingAiTrend([...set("2026-11-01", 5),
      ...set("2026-12-01", 5)]);
    expect(flat[0]!.direction).toBe("flat");
  });
  it("refuses to call a trend from one run or a thin one", () => {
    const one = marketingAiTrend(Array.from({ length: 10 }, (_, i) =>
      rec("2026-11-01", i, "en", true)));
    expect(one[0]).toMatchObject({ direction: "not-enough-data",
      change: null });
    const thin = marketingAiTrend([
      ...Array.from({ length: 10 }, (_, i) =>
        rec("2026-11-01", i, "en", true)),
      ...Array.from({ length: 3 }, (_, i) =>
        rec("2026-12-01", i, "en", false))]);
    expect(thin[0]!.direction).toBe("not-enough-data");
  });
});
