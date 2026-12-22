import { describe, expect, it } from "vitest";
import { MarketingRequestRouting } from "../src/marketing-art-request-routing";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("request-routing");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingRequestRouting, withPath(good, p, v));

describe("request-routing", () => {
  it("accepts the pack's example", () => {
    const r = MarketingRequestRouting.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing recommendation", "body.recommendation", undefined],
    ["an option price that is a number", "body.options.0.price", 10500],
    ["an option date that is words", "body.options.1.date", "21 November"],
    ["a price that is not hours at the rate", "body.change.price",
      "12500.00"],
    ["hours counted in days", "body.change.hours",
      { value: 37.5, unit: "days" }],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "body.options" ? p : p === "body.change.hours"
      ? "body.change.hours.unit" : p;
    expect(path(p, value)).toBe(want);
  });
  it.each([
    ["one option only", "body.options",
      [{ offer: "x", price: "1.00", date: "2026-11-01" }]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  it("rejects an effect line that is neither value nor not known", () => {
    expect(path("body.effect.margin", "low")).toBe("body.effect.margin");
  });
  it("rejects a sign-off by someone else, at its path", () => {
    expect(path("envelope.signOff.by", "operations-manager"))
      .toBe("envelope.signOff.by");
  });
});
