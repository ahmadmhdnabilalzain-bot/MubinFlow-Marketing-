// A change asked says where, what is wrong, what it must become, how
// and what stays (org/talk-content.json, kind "change"). A point without
// them is refused where it is written; an old stored one is still read.
import { describe, expect, it } from "vitest";
import {
  MarketingLedgerPoint, MarketingPoint, MarketingSignoffDecideInput,
  marketingPointWords,
} from "../src";

const change = { where: "headline, second line",
  wrong: "the price is wrong against the brief", becomes: "AED 90",
  how: "take the figure from the offer table", stays: "the headline" };
const point = { id: "p1", rule: "brief", kind: "note", ...change };

describe("a review point", () => {
  it("holds the five parts", () => {
    expect(MarketingPoint.safeParse(point).success).toBe(true);
  });
  it.each(Object.keys(change))("is refused without %s", (part) => {
    const got = MarketingPoint.safeParse({ ...point, [part]: undefined });
    expect(got.error?.issues[0]?.path).toEqual([part]);
  });
  it("is not cut at its aim", () => {
    const long = "the figure differs from the offer table. ".repeat(60);
    expect(MarketingPoint.parse({ ...point, becomes: long }).becomes)
      .toBe(long.trim());
  });
});

describe("a signer's return", () => {
  const input = (openItems: unknown[]) => ({ used: [],
    client: "c1", ref: { artifact: "copy-deliverable", version: 1 },
    kind: "sign-off", decision: "return", openItems });
  const item = { item: "the price", owner: "client" };
  it("is refused where an item says no change", () => {
    const got = MarketingSignoffDecideInput.safeParse(input([item]));
    expect(got.error?.issues.map((i) => i.path.join(".")))
      .toEqual(["openItems.0.change"]);
  });
});

describe("a kept point", () => {
  const old = { id: "s1-1", by: "account-manager", version: 1,
    wrong: "Fix the price.", rule: "the signer's return",
    kind: "blocking", state: "open" };
  it("has no `text`: it says what is wrong (5dg)", () => {
    const { wrong: _w, ...rest } = old;
    expect(MarketingLedgerPoint.safeParse({ ...rest, text: "Fix it." })
      .success).toBe(false);
    expect(MarketingLedgerPoint.safeParse({ ...old, text: "Fix it." })
      .success).toBe(false);
  });
  it("saying only what is wrong reads as that", () => {
    expect(MarketingLedgerPoint.parse(old)).toEqual(old);
    expect(marketingPointWords(MarketingLedgerPoint.parse(old)))
      .toBe("Fix the price.");
  });
  it("and a new one reads with every part", () => {
    const words = marketingPointWords(change);
    for (const v of Object.values(change)) expect(words).toContain(v);
  });
});
