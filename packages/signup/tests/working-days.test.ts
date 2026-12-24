// What a client is told before paying is true: a service is paid for
// only when it has both a price and working days (org/working-days.json).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  loadDaysTable, marketingDaysOf, marketingPayAsk, marketingPriceTableOf,
} from "../src";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..", "..", "org", "working-days.json");
const PRICES = marketingPriceTableOf({ website: "100.00",
  "organic-social-1": "100.00", "logo-identity": "100.00" });
const ask = (service: string, days = loadDaysTable(FILE),
  practice = false) => marketingPayAsk(
  { service, ...(service === "organic-social" ? { package: 1 } : {}) },
  { briefConfirmed: true, paymentsOn: true, prices: PRICES, days,
    practice });

describe("working days before payment", () => {
  it("holds the social days and no others", () => {
    const t = loadDaysTable(FILE);
    expect(marketingDaysOf(t, "organic-social"))
      .toEqual({ scriptApproval: 2, firstPost: 5 });
    for (const s of ["website", "logo-identity", "search-optimisation",
      "paid-social"]) expect(marketingDaysOf(t, s), s).toBeNull();
  });
  it("takes payment only with a price and days", () => {
    expect(ask("organic-social")).toMatchObject({ ok: true });
    const r = ask("website");
    expect(r).toMatchObject({ ok: false, code: "no-days" });
    expect(r.ok ? "" : r.message).toMatch(/cannot take this order yet/);
    expect(ask("organic-social", {})).toMatchObject({ code: "no-days" });
  });
  it("is still refused without a price, days or none", () => {
    expect(marketingPayAsk({ service: "organic-social", package: 1 },
      { briefConfirmed: true, paymentsOn: true, prices: {},
        days: loadDaysTable(FILE) })).toMatchObject({ code: "no-price" });
  });
  it("lets a practice order through", () => {
    expect(ask("website", {}, true)).toMatchObject({ ok: true });
  });
  it("reads a missing file as no days at all", () => {
    expect(loadDaysTable(FILE + ".gone")).toEqual({});
  });
});
