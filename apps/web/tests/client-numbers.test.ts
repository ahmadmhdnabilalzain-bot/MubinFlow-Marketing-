// LEDGER 4nt: a figure that reaches a client is rounded, grouped and
// in the reader's form. A raw float (4290.123456, 0.30000000000000004)
// must never show. The formatters are checked on raw floats, and the
// client-facing source is scanned for the ways a raw float leaks.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  aed, aedFils, amount2, count, num, pct,
} from "../src/lib/format";

const RAW = /[0-9٠-٩][.٫][0-9٠-٩]{3,}/;
const FLOATS = [4290.123456, 0.1 + 0.2, 5346.9999999, 1 / 3, 99.995];

describe("figures for a client are never raw floats", () => {
  for (const l of ["en", "ar"] as const) {
    it.each(FLOATS)(`${l}: %s reads as a short figure`, (x) => {
      for (const s of [num(l, x), count(l, x), pct(l, x),
        pct(l, x, 1), aed(l, x), aedFils(l, x), amount2(l, x)]) {
        expect(s).not.toMatch(RAW);
      }
    });
  }
  it("groups, rounds and names the currency", () => {
    expect(count("en", 5346.4)).toBe("5,346");
    expect(count("en", 12400, true)).toBe("12.4k");
    expect(pct("en", 0.1234)).toBe("12%");
    expect(pct("en", 0.1234, 1)).toBe("12.3%");
    expect(aedFils("en", 123456)).toBe("AED 1,234.56");
    expect(amount2("en", 0.1 + 0.2)).toBe("0.30");
  });
  it("keeps the Gulf form (ar-AE, Latin digits) for Arabic", () => {
    expect(count("ar", 5346.4)).toBe("5,346");
    expect(pct("ar", 0.5)).toMatch(/^50[\u200e]?%[\u200e]?$/);
  });
});

const ROOTS = ["src/components/client", "src/app/client", "src/app/checkout",
  "src/app/invoices", "src/components/signup", "src/app/sign-up",
  "src/components/ui", "src/components/shell.tsx"];
const LEAKS = [/\.toFixed\(/, /\.toLocaleString\(/,
  /\bString\(\s*(?:Math\.\w+\()?[a-z.]*(?:rate|pct|avg|mean)\b/i];
const files = (p: string): string[] => statSync(p).isDirectory()
  ? readdirSync(p).flatMap((f) => files(join(p, f)))
  : /\.(tsx?|mjs)$/.test(p) ? [p] : [];

describe("client-facing source has no ad-hoc number formatting", () => {
  it.each(ROOTS.flatMap(files))("%s", (f) => {
    const src = readFileSync(f, "utf8");
    for (const re of LEAKS) expect(src, `${f} ${re}`).not.toMatch(re);
  });
});
