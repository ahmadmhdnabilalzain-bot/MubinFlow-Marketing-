// The client app's art direction (lab/w-app-design/direction.md) as
// checks that fail when it is broken: licensed faces on disk, prices
// made for reading, the help widget out of the way, one set of tokens.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { moneyParts } from "../src/components/ui/money";

const SRC = path.join(__dirname, "../src");
const read = (f: string) => readFileSync(path.join(SRC, f), "utf8");
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n);
  return statSync(p).isDirectory() ? walk(p)
    : p.endsWith(".tsx") ? [p] : [];
});
const client = [...walk(path.join(SRC, "app/client")),
  ...walk(path.join(SRC, "components/client")),
  ...walk(path.join(SRC, "components/ui"))];

describe("the faces", () => {
  const faces = ["bricolage-latin.woff2", "inter-latin.woff2",
    "noto-kufi-arabic.woff2", "noto-sans-arabic.woff2"];
  it.each(faces)("%s is on disk and loaded by the layout", (f) => {
    expect(existsSync(path.join(SRC, "app/fonts", f))).toBe(true);
    expect(read("app/layout.tsx")).toContain(f);
  });
  it("each family has its licence text beside it", () => {
    for (const l of ["Bricolage-OFL.txt", "Inter-OFL.txt", "Noto-OFL.txt"]) {
      expect(readFileSync(path.join(SRC, "app/fonts", l), "utf8"))
        .toContain("SIL Open Font License");
    }
  });
});

describe("a price made for reading", () => {
  it("drops .00 and rounds a float's dust to the fil", () => {
    expect(moneyParts("en", 4816.000000000001)).toEqual(
      { whole: "4,816", fils: "" });
    expect(moneyParts("en", 2600.12)).toEqual(
      { whole: "2,600", fils: ".12" });
  });
  it("Arabic prices keep Latin digits, like every Arabic screen", () => {
    expect(moneyParts("ar", 3040.27).whole).toMatch(/^[0-9,]+$/);
  });
});

describe("the help widget", () => {
  const w = read("components/client/help-widget.tsx");
  it("lives in the header, never fixed over the bottom bar", () => {
    expect(w).not.toMatch(/fixed[^"]*bottom-/);
    expect(read("app/client/layout.tsx")).toContain("actions={");
  });
});

describe("one set of tokens", () => {
  it("no client component names a hex colour", () => {
    for (const f of client) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/#[0-9a-f]{6}\b/i);
    }
  });
  it("the long search explanation sits behind a fold", () => {
    expect(read("components/client/seo-geo-note.tsx"))
      .toMatch(/<details[\s\S]*seo-geo-note/);
  });
  it("motion stops for a person who asked for less", () => {
    const css = read("app/surfaces.css");
    expect(css).toContain("prefers-reduced-motion: no-preference");
    expect(css).not.toMatch(/gsap/i);
  });
});

describe("touch targets of 44 px", () => {
  it.each([["components/lang-switch.tsx", "min-w-11"],
    ["components/client/help-widget.tsx", "min-w-11"],
    ["components/client/seo-geo-note.tsx", "min-h-11"],
    ["components/client/figures-body.tsx", "min-h-11"]])(
    "%s keeps %s", (f, cls) => {
      expect(read(f)).toContain(cls);
    });
  it("every pressable answers a hover (a lift) and a press", () => {
    const css = read("app/surfaces.css");
    expect(css).toContain(".press:hover");
    expect(css).toContain(".press:active");
  });
  it("the help send button answers a hover", () => {
    expect(read("components/client/help-widget.tsx"))
      .toContain("hover:-translate-y-0.5");
  });
});
