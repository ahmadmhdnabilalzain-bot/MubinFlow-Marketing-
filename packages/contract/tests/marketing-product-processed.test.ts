import { describe, expect, it } from "vitest";
import {
  MarketingProcessedEvent, marketingLooksLikeCardNumber,
} from "../src/marketing-product-payments";
import { MarketingTopUp } from "../src/marketing-product-billing";
import { issuePath, product } from "./marketing-product-fixture";
import { withPath } from "./marketing-fixture";

const CARDS = ["4111111111111111", "4242424242424242",
  "5555555555554444", "378282246310005", "6011111111111117",
  "3530111333300000", "4000056655665556"];
const spaced = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1 ");
const dashed = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1-");

describe("card number in free text", () => {
  it.each(CARDS)("finds %s plain, spaced and dashed, in a sentence",
    (n) => {
      for (const t of [n, spaced(n), dashed(n), `pay with ${spaced(n)}.`]) {
        expect(marketingLooksLikeCardNumber(t)).toBe(true);
      }
    });
  it.each(["+971 50 123 4567", "00971501234567", "2026-12-06",
    "2026-12-06T09:00:00Z", "INV-2026-0001", "INV-2026-1234567890123",
    "Two more short videos", "4111111111111112", "12345678901",
    "order 1234567890 shipped", ""])("passes %s", (t) => {
    expect(marketingLooksLikeCardNumber(t)).toBe(false);
  });
  it("passes 10,000 random UUIDs, alone and in a sentence", () => {
    for (let i = 0; i < 10_000; i++) {
      const u = crypto.randomUUID();
      expect(marketingLooksLikeCardNumber(u), u).toBe(false);
      expect(marketingLooksLikeCardNumber(`ref ${u} ${u}`), u).toBe(false);
    }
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
