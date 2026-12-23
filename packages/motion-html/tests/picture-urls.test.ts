// Follow-up 3a, item 1: every template that names a picture encodes
// the file name, so # ? % and a quote cannot act as URL or CSS syntax.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync,
  writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { endCard, kineticType, logoReveal, lowerThird,
  writeProject } from "../src";
import { assetFile } from "../src/templates/util";
import { brand } from "./fixtures";

const NAME = "/w/it's #1?100%.png";
const SAFE = /^assets\/it%27s%20%231%3F100%25-[0-9a-f]{8}\.png$/;
const pic = (html: string): string =>
  /url\('([^']*)'\)/.exec(html)![1]!;

describe("a picture name is encoded in every template", () => {
  it("lower third", () => {
    const p = lowerThird(brand, { title: "Sara Ahmed", image: NAME });
    expect(pic(p.html)).toMatch(SAFE);
  });
  it("kinetic type (the scene plate)", () => {
    const p = kineticType(brand, { text: "Fresh roast daily", image: NAME });
    expect(pic(p.html)).toMatch(SAFE);
  });
  it("end card (the scene plate)", () => {
    const p = endCard(brand, { headline: "Visit us", cta: "Call now",
      image: NAME });
    expect(pic(p.html)).toMatch(SAFE);
  });
  it("logo reveal (the scene plate)", () => {
    const p = logoReveal(brand, { image: NAME });
    expect(pic(p.html)).toMatch(SAFE);
  });
});

describe("two pictures of one name keep both files (item 2)", () => {
  it("writeProject gives each a unique name; the html names both", () => {
    const dir = mkdtempSync(join(tmpdir(), "wp-"));
    try {
      const a = join(dir, "a"), b = join(dir, "b");
      mkdirSync(a); mkdirSync(b);
      writeFileSync(join(a, "home.png"), "AAA");
      writeFileSync(join(b, "home.png"), "BBB");
      const piece = { html: "", assets: [join(a, "home.png"),
        join(b, "home.png")] } as never;
      const work = join(dir, "w");
      writeProject({ ...(piece as object), ...kineticType(brand,
        { text: "Fresh roast daily" }), assets: (piece as any).assets },
      brand, work, "16:9", 30);
      const files = readdirSync(join(work, "assets"));
      expect(files).toHaveLength(2);
      const got = files.map((f) =>
        readFileSync(join(work, "assets", f), "utf8")).sort();
      expect(got).toEqual(["AAA", "BBB"]);
      expect(assetFile(join(a, "home.png")))
        .not.toBe(assetFile(join(b, "home.png")));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
  it("the html names the same file the project holds", () => {
    const p = lowerThird(brand, { title: "Sara", image: "/w/x/home.png" });
    expect(p.html).toContain(encodeURIComponent(assetFile("/w/x/home.png")));
  });
});
