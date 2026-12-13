import { describe, expect, it } from "vitest";
import {
  marketingCardNumberSpans as spans, marketingLooksLikeCardNumber as looks,
} from "../src/marketing-product-card";
import { guard } from "./support/speed";

const CARDS = ["4111111111111111", "4242424242424242",
  "5555555555554444", "378282246310005", "6011111111111117"];
const SEPS = [" ", "-", "  ", " - ", ".", "/", "_", ", ", "    ",
  " – ", "−", "،", "·", "\t"];
const group = (n: string, sep: string) => n.replace(/(\d{4})(?=\d)/g,
  `$1${sep}`);
const both = ["note", "document"] as const;

describe("card number spans", () => {
  it.each(CARDS)("cover exactly the digits and separators of %s", (n) => {
    for (const mode of both) {
      for (const sep of SEPS) {
        const t = group(n, sep);
        const text = `pay with ${t}. Thanks`;
        const [s, ...rest] = spans(text, { mode });
        expect(rest).toEqual([]);
        expect(text.slice(s!.start, s!.end), JSON.stringify(t)).toBe(t);
      }
    }
  });
  it("gives no span when the boolean says no, and agrees otherwise", () => {
    for (const t of ["", "2026-12-06", "INV-2026-0001", "4111111111111112",
      "4111 1111 1111 1111", "x 5555-5555-5555-4444 y"]) {
      for (const mode of both) {
        expect(looks(t, { mode })).toBe(spans(t, { mode }).length > 0);
      }
    }
    expect(looks("4111 1111 1111 1111")).toBe(true);
  });
  it("finds two numbers apart", () => {
    const t = "4111111111111111 and then 5555555555554444";
    const r = spans(t);
    expect(r.map((s) => t.slice(s.start, s.end)))
      .toEqual(["4111111111111111", "5555555555554444"]);
  });
  it("finds a window in one long group of digits", () => {
    const t = `id 99${CARDS[0]}99 end`;
    const [s] = spans(t);
    expect(t.slice(s!.start, s!.end).length).toBeGreaterThanOrEqual(13);
    expect(t.slice(s!.start, s!.end).length).toBeLessThanOrEqual(19);
  });
});

describe("document mode", () => {
  const row = "| Price list | 4111 | 1111 | 1111 | 1111 | AED 10 |";
  const lines = `4111${"\n".repeat(9)}1111${"\n".repeat(10)}1111\n1111`;
  it("finds a number split by table bars and by line breaks", () => {
    for (const t of [row, lines, "4111 [ 1111 ]   1111      1111"]) {
      expect(looks(t, { mode: "document" }), t).toBe(true);
    }
  });
  it("does not in the default mode", () => {
    for (const t of [row, lines, "4111 [ 1111 ]   1111      1111"]) {
      expect(looks(t), t).toBe(false);
    }
  });
  it("spans the table cells and not the words around", () => {
    const [s] = spans(row, { mode: "document" });
    expect(row.slice(s!.start, s!.end))
      .toBe("4111 | 1111 | 1111 | 1111");
  });
  it("still does not join across letters or a long gap", () => {
    expect(looks("4111 ab 1111 1111 1111", { mode: "document" })).toBe(false);
    expect(looks(`4111${" ".repeat(13)}1111 1111 1111`,
      { mode: "document" })).toBe(false);
  });
});

describe("offsets in the original after folding", () => {
  it("are right for full-width digits", () => {
    const wide = (n: string) => n.replace(/\d/g,
      (d) => String.fromCharCode(0xff10 + Number(d)));
    const t = `a ${wide("4111111111111111")} b`;
    const [s] = spans(t);
    expect(t.slice(s!.start, s!.end)).toBe(wide("4111111111111111"));
  });
  it("are right after a ligature and a circled number lengthen the text",
    () => {
      const t = "ﬁ ①② pay 4111 1111 1111 1111 ﬂ end";
      const [s] = spans(t);
      expect(t.slice(s!.start, s!.end)).toBe("4111 1111 1111 1111");
    });
  it("are right with digits from outside the basic plane", () => {
    const t = "\u{1d7d8}\u{1d7d9} x 4111 1111 1111 1111";
    const [s] = spans(t);
    expect(t.slice(s!.start, s!.end)).toBe("4111 1111 1111 1111");
  });
  it("are right with invisible characters between digits", () => {
    const t = "n 4​111 1111­ 1111 1111 z";
    const [s] = spans(t);
    expect(t.slice(s!.start, s!.end)).toBe("4​111 1111­ 1111 1111");
  });
  it("are right when an id in UUID shape comes first", () => {
    const u = "0a0b0c0d-0000-4000-8000-00000000000a";
    const t = `${u} 4111 1111 1111 1111`;
    const [s] = spans(t);
    expect(t.slice(s!.start, s!.end)).toBe("4111 1111 1111 1111");
  });
});

describe("no false refusals, in both modes", () => {
  it.each(["+971 50 123 4567", "2026-12-06", "2026-12-06T09:00:00Z",
    "INV-2026-0001", "Two more short videos", "4111111111111112",
    "12345678901", "order 1234567890 shipped", "10 20 30 40 50 60", "",
    "call 04 123 4567 or 050 987 6543", "AED 1,234,567.89",
    "order 123456789012", "order 1234 5678 9012", "ORD-2026-000123456",
    "tel +971 4 123 4567 ext 12", "01/02/2026 10:30",
  ])("passes %s", (t) => {
    for (const mode of both) expect(looks(t, { mode })).toBe(false);
  });
  it("passes 2,000 random ids, alone and in a sentence", () => {
    for (let i = 0; i < 2000; i++) {
      const u = crypto.randomUUID();
      for (const mode of both) {
        expect(looks(u, { mode })).toBe(false);
        expect(looks(`ref ${u} done`, { mode })).toBe(false);
      }
    }
  });
});

describe("speed", () => {
  // idle ratio of the time for 300,000 characters to the time for 30,000:
  // ten times the text took 11.5 to 12.7 times as long, for every kind
  const IDLE = 12.3;
  it.each([
    ["words", "lorem ipsum 2026 dolor | sit "],
    ["short digit groups", "1 | 1 | 1 "],
    ["one long group", "1"],
    ["a long group of zeros and sevens", "07"],
  ])("stays near linear for 300,000 characters of %s", (_n, unit) => {
    const make = (n: number) => unit.repeat(Math.ceil(n / unit.length))
      .slice(0, n);
    for (const mode of both) {
      const small = make(30_000), big = make(300_000);
      // timed against a tenth of the text in this run, on CPU time; a
      // path twice as slow on the big text must go over the limit
      const g = guard(() => spans(small, { mode }),
        () => spans(big, { mode }), IDLE);
      expect(g.ratio).toBeLessThan(g.limit);
      expect(g.planted).toBeGreaterThan(g.limit);
    }
  }, 60_000);
});
