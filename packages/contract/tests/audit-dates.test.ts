// Dates and times are read as instants and in Gulf time (Asia/Dubai).
import { describe, expect, it } from "vitest";
import { MarketingCampaignSpec } from "../src/marketing-product-campaign";
import {
  MarketingInvoiceNumber,
} from "../src/marketing-product-invoice-number";
import { withPath } from "./marketing-fixture";
import { issuePath, product } from "./marketing-product-fixture";

describe("the invoice year is the Gulf year of issue", () => {
  const good = product("invoice-number");
  const at = (year: number, issuedAt: string) => MarketingInvoiceNumber
    .safeParse({ ...good, year, issuedAt }).success;

  it.each([
    [2027, "2026-12-31T20:00:00Z"],
    [2027, "2026-12-31T23:59:59.999Z"],
    [2026, "2026-12-31T19:59:59Z"],
  ])("accepts year %i for %s", (year, issuedAt) => {
    expect(at(year, issuedAt)).toBe(true);
  });
  it("refuses the old year once it is the new year in Dubai", () => {
    expect(at(2026, "2026-12-31T20:00:00Z")).toBe(false);
  });
});

describe("a campaign ends after it starts, as instants", () => {
  const good = product("campaign-spec");
  const run = (start: string, end: string) => issuePath(
    MarketingCampaignSpec,
    withPath(good, "common.schedule", { start, end }));

  it("accepts an end half a second after the start", () => {
    expect(run("2026-12-01T10:00:00Z", "2026-12-01T10:00:00.500Z"))
      .toBe(null);
  });
  it("refuses an end half a second before the start", () => {
    expect(run("2026-12-01T10:00:00.500Z", "2026-12-01T10:00:00Z"))
      .toBe("common.schedule.end");
  });
});
