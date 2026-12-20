// The owner's screens against the banned patterns (LEDGER 4sd, 4se,
// docs/standards/ui-bans.md): read from the code, with a planted
// fault proving each check can fail.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../src");
const TREES = ["app/owner", "components/owner"];
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

/** What breaks a ban, found in one file's text. */
export function breaches(text: string): string[] {
  const bad: [RegExp, string][] = [
    [/\bshadow-(md|lg|xl|2xl)\b/, "a muddy drop shadow"],
    [/\b(ml|mr|pl|pr)-\d|\btext-(left|right)\b|\brounded-[lr]-/,
      "a directional class (use logical properties)"],
    [/\bborder(-[trbl])?-(gray|zinc|slate)-\d/, "a heavy opaque divider"],
    [/\b(bg|text)-(green|red|yellow|purple|cyan)-\d/,
      "a saturated status colour"],
    [/\bfrom-purple|\bto-cyan|linear-gradient/, "a flat or neon gradient"],
    [/strokeWidth=\{(2|2\.5)\}|\bstroke-2\b/, "a thick icon stroke"],
    [/\b(#F8FAFC|#F3F4F6|#FFFFFF|#fff)\b/i, "SaaS-admin boilerplate"],
  ];
  return bad.filter(([re]) => re.test(text)).map(([, w]) => w);
}

describe("the owner's screens keep the banned-pattern rules", () => {
  it("has no breach in the owner's components and pages", () => {
    for (const t of TREES) {
      for (const f of walk(path.join(SRC, t))) {
        expect(breaches(readFileSync(f, "utf8")), f).toEqual([]);
      }
    }
  });

  it("catches a planted fault", () => {
    expect(breaches('<div className="shadow-lg ml-4" />')).toHaveLength(2);
    expect(breaches('<X strokeWidth={2} />')).toEqual(["a thick icon stroke"]);
  });

  it("themes the owner dark, with 0.5 px hairlines and 1.25 px icons",
    () => {
      const css = readFileSync(path.join(SRC, "styles/owner-theme.css"),
        "utf8");
      expect(css).toMatch(/color-scheme: dark/);
      expect(css).toMatch(/0\.5px/);
      expect(css).toMatch(/stroke-width: 1\.25/);
      expect(css).toMatch(/radial-gradient/);
      expect(css).not.toMatch(/linear-gradient|rgba?\(0,\s*0,\s*0/);
    });
});
