import { describe, expect, it } from "vitest";
import { MARKETING_SAMPLES, MARKETING_TEMPLATES, marketingTemplateExport,
  marketingTemplateRender } from "../src";
import { formData } from "./forms-kit";

const LABEL = /Sample text, not a real review|وليس رأي عميل حقيقي/;
const figures = (html: string) =>
  html.match(/<figure[\s\S]*?<\/figure>/g) ?? [];
const quoting = MARKETING_TEMPLATES.filter((t) => t.blocks.some(
  (b) => b.startsWith("quote")));

describe("a sample testimonial", () => {
  it.each(["en", "ar"])("is always marked, with no stars (%s)", (lang) => {
    expect(quoting.length).toBeGreaterThan(3);
    for (const t of quoting) {
      const r = marketingTemplateRender(t.id, { preview: true,
        settings: { lang }, copy: { brand: "A real business" } });
      const found = figures(r.body);
      expect(found.length, t.id).toBeGreaterThan(0);
      for (const f of found) {
        expect(f, t.id).toMatch(LABEL);
        expect(f).not.toContain("★");
        expect(f).toContain('data-sample="testimonial"');
      }
    }
  });

  it("stays marked when passed back, borrowed or re-spaced", () => {
    const q = MARKETING_SAMPLES["trade"]!.en.quotes[0]!;
    const r = marketingTemplateRender(quoting[0]!.id, { preview: true,
      copy: { quotes: [
      { ...q, text: `  ${q.text.toUpperCase()} `, name: "Someone Else" }] } });
    expect(figures(r.body).join("")).toMatch(LABEL);
  });

  it("is marked in a React download too", () => {
    const files = marketingTemplateExport(quoting[0]!.id,
      { preview: true }, "react");
    const tsx = files.find((f) => f.path === "Template.tsx")!.text;
    expect(tsx).toMatch(LABEL);
  });

  it("leaves the client's own words unmarked", () => {
    const r = marketingTemplateRender(quoting[0]!.id, { preview: true,
      copy: { quotes: [
      { text: "They fixed our cold room the same day.", name: "H. S.",
        role: "Manager" }] } });
    expect(r.body).not.toMatch(LABEL);
    expect(r.body).not.toContain('data-sample="testimonial"');
  });

  it.each(["en", "ar"])("never reaches a published page (%s)", (lang) => {
    expect(quoting.length).toBeGreaterThan(3);
    for (const t of quoting) {
      const r = marketingTemplateRender(t.id, { site: formData(),
        settings: { lang } });
      expect(r.body, t.id).toContain('<div class="mt');
      expect(figures(r.body), t.id).toEqual([]);
      expect(r.body, t.id).not.toMatch(LABEL);
    }
  });

  it("says so beside a sample rating as well", () => {
    for (const l of ["en", "ar"] as const) {
      expect(MARKETING_SAMPLES["clinic"]![l].proof).toMatch(/^(Sample|مثال)/);
    }
  });
});
