// Round 51 (AC2): each defect found on the proof sites has a fixture.
import { afterAll, describe, expect, it } from "vitest";
import { runCheck } from "../src/check";
import { checkPage, DEFAULT_MAX_BLOCKS } from "../src/page";
import { closeOcr } from "../src/ocr";
import { KUFI, kufiBytes, ocrReady } from "./helpers";

afterAll(closeOcr);

const LINE = "مرحبا بكم في مبين فلو نساعد شركتك على النمو";
const LINE2 = "نقدم لكم أفضل الحلول الرقمية في الإمارات";
const FAMILY = "Noto Kufi Arabic";

function page(css: string, body: string): string {
  const face = `@font-face{font-family:"Kufi";src:url(data:font/ttf;`
    + `base64,${(kufiBytes as Buffer).toString("base64")})}`;
  return `<!doctype html><html lang="ar" dir="rtl"><head>`
    + `<meta charset="utf-8"><style>${face} body{margin:20px;`
    + `background:#fff;color:#000;font-family:"Kufi";font-size:32px}`
    + `${css}</style></head><body>${body}</body></html>`;
}

const kinds = (r: { findings: { kind: string }[] }) =>
  r.findings.map((f) => f.kind);

describe.skipIf(!ocrReady)("round 51 AC2", () => {
  it("reads Arabic inside inline SVG (no innerText there)", async () => {
    const svg = `<svg width="900" height="80"><text x="880" y="50" `
      + `text-anchor="start" font-size="32">${LINE}</text></svg>`;
    const r = await checkPage({ html: page("", svg) },
      { expectedFamily: FAMILY, images: false });
    expect(r.blocks).toBe(1);
    expect(r.texts[0]).toContain("مرحبا");
  });

  it("waits for an entry animation before reading", async () => {
    const css = "@keyframes in{0%,99%{opacity:0}100%{opacity:1}}"
      + "p{animation:in 20s both}";
    const r = await checkPage({ html: page(css, `<p>${LINE}</p>`) },
      { expectedFamily: FAMILY, images: false });
    expect(r.sizes[0]?.status).toBe("passed");
    expect(kinds(r)).toEqual([]);
  });

  it("reads a skip link that is off screen until focused", async () => {
    const css = "a.skip{position:absolute;left:-9999px;width:600px}"
      + "a.skip:focus{left:20px;top:0;background:#fff;z-index:9}"
      + "main{margin-top:110px}";
    const r = await checkPage({ html: page(css,
      `<a class="skip" href="#m">${LINE2}</a><main id="m">`
      + `<p>${LINE}</p></main>`) },
      { expectedFamily: FAMILY, images: false });
    expect(r.sizes).toHaveLength(2);
    expect(r.sizes.every((s) => s.status === "passed")).toBe(true);
    expect(kinds(r)).not.toContain("word-unread");
  });

  it("marks an unfocusable off-screen block as not shown", async () => {
    const css = ".gone{position:absolute;left:-9999px;width:600px}";
    const r = await checkPage({ html: page(css,
      `<p class="gone">${LINE2}</p><p>${LINE}</p>`) },
      { expectedFamily: FAMILY, images: false });
    expect(r.sizes).toHaveLength(1);
    expect(r.notes.join(" ")).toMatch(/not shown/);
    expect(kinds(r)).not.toContain("word-unread");
  });

  it("states the block cap and reports what it cut", async () => {
    const many = Array.from({ length: 45 }, () => `<p>${LINE}</p>`).join("");
    const html = page("p{font-size:12px;margin:0}", many);
    const dflt = await checkPage({ html }, { read: false });
    expect(DEFAULT_MAX_BLOCKS).toBe(40);
    expect(dflt.blocks).toBe(40);
    expect(dflt.cut).toBe(5);
    const all = await checkPage({ html },
      { read: false, maxBlocks: 100 });
    expect(all.blocks).toBe(45);
    expect(all.cut).toBe(0);
    const res = await runCheck({ page: { html }, digits: "western",
      pageOptions: { maxBlocks: 3 } });
    expect(res.result.limits.join(" ")).toMatch(/42 block\(s\) past/);
  });

  it("reads option and form text from the DOM and shapes it",
    async () => {
      const form = `<form><label>${LINE2}</label><select><option>`
        + `المدينة ٣ ‎5</option><option>${LINE}</option></select>`
        + `<textarea>${LINE}</textarea>`
        + `<input placeholder="${LINE2}"></form>`;
      const html = page("", form);
      const r = await checkPage({ html }, { images: false });
      expect(r.formTexts.join("|")).toContain("المدينة");
      expect(r.formTexts.join("|")).toContain(LINE2);
      const c = await runCheck({ page: { html }, font: KUFI,
        digits: "arabic-indic", pageOptions: { images: false } });
      const wrong = c.result.findings.filter(
        (f) => f.kind === "digits-wrong-set" || f.kind === "digits-mixed");
      expect(wrong.length).toBeGreaterThan(0);
    });

  it("gives the same findings on every run and in any order",
    async () => {
      const a = `<p>${LINE}</p><p>${LINE2}</p><p>كلمة غير مقروءة</p>`;
      const b = `<p>كلمة غير مقروءة</p><p>${LINE2}</p><p>${LINE}</p>`;
      const run = async (body: string) => {
        const r = await checkPage({ html: page("", body) },
          { expectedFamily: FAMILY, images: false });
        return JSON.stringify({ f: r.findings.map((f) => [f.kind,
          f.where.span, f.where.size]), s: r.sizes });
      };
      const first = await run(a);
      expect(await run(a)).toBe(first);
      expect(await run(b)).toBe(first);
    });
});
