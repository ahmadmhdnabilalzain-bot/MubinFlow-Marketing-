// LEDGER 4no, 4ea: the terms say the plain points, in English and in
// Arabic. A text that lacks any point fails (each is planted below).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_TERMS_POINTS, loadTexts, marketingTermsPlainProblems,
} from "@payroll/marketing-signup";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const texts = loadTexts(join(__dirname, "../../../packages/signup/texts"));
const said = (m: Record<string, string>, lang: "en" | "ar") =>
  MARKETING_TERMS_POINTS.map((p) => p[lang].map((_, i) =>
    m[`${p.id}_${i + 1}`] ?? "").join(" "));

describe("the plain terms, every point in both languages", () => {
  it("the terms the client accepts state every point in English", () => {
    expect(marketingTermsPlainProblems(texts.terms.body, "en")).toEqual([]);
    expect(texts.terms.placeholder).toBe(false);
  });
  it("the page's words are the package's words", () => {
    const en_ = en.signup.terms as Record<string, string>;
    const ar_ = ar.signup.terms as Record<string, string>;
    for (const p of MARKETING_TERMS_POINTS) {
      p.en.forEach((x, i) => expect(en_[`${p.id}_${i + 1}`]).toBe(x));
      p.ar.forEach((x, i) => expect(ar_[`${p.id}_${i + 1}`]).toBe(x));
    }
  });
  it("the page's English says every point", () => {
    expect(marketingTermsPlainProblems(said(en.signup.terms, "en").join("\n"),
      "en")).toEqual([]);
  });
  it("the page's Arabic says every point", () => {
    expect(marketingTermsPlainProblems(said(ar.signup.terms, "ar").join("\n"),
      "ar")).toEqual([]);
  });
  it.each(MARKETING_TERMS_POINTS.map((p) => p.id))(
    "English missing the %s point fails", (id) => {
      const rest = MARKETING_TERMS_POINTS.filter((p) => p.id !== id)
        .map((p) => p.en.join(" ")).join("\n");
      expect(marketingTermsPlainProblems(rest, "en")).toEqual([id]);
    });
  it.each(MARKETING_TERMS_POINTS.map((p) => p.id))(
    "Arabic missing the %s point fails", (id) => {
      const all = said(ar.signup.terms, "ar");
      const rest = all.filter((_, i) => MARKETING_TERMS_POINTS[i]!.id
        !== id).join("\n");
      expect(marketingTermsPlainProblems(rest, "ar")).toEqual([id]);
    });
  it("every point is a short sentence or two", () => {
    for (const p of MARKETING_TERMS_POINTS) {
      for (const x of p.en) expect(x.length).toBeLessThan(70);
    }
    const file = readFileSync(join(__dirname,
      "../../../packages/signup/texts/terms.md"), "utf8");
    expect(file).not.toMatch(/complian|certif|regulator/i);
  });
});
