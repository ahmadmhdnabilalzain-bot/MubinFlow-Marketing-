import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { DICT } from "../src/content";
import { DIST, buildSite } from "../scripts/build";

beforeAll(async () => { await buildSite(); });
const read = (f: string) => readFileSync(join(DIST, f), "utf8");

describe("one source, two languages", () => {
  it("has every key in both, none empty", () => {
    expect(Object.keys(DICT.ar).sort()).toEqual(Object.keys(DICT.en).sort());
    for (const l of ["en", "ar"] as const)
      for (const [k, v] of Object.entries(DICT[l]))
        expect(v.trim().length, `${l}.${k}`).toBeGreaterThan(0);
  });
  it("keeps the {n} slot in both status lines", () => {
    for (const l of ["en", "ar"] as const)
      for (const k of ["status_webgpu", "status_webgl2"])
        expect(DICT[l][k]).toContain("{n}");
  });
  it("renders a real right-to-left Arabic page", () => {
    const h = read("ar/index.html");
    expect(h).toContain('<html lang="ar" dir="rtl">');
    expect(h).toContain(DICT.ar["h1"]!);
    expect(h).toContain("scale(-1 1)");
    expect(h).not.toContain(DICT.en["h1"]!);
  });
  it("renders English with the ?lang=ar swap", () => {
    const h = read("index.html");
    expect(h).toContain('<html lang="en" dir="ltr">');
    expect(h).toContain('get("lang")==="ar"');
    expect(h.match(/<h1/g)?.length).toBe(1);
  });
  it("puts the poster in the HTML, before any script", () => {
    for (const f of ["index.html", "ar/index.html"]) {
      const h = read(f);
      expect(h.indexOf("data-gpu-poster")).toBeGreaterThan(0);
      expect(h.indexOf("data-gpu-poster")).toBeLessThan(
        h.indexOf("app.js"));
    }
  });
  it("uses logical CSS properties, no physical left or right", () => {
    const css = readFileSync(join(__dirname, "../src/site.css"), "utf8");
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)/);
    expect(css).not.toMatch(/(^|[;{\s])(left|right)\s*:/);
  });
});

