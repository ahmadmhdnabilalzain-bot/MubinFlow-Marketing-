// A trend watch's "rising" row holds the same bar as trendCall: two
// rules met from two different kinds of source (posts and strength are
// one kind).
import { describe, expect, it } from "vitest";
import { MarketingTrendWatch } from "../src";
import { loadFixture } from "./marketing-fixture";

const doc = (met?: string[]) => {
  const d = loadFixture("trend-watch") as any;
  const row = d.body.rising[0];
  if (met) row.met = met;
  else delete row.met;
  return d;
};

describe("a rising row", () => {
  it("passes with two kinds of source", () => {
    for (const met of [["search", "posts"], ["list", "strength"]]) {
      expect(MarketingTrendWatch.safeParse(doc(met)).success).toBe(true);
    }
  });
  it.each([[undefined], [["posts"]], [["posts", "strength"]],
    [["search", "search"]]])("is refused with %j", (met) => {
    expect(MarketingTrendWatch.safeParse(doc(met as string[])).success)
      .toBe(false);
  });
});
