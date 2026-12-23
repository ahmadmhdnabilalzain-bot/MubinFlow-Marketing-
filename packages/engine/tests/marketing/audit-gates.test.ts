import { describe, expect, it } from "vitest";
import { marketingPreflightTermsCheck }
  from "../../src/marketing/preflight-terms";
import { marketingPreflightRun } from "../../src/marketing/preflight";
import { marketingPreflightText }
  from "../../src/marketing/preflight-common";
import { marketingBriefReview } from "../../src/marketing/brief-review";
import { marketingRevisionCheck }
  from "../../src/marketing/service-rules";
import { spendWithinMonthly } from "../../src/marketing/spend-watch";

const today = "2026-12-20";

describe("a delivery range is read by its slowest and fastest", () => {
  const terms = [{ kind: "delivery", text: "5 working days",
    source: "site", recordedOn: "2026-12-01", deliveryDays: 5 }];
  it.each(["Delivery within 1-2 days", "Delivery in 1 – 2 business days",
    "Delivery in 1 to 2 days"])("holds %s against 5 days", (t) => {
    const f = marketingPreflightTermsCheck(marketingPreflightText(t),
      today, terms, ["delivery"]);
    expect(f.map((x) => x.rule)).toEqual(["promise-beyond-terms"]);
  });
});

describe("the pre-flight run", () => {
  it.each(["claims", "policy"])(
    "reads the piece's own words whatever %s says", (gate) => {
      const text = gate === "claims" ? "The best coffee" : "Vodka night";
      const r = marketingPreflightRun({ kind: "post", text, today,
        [gate]: { text: "New beans" } });
      expect(r.ok && r.outcome).toBe("hold");
    });
});

describe("a budget the client wrote figure first", () => {
  const read = (stated: string, value: unknown) => marketingBriefReview({
    cameBy: "self-serve", stated, observed: "",
    body: { budget: { mediaMonthly: value } } });
  it.each(["About 5,000 AED a month", "5000 dirhams monthly",
    "الميزانية ٥٠٠٠ درهم"])("sources the figure from %s", (t) => {
    expect(read(t, "5000.00").ok).toBe(true);
  });
});

describe("revision feedback that only contains a vague word", () => {
  const check = (change: string) => marketingRevisionCheck({
    points: [{ target: "post-1", change }], delivered: ["post-1"],
    roundsLeft: 2 }).verdict;
  it("starts when the word is part of another", () => {
    expect(check("Say freshly baked in the headline")).toBe("start");
    expect(check("Show the Wowza bar in blue")).toBe("start");
    expect(check("Make it look fresh please")).toBe("clarify");
  });
});

describe("the client's own monthly figure", () => {
  const row = (spend: number) => [{ date: "2026-12-05", spend }] as never;
  it("refuses an amount that is not a number", () => {
    expect(spendWithinMonthly(1000, "2026-12", [], Number.NaN).ok)
      .toBe(false);
    expect(spendWithinMonthly(1000, "2026-12", row(Number.NaN), 1).ok)
      .toBe(false);
  });
});
