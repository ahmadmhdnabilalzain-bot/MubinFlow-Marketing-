import { describe, expect, it } from "vitest";
import {
  MarketingInvoiceNumber,
  marketingInvoiceNumberParse,
  marketingInvoiceNumberShown,
} from "../src/marketing-product-invoice-number";
import { checkRecord } from "./marketing-product-fixture";

describe("invoice number record", () => {
  checkRecord("invoice-number", MarketingInvoiceNumber, [
    ["a number of zero", "number", 0],
    ["a number that is a float", "number", 4.5],
    ["a number that is words", "number", "forty-two"],
    ["a negative number", "number", -1],
    ["no issuer", "issuer", undefined],
    ["an issuer that is not a slug", "issuer", "Operator Own"],
    ["a year that is words", "year", "2026"],
    ["a year of 1999", "year", 1999],
    ["a year other than the year issued", "year", 2025],
    ["no charge", "charge", undefined],
    ["a charge that is not an id", "charge", "c1"],
    ["no client", "client", undefined],
    ["no time issued", "issuedAt", undefined],
  ]);
});

describe("invoice number shown and parsed", () => {
  const samples = [
    { issuer: "operator-own", year: 2026, number: 1 },
    { issuer: "operator-own", year: 2026, number: 42 },
    { issuer: "operator-own", year: 2027, number: 99999 },
    { issuer: "operator-own", year: 2027, number: 100000 },
    { issuer: "ab", year: 2030, number: 123456789 },
    { issuer: "a1-b2-c3", year: 2026, number: 7 },
    { issuer: "x-2026-y", year: 2026, number: 7 },
  ];
  it("shows the issuer, the year and a five-digit running number", () => {
    expect(marketingInvoiceNumberShown(samples[1] as any))
      .toBe("INV-operator-own-2026-00042");
    expect(marketingInvoiceNumberShown(samples[3] as any))
      .toBe("INV-operator-own-2027-100000");
  });
  it.each(samples)("parses what it shows: %j", (s) => {
    expect(marketingInvoiceNumberParse(marketingInvoiceNumberShown(s)))
      .toEqual(s);
  });
  it("shows the same text for the same number, and another for another",
    () => {
      const a = marketingInvoiceNumberShown(samples[0] as any);
      expect(a).toBe(marketingInvoiceNumberShown(samples[0] as any));
      expect(a).not.toBe(marketingInvoiceNumberShown(samples[1] as any));
    });
  it.each([
    "", "INV-2026-00042", "inv-operator-own-2026-00042",
    "INV-operator-own-26-00042", "INV-operator-own-2026-42",
    "INV-operator-own-2026-00000", "INV-operator-own-2026-abcde",
    "INV-Operator-2026-00042", "INV-operator-own-2026-00042 ",
    "INV-a-2026-00042", "INV--2026-00042",
  ])("refuses %j", (s) => {
    expect(marketingInvoiceNumberParse(s)).toBe(null);
  });
  it("refuses a running number too large to hold exactly", () => {
    expect(marketingInvoiceNumberParse("INV-op-2026-99999999999999999999"))
      .toBe(null);
  });
  it("agrees with the record: a shown number is for one record", () => {
    const shown = marketingInvoiceNumberShown(
      { issuer: "operator-own", year: 2026, number: 42 });
    const parsed = marketingInvoiceNumberParse(shown);
    expect(MarketingInvoiceNumber.safeParse({ ...parsed,
      charge: "00000000-0000-4000-8000-000000000002",
      client: "sample-cafe", issuedAt: "2026-12-06T09:00:00Z" }).success)
      .toBe(true);
  });
});
