import { afterAll, describe, expect, it } from "vitest";
import { checkPage } from "../src/page";
import { closeOcr } from "../src/ocr";
import { renderText } from "../src/render";
import { CLEAN, kufi, kufiBytes, ocrReady, skipWhy } from "./helpers";

afterAll(closeOcr);

const LINE = "مرحبا بكم في مبين فلو نساعد شركتك على النمو";

function page(attrs: string, face: boolean, body: string): string {
  const css = face ? `@font-face{font-family:"Kufi";src:url(data:font/ttf;`
    + `base64,${(kufiBytes as Buffer).toString("base64")})}` : "";
  return `<!doctype html><html ${attrs}><head><meta charset="utf-8">`
    + `<style>${css} body{margin:20px;background:#fff;color:#000;`
    + `font-family:${face ? '"Kufi"' : "sans-serif"};font-size:32px}`
    + `</style></head><body>${body}</body></html>`;
}

const kinds = (r: { findings: { kind: string }[] }) =>
  r.findings.map((f) => f.kind);

describe.skipIf(!ocrReady)("page signs", () => {
  it("passes a page with lang, dir, DOM text and a loaded face",
    async () => {
      const r = await checkPage({ html: page('lang="ar" dir="rtl"', true,
        `<p>${LINE}</p>`) }, { expectedFamily: "Noto Kufi Arabic" });
      expect(kinds(r)).toEqual([]);
      expect(r.blocks).toBe(1);
      expect(r.sizes[0]?.status).toBe("passed");
    });

  it("flags a block without lang and dir", async () => {
    const r = await checkPage({ html: page("", true, `<p>${LINE}</p>`) });
    expect(kinds(r)).toContain("page-lang");
    expect(kinds(r)).toContain("page-dir");
  });

  it("takes lang and dir from the nearest ancestor", async () => {
    const r = await checkPage({ html: page("", true,
      `<main lang="ar-AE" dir="rtl"><p>${LINE}</p></main>`) });
    expect(kinds(r)).toEqual([]);
  });

  it("flags text that no loaded web face draws", async () => {
    const r = await checkPage({ html: page('lang="ar" dir="rtl"', false,
      `<p>${LINE}</p>`) }, { images: false });
    expect(kinds(r)).toContain("face-not-loaded");
  });

  it("flags Arabic that is an image, not text", async () => {
    const png = await renderText(kufi(), CLEAN, 40);
    const img = `<img alt="" src="data:image/png;base64,`
      + `${png.toString("base64")}">`;
    const r = await checkPage({ html: page('lang="ar" dir="rtl"', true,
      `<h1>Hello</h1>${img}`) });
    const f = r.findings.find((x) => x.kind === "arabic-as-image");
    expect(f).toBeDefined();
    expect(f?.where.selector).toBe('[data-ac-img="0"]');
    expect(r.blocks).toBe(0);
  });

  it("does not flag an image that only repeats page text", async () => {
    const png = await renderText(kufi(), LINE, 40);
    const img = `<img alt="" src="data:image/png;base64,`
      + `${png.toString("base64")}">`;
    const r = await checkPage({ html: page('lang="ar" dir="rtl"', true,
      `<p>${LINE}</p>${img}`) });
    expect(kinds(r)).not.toContain("arabic-as-image");
  });

  it("opens only pages on this machine", async () => {
    await expect(checkPage({ url: "https://example.com/" }))
      .rejects.toThrow(/127\.0\.0\.1/);
  });
});

describe.skipIf(ocrReady)("page signs (skipped)", () => {
  it.skip(skipWhy, () => {});
});
