import { describe, expect, it } from "vitest";
import { marketingOptionFigures } from "../../src/marketing/option-figures";
import { marketingRateScaled } from "../../src/marketing/plan-size";
import { RATE, TABLE } from "./e6-kit";

const rate = marketingRateScaled(RATE)!;
const lines = [{ kind: "image", presents: "picture-post", perWeek: 3 },
  { kind: "short-video", presents: "reel", lengthSeconds: 15,
    perWeek: 2 }];
const input = (extra = {}, table: typeof TABLE = TABLE) => ({ table,
  multiplier: 5, rate, lines, services: [] as string[], boostingFils: 0,
  ...extra });
const withAccount = (micros: number) => ({ ...TABLE, account: {
  name: "A month of account work", typicalCost: micros, asOf: "2026-12-07",
  source: "test", parts: [{ part: "agents" as const, micros,
    basis: "measured" as const, asOf: "2026-12-07", source: "test",
    measured: { count: 2, lowest: micros, highest: micros,
      runs: "test" } }] } });

describe("the figures of an option", () => {
  it("prices each line at five times its cost, up to the dirham", () => {
    const f = marketingOptionFigures(input())!;
    expect(f.lines.map((l) => l.monthlyCount)).toEqual([12, 8]);
    for (const l of f.lines) {
      expect(l.priceEachFils % 100).toBe(0);
      expect(l.monthFils).toBe(l.priceEachFils * l.monthlyCount);
    }
    expect(f.contentFils).toBe(f.lines[0]!.monthFils + f.lines[1]!.monthFils);
    expect(f.totalFils).toBe(f.contentFils);
  });
  it("adds each category and the boosting sum to the total", () => {
    const f = marketingOptionFigures(input({ boostingFils: 40_000 }))!;
    expect(f.categories).toHaveLength(2);
    expect(f.categories[1]).toMatchObject({ presents: "reel",
      lengthSeconds: 15, monthlyCount: 8 });
    expect(f.totalFils).toBe(f.contentFils + 40_000);
  });
  it("spreads the account month over the lines by their own cost", () => {
    const a = marketingOptionFigures(input())!;
    const b = marketingOptionFigures(input({}, withAccount(2_000_000)))!;
    const shares = b.lines.map((l) => l.shareMicros);
    expect(shares[0]! + shares[1]!).toBe(2_000_000);
    expect(shares[1]!).toBeGreaterThan(shares[0]!);
    expect(b.costMicros).toBe(a.costMicros + 2_000_000);
    expect(b.contentFils).toBeGreaterThan(a.contentFils);
  });
  it("carries no price for a kind or a service the table lacks", () => {
    expect(marketingOptionFigures(input({ lines: [{ kind: "text",
      presents: "reel", perWeek: 1 }] }))).toBeNull();
    expect(marketingOptionFigures(input({ services: ["nope"] })))
      .toBeNull();
  });
});
