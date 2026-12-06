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
const group = (n: string, sep: string) => n.replace(/(\d{4})(?=\d)/g,
  `$1${sep}`);
const SEPS = [" ", "-", "  ", " - ", ".", "/", "_", ",", ", ", "    ",
  "     ", " \u2013 ", "\u2014", "\u2212", "\u060c", "\u00b7", "\t",
  "\n", "\r\n", "\u00a0", "\u2009", "\u202f", " - - ", "        "];
const HIDE = ["\u200b", "\u200c", "\u200d", "\ufeff", "\u00ad",
  "\u2060", "\u200e", "\u200f", "\ufe0f", "\u0301", "\u202a"];
const wide = (n: string) => n.replace(/\d/g,
  (d) => String.fromCharCode(0xff10 + Number(d)));
const arabic = (n: string) => n.replace(/\d/g,
  (d) => String.fromCharCode(0x660 + Number(d)));
const persian = (n: string) => n.replace(/\d/g,
  (d) => String.fromCharCode(0x6f0 + Number(d)));

describe("card number in free text", () => {
  it.each(CARDS)("finds %s plain, with every separator, in a sentence",
    (n) => {
      expect(marketingLooksLikeCardNumber(n)).toBe(true);
      for (const sep of SEPS) {
        const t = group(n, sep);
        expect(marketingLooksLikeCardNumber(t), t).toBe(true);
        expect(marketingLooksLikeCardNumber(`pay with ${t}.`), t)
          .toBe(true);
      }
    });
  it.each(CARDS)("finds %s in other digits, with other digits around it",
    (n) => {
      const sp = group(n, " ");
      for (const t of [`on 2026-12-06 ${sp}`, `ref 12 ${n}`,
        `${sp} 2026`, `${sp} 2026-12-06`, `No 7 / ${sp} / 9`,
        `${n}12345`.replace(/^/, "")]) {
        expect(marketingLooksLikeCardNumber(t), t).toBe(true);
      }
    });
  it.each(CARDS)("finds %s in full-width, Arabic-Indic and Persian digits",
    (n) => {
      for (const f of [wide, arabic, persian]) {
        expect(marketingLooksLikeCardNumber(f(n))).toBe(true);
        expect(marketingLooksLikeCardNumber(group(f(n), " "))).toBe(true);
      }
    });
  it.each(CARDS)("finds %s with invisible characters between digits",
    (n) => {
      for (const h of HIDE) {
        const t = n.split("").join(h);
        expect(marketingLooksLikeCardNumber(t), JSON.stringify(h))
          .toBe(true);
        expect(marketingLooksLikeCardNumber(group(n, `${h} `)),
          JSON.stringify(h)).toBe(true);
        expect(marketingLooksLikeCardNumber(group(n, ` ${h}`)),
          JSON.stringify(h)).toBe(true);
      }
    });
  it.each(CARDS)("finds %s in digits of other scripts", (n) => {
    const fonts = [0x0966, 0x09e6, 0x0e50, 0x1d7ce, 0x1d7d8, 0x1d7e2,
      0x1d7ec, 0x1d7f6, 0xff10, 0x0660, 0x06f0, 0x2080];
    for (const base of fonts) {
      const t = group(n.replace(/\d/g, (d) =>
        String.fromCodePoint(base + Number(d))), " ");
      expect(marketingLooksLikeCardNumber(t), base.toString(16)).toBe(true);
    }
  });
  it("finds a window inside one long group of digits", () => {
    expect(marketingLooksLikeCardNumber(`99${CARDS[0]}99`)).toBe(true);
    expect(marketingLooksLikeCardNumber(`12345${CARDS[1]}`)).toBe(true);
  });
  it.each(["+971 50 123 4567", "2026-12-06", "2026-12-06T09:00:00Z",
    "INV-2026-0001", "Two more short videos", "4111111111111112",
    "12345678901", "order 1234567890 shipped", "10 20 30 40 50 60", "",
    "call 04 123 4567 or 050 987 6543", "AED 1,234,567.89",
    "order 123456789012", "order 1234 5678 9012", "ORD-2026-000123456",
    "INV-operator-own-2026-00042", "tel +971 4 123 4567 ext 12",
    "01/02/2026 10:30", "1 2 3 4 5 6 7 8 9 0 1 2"])("passes %s", (t) => {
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
    const t = withPath(product("top-up"), "reason",
      "on 2026-12-06 4111 1111 1111 1111");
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
