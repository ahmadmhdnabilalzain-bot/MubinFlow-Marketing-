import { describe, expect, it } from "vitest";
import { sidra } from "../../brand-kit/tests/brands";
import { checkEmail, failures, renderEmail, tokensFrom,
  type EmailSpec } from "../src";

const img = "https://img.example.ae/a.jpg";
const blocks = (lang: "en" | "ar"): EmailSpec["blocks"] => [
  { type: "header", brand: "Sidra", logo: img, logoDark: img,
    link: { text: "View online", url: "https://example.ae/v" } },
  { type: "hero", image: img, alt: "Tea", eyebrow: "Autumn",
    headline: "Slow tea", text: "Poured at your table.",
    button: { text: "Book", url: "https://example.ae/b" } },
  { type: "stats", items: [{ value: "14", label: "teas" },
    { value: "3", label: "pastries" }] },
  { type: "feature", image: img, alt: "Pastry", title: "Dates",
    text: "Baked daily.", flip: lang === "ar" },
  { type: "quote", text: "Lovely.", by: "A guest" },
  { type: "footer", brand: "Sidra", text: "Dubai",
    unsubscribe: "{{unsubscribe_url}}" },
];
const spec = (lang: "en" | "ar"): EmailSpec => ({ lang, subject: "Hi",
  preheader: "Pre", blocks: blocks(lang) });

describe("premium blocks", () => {
  it("renders brand header, hero, stats, feature and quote", () => {
    const r = renderEmail(spec("en"), sidra);
    for (const w of ["View online", "Slow tea", "teas", "Dates",
      "Lovely.", "A guest"]) expect(r.html).toContain(w);
    expect(r.html).toContain(`src="${img}"`);
    expect(failures(checkEmail(r))).toEqual([]);
    expect(r.text).toContain("Slow tea");
  });

  it("sets Arabic right to left with no letter-spacing", () => {
    const r = renderEmail(spec("ar"), sidra);
    expect(r.html).toContain('dir="rtl"');
    expect(r.html).toMatch(/text-align:start[^>]*>[^<]*<div[^>]*>Autumn/);
    expect(r.html).not.toContain("letter-spacing:2px");
    expect(failures(checkEmail(r))).toEqual([]);
  });

  it("ships a dark set whose text holds 4.5:1", () => {
    const r = renderEmail(spec("en"), sidra);
    expect(r.html).toContain("prefers-color-scheme:dark");
    expect(r.html).toContain('content="light dark"');
    const dark = checkEmail(r).filter((f) => f.id === "dark-contrast");
    expect(dark.length).toBeGreaterThanOrEqual(6);
    expect(dark.every((f) => f.ok)).toBe(true);
  });

  it("fails a dark set that is unreadable", () => {
    const r = renderEmail(spec("en"), sidra);
    const bad = { ...r, html: r.html.replace(/(\.dm-ink\{color:)#[0-9A-F]{6}/,
      "$1#0A1410") };
    expect(failures(checkEmail(bad)).map((f) => f.id))
      .toContain("dark-contrast");
  });

  it("fails an email with no dark rules and one with tiny type", () => {
    const r = renderEmail(spec("en"), sidra);
    const none = { ...r, html: r.html.replace(/<style>.*?<\/style>/s, "") };
    expect(failures(checkEmail(none)).map((f) => f.id))
      .toContain("dark-mode");
    const tiny = { ...r, html: r.html.replace("font-size:13px",
      "font-size:9px") };
    expect(failures(checkEmail(tiny)).map((f) => f.id))
      .toContain("type-size");
  });

  it("keeps brand colours readable on a hard brand", () => {
    const t = tokensFrom(sidra);
    expect(t.dark.canvas).not.toBe(t.canvas);
    expect(t.eyebrow).not.toBe("");
  });

  it("refuses an image that is not https", () => {
    expect(() => renderEmail({ lang: "en", subject: "x", blocks: [
      { type: "hero", image: "http://a.b/c.jpg", alt: "", headline: "H" },
    ] }, sidra)).toThrow(/refused/);
  });
  it("keeps the house look: type, voids, sizes and logical sides", () => {
    const sized = spec("en");
    (sized.blocks[1] as { imageHeight?: number }).imageHeight = 402;
    const en = renderEmail(sized, sidra).html;
    const ar = renderEmail(spec("ar"), sidra).html;
    expect(en).toContain("font-family:Inter Display, SF Pro Display");
    expect(ar).toContain("font-family:IBM Plex Sans Arabic, SF Arabic");
    for (const h of [en, ar]) {
      expect(h).not.toContain("outline:none");
      expect(h).not.toMatch(/text-align:(left|right)/);
      expect(h).not.toMatch(/(padding|border)-(left|right)/);
      expect(h).toContain("#08080A");
      expect(h).toContain("padding-inline-start:20px");
    }
    expect(en).toMatch(/<img [^>]*width="600" height="402"/);
    expect(en).toMatch(/<img [^>]*width="144" height="36"/);
    const dark = tokensFrom(sidra).dark;
    expect([dark.backdrop, dark.canvas]).toEqual(["#08080A", "#0A0A0E"]);
  });
});
