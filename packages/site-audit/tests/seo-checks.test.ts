import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { audit, type Audit } from "../src/index";
import { seoSite, type Site } from "./seo-pages";

let good: Site; let bare: Site;
let g: Audit; let b: Audit;
const run = async (s: Site) => audit({ url: s.url, browser: false,
  gapMs: 0, allowLocal: true, maxChecks: 5,
  out: await mkdtemp(join(tmpdir(), "seo-")) });
const at = (a: Audit, id: string, path: string) => a.findings.find(
  (f) => f.id === id)?.evidence.find((e) => e.url.endsWith(path));
const has = (a: Audit, id: string, path: string) => at(a, id, path)
  !== undefined;

beforeAll(async () => {
  good = await seoSite("good"); bare = await seoSite("bare");
  g = await run(good); b = await run(bare);
});
afterAll(async () => { await good.close(); await bare.close(); });

describe("S19: conversion checks", () => {
  it("flags a call to action that comes late, not an early one", () => {
    expect(has(g, "cro-cta-below-fold", "/late")).toBe(true);
    expect(at(g, "cro-cta-below-fold", "/late")!.value)
      .toMatch(/^element \d+ of the body$/);
    expect(has(g, "cro-cta-below-fold", "/ar")).toBe(false);
  });
  it("reads Arabic action words as a call to action", () => {
    expect(has(g, "cro-cta-missing", "/ar")).toBe(false);
  });
  it("flags a missing call to action on the home page", () => {
    expect(has(b, "cro-cta-missing", "/")).toBe(true);
    expect(has(g, "cro-cta-missing", "/")).toBe(false);
  });
  it("flags a nine-field form, not a three-field one", () => {
    expect(at(g, "cro-form-long", "/late")!.value).toBe("9 fields");
    expect(has(g, "cro-form-long", "/ar")).toBe(false);
  });
  it("wants trust marks on the home page only", () => {
    expect(b.findings.map((f) => f.id)).toContain("cro-no-trust-marks");
    expect(g.findings.map((f) => f.id)).not.toContain("cro-no-trust-marks");
    expect(b.findings.find((f) => f.id === "cro-no-trust-marks")!.count)
      .toBe(1);
  });
  it("names the maker who fixes it and claims no result", () => {
    const cro = g.findings.filter((x) => x.id.startsWith("cro-"));
    expect(cro.map((f) => f.id)).toEqual(expect.arrayContaining(
      ["cro-cta-below-fold", "cro-form-long"]));
    for (const f of cro) {
      expect(f.owner).toBe("web-developer");
      expect(`${f.title} ${f.fix}`).not.toMatch(
        /\b(increase|boost|double)\b|rank higher|more sales/i);
    }
  });
});

describe("S20: other-engine checks", () => {
  it("flags a page a crawler that skips script would see empty", () => {
    expect(at(g, "engine-raw-html-thin", "/spa")!.value)
      .toMatch(/chars, 3 scripts$/);
    expect(has(g, "engine-raw-html-thin", "/shop/good")).toBe(false);
    expect(has(g, "engine-raw-html-thin", "/video")).toBe(false);
  });
  it("notes a missing Bing tag only when the tag is not there", () => {
    expect(has(b, "engine-bing-tag-missing", "/")).toBe(true);
    expect(g.findings.map((f) => f.id))
      .not.toContain("engine-bing-tag-missing");
  });
  it("says the Bing tag is one way among three, a fact not a fault", () => {
    const f = b.findings.find((x) => x.id === "engine-bing-tag-missing")!;
    expect(f.level).toBe("low");
    expect(f.fix).toMatch(/file or DNS/);
  });
  it("flags a video with no VideoObject, not one with it", () => {
    expect(at(g, "engine-video-no-markup", "/video")!.value)
      .toContain("youtube.com");
    expect(has(g, "engine-video-no-markup", "/video-ok")).toBe(false);
  });
});

describe("S21: store checks", () => {
  it("passes a complete product page on all four", () => {
    for (const id of ["store-no-product-schema", "store-offer-incomplete",
      "store-currency-not-aed", "store-price-mismatch"]) {
      expect(has(g, id, "/shop/good"), id).toBe(false);
    }
  });
  it("flags a shop page with no Product markup", () => {
    expect(has(g, "store-no-product-schema", "/shop/plain")).toBe(true);
    expect(has(g, "store-no-product-schema", "/")).toBe(false);
  });
  it("names the missing part of a bare Product", () => {
    expect(at(g, "store-offer-incomplete", "/shop/bare")!.value)
      .toBe("no offer");
  });
  it("flags a currency that is not AED", () => {
    expect(at(g, "store-currency-not-aed", "/shop/usd")!.value)
      .toBe("USD");
  });
  it("flags a markup price that differs from the page", () => {
    expect(at(g, "store-price-mismatch", "/shop/mismatch")!.value)
      .toBe("markup 49, page 59");
    expect(has(g, "store-price-mismatch", "/shop/usd")).toBe(false);
  });
  it("fires on the bakery of faults only where planted", () => {
    const f = (id: string) => g.findings.find((x) => x.id === id)!;
    expect(f("store-no-product-schema").count).toBe(1);
    expect(f("store-currency-not-aed").count).toBe(1);
    expect(f("store-price-mismatch").count).toBe(1);
  });
});
