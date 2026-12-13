import { describe, expect, it } from "vitest";
import { sidra } from "../../brand-kit/tests/brands";
import { checkEmail, failures, parseEmail, renderEmail, tokensFrom,
  type EmailSpec } from "../src";

const en: EmailSpec = {
  lang: "en", subject: "Your table is ready", preheader: "See you soon",
  blocks: [
    { type: "heading", text: "Welcome back", level: "h1" },
    { type: "text", text: "Autumn tea is on the menu." },
    { type: "image", src: "https://example.com/a.jpg", alt: "A teapot",
      width: 560 },
    { type: "button", text: "Book a table", url: "https://example.com/b" },
    { type: "columns", columns: [
      [{ type: "text", text: "Open daily" }],
      [{ type: "text", text: "Dubai" }]] },
    { type: "footer", text: "Sidra Tea House, Dubai",
      unsubscribe: "{{unsubscribe_url}}" },
  ],
};
const ar: EmailSpec = {
  lang: "ar", subject: "طاولتك جاهزة",
  blocks: [
    { type: "heading", text: "أهلاً بعودتك" },
    { type: "text", text: "شاي الخريف على القائمة.", align: "start" },
    { type: "button", text: "احجز طاولة", url: "https://example.com/b",
      tone: "accent" },
    { type: "footer", text: "بيت سدرة للشاي، دبي",
      unsubscribe: "{{unsubscribe_url}}" },
  ],
};

describe("brand tokens", () => {
  it("reads roles and picks readable text", () => {
    const t = tokensFrom(sidra);
    expect(t.primary).toBe("#1F4D3A");
    expect(t.accent).toBe("#B07A1E");
    expect(t.onPrimary).toBe("#FFFFFF");
  });
});

describe("rendering", () => {
  it("renders English left to right with every check passing", () => {
    const r = renderEmail(en, sidra);
    expect(r.html).toContain('<html lang="en" dir="ltr">');
    expect(r.html).toContain("#1F4D3A");
    expect(r.html).toContain("Book a table");
    expect(r.html).toContain("See you soon");
    expect(failures(checkEmail(r))).toEqual([]);
  });

  it("renders Arabic right to left, start-aligned to the right", () => {
    const r = renderEmail(ar, sidra);
    expect(r.html).toContain('<html lang="ar" dir="rtl">');
    expect(r.html).toContain('<body dir="rtl"');
    expect(r.html).toContain("Tahoma");
    expect(r.html).not.toContain("Helvetica Neue");
    expect(r.html).toMatch(/text-align:right[^>]*>أهلاً/);
    expect(r.html).toContain("إلغاء الاشتراك");
    expect(failures(checkEmail(r))).toEqual([]);
  });

  it("keeps start on the left in English", () => {
    const r = renderEmail({ ...en, blocks: [{ type: "text",
      text: "Hello", align: "start" }] }, sidra);
    expect(r.html).toMatch(/text-align:left[^>]*>Hello/);
  });

  it("writes a plain-text twin with the links", () => {
    const r = renderEmail(en, sidra);
    expect(r.text).toContain("Book a table: https://example.com/b");
    expect(r.text).toContain("{{unsubscribe_url}}");
  });

  it("uses table layout and no script", () => {
    const { html } = renderEmail(en, sidra);
    expect(html).toContain('role="presentation"');
    expect(html).not.toMatch(/<script|display:flex|display:grid/);
  });
});

describe("refusals and findings", () => {
  it("refuses a non-https link and an unknown block", () => {
    expect(() => parseEmail({ ...en, blocks: [{ type: "button",
      text: "x", url: "http://a.b" }] })).toThrow(/https/);
    expect(() => parseEmail({ ...en, blocks:
      [{ type: "script" }] })).toThrow(/refused/);
  });

  it("flags a missing unsubscribe and low button contrast", () => {
    const poor = renderEmail({ lang: "en", subject: "Hi", blocks: [
      { type: "text", text: "Hello" }] }, sidra);
    expect(failures(checkEmail(poor)).map((x) => x.id))
      .toContain("unsubscribe");
    const low = { ...tokensFrom(sidra), primary: "#999999",
      onPrimary: "#FFFFFF" };
    const r = renderEmail({ lang: "en", subject: "Hi", blocks: [
      { type: "button", text: "Go", url: "https://a.b" }] }, sidra, low);
    expect(failures(checkEmail(r)).map((x) => x.id))
      .toContain("button-contrast");
  });

  it("flags an image without alt text", () => {
    const html = "<img src=\"https://a.b/x.png\">";
    const r = { subject: "s", lang: "en" as const, html, text: "" };
    expect(failures(checkEmail(r)).map((x) => x.id)).toContain("image-alt");
  });
});
