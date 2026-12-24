// A "rising" row of a trend watch must be one `trendCall` would call so.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MarketingTrendWatch } from "@payroll/contract";
import { trendCall } from "../src/marketing/trend-call";
import type { TrendRuleName } from "../src/marketing/trend-rules";

const fixture = JSON.parse(readFileSync(new URL(
  "../../contract/tests/fixtures/marketing/trend-watch.json",
  import.meta.url), "utf8"));
const KIND = { search: "search", posts: "posts", strength: "posts",
  list: "list" } as const;
const NAMES = Object.keys(KIND) as TrendRuleName[];

describe("rising rows and trendCall", () => {
  const sets = [...Array(16).keys()].map((m) =>
    NAMES.filter((_, i) => m & (1 << i)));
  it.each(sets.map((s) => [s.join(", ") || "none", s] as const))(
    "rules met: %s", (rulesMet, set) => {
      const doc = structuredClone(fixture);
      doc.body.rising[0].rulesMet = rulesMet;
      const call = trendCall({ rules: set.map((rule) => ({ rule,
        kind: KIND[rule], state: "met", figures: {}, note: "met" })) });
      expect(MarketingTrendWatch.safeParse(doc).success)
        .toBe(call.call === "rising");
    });
});
