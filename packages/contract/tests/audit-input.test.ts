// An address or a figure is read for what it says, never a crash.
import { describe, expect, it } from "vitest";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { marketingSiteOwn } from "../src/marketing-site-address";
import {
  firstIssuePath, loadFixture, withPath,
} from "./marketing-fixture";

describe("a badly encoded address", () => {
  const site = "https://example.ae";
  it.each(["%E0%A4%A", "%zz", "a%2", "%C3"])(
    "is judged, not thrown: /%s", (tail) => {
      expect(marketingSiteOwn(`${site}/${tail}`, site, [])).toBe(true);
      expect(marketingSiteOwn(`${site}/${tail}`, null,
        [`${site}/menu`])).toBe(false);
    });
  it("still matches a link that holds it", () => {
    const link = `${site}/%zz`;
    expect(marketingSiteOwn(`${link}/more`, null, [link])).toBe(true);
  });
});

describe("a bridge total of amounts with decimals", () => {
  const good = loadFixture("marketing-strategy");
  const at = "body.budgetAndForecast.revenueBridge";
  const rows = (total: number) => ["pessimistic", "base", "optimistic"]
    .flatMap((scenario) => [["a", 0.1], ["b", 0.2], ["Total", total]]
      .map(([line, amount]) => ({ scenario, line, unit: "aed",
        amount })));
  const issue = (total: number) => firstIssuePath(MarketingStrategy,
    withPath(good, at, rows(total)));

  it("adds 0.1 and 0.2 to 0.3", () => {
    expect(issue(0.3)).toBe("");
  });
  it("still refuses a wrong total", () => {
    expect(issue(0.31)).toBe(at);
  });
});
