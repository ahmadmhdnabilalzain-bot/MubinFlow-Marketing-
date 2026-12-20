// LEDGER 4ru: no VAT in any client-facing money string, invoice or
// message. The words of the app, in both languages, hold none; the
// pages that show money do not read a VAT amount to show it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const VAT = /\bVAT\b|ضريبة القيمة المضافة|القيمة المضافة/i;

/** Every string of a message tree, with its path. */
const strings = (t: unknown, at = ""): [string, string][] =>
  typeof t === "string" ? [[at, t]] : t && typeof t === "object"
    ? Object.entries(t).flatMap(([k, v]) => strings(v, `${at}.${k}`))
    : [];

/** The paths whose string names VAT. */
export const vatPaths = (tree: unknown) => strings(tree)
  .filter(([, s]) => VAT.test(s)).map(([p]) => p);

describe("4ru: no VAT in any client-facing money string", () => {
  it("holds none in English or Arabic", () => {
    expect(vatPaths(en)).toEqual([]);
    expect(vatPaths(ar)).toEqual([]);
  });
  it("the checkout page and the priced list show no VAT row", () => {
    for (const f of ["src/app/checkout/[client]/page.tsx",
      "src/components/client/priced.tsx"]) {
      expect(readFileSync(f, "utf8"), f)
        .not.toMatch(/t\("vat"|t\("net"|data-testid="vat"/);
    }
  });
  it("planted: a message that names VAT is caught", () => {
    expect(vatPaths({ a: { b: "Total incl. VAT" } })).toEqual([".a.b"]);
    expect(vatPaths({ a: "الإجمالي شامل ضريبة القيمة المضافة" }))
      .toEqual([".a"]);
  });
});
