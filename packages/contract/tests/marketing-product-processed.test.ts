import { describe, expect, it } from "vitest";
import {
  MarketingProcessedEvent, marketingHoldsCardNumber,
} from "../src/marketing-product-payments";
import { MarketingTopUp } from "../src/marketing-product-billing";
import { issuePath, product } from "./marketing-product-fixture";
import { withPath } from "./marketing-fixture";

describe("card number in free text", () => {
  it.each(["4111 1111 1111 1111", "4111-1111-1111-1111",
    "4111111111111111", "pay with 12345678901 please",
    "1 2 3 4 5 6 7 8 9 0 1"])("finds a run in %s", (t) => {
    expect(marketingHoldsCardNumber(t)).toBe(true);
  });
  it.each(["Two more short videos", "order 1234567890 shipped",
    "10 days 20 hours", ""])("passes %s", (t) => {
    expect(marketingHoldsCardNumber(t)).toBe(false);
  });
  it("refuses a top-up reason that holds one", () => {
    const t = withPath(product("top-up"), "reason", "4111 1111 1111 1111");
    expect(issuePath(MarketingTopUp, t)).toBe("reason");
  });
});

describe("processed event", () => {
  const ok = { id: "evt_1", client: "sample-cafe", providerRef: "pay_0001",
    kind: "charge.succeeded", effect: "none",
    processedAt: "2026-12-06T09:00:00Z" };
  it("accepts a whole record", () => {
    expect(issuePath(MarketingProcessedEvent, ok)).toBe(null);
  });
  it.each([
    ["an effect not known", "effect", "paid"],
    ["no event id", "id", undefined],
    ["a kind not known", "kind", "charge.paid"],
    ["no client", "client", undefined],
  ])("rejects %s", (_n, path, value) => {
    expect(issuePath(MarketingProcessedEvent,
      withPath(ok, path, value))).toBe(path);
  });
});
