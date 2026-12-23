import { describe, expect, it } from "vitest";
import { lintCopy } from "../src";

const rules = async (text: string, proven?: string[]) =>
  (await lintCopy(text, proven ? { proven } : {})).findings
    .map((f) => f.rule).filter((r) => r.startsWith("claim-"));

describe("an Arabic claim with something attached", () => {
  it.each(["ونتائجها مضمونة", "أرباحكم مضمونة", "وبأرباحنا المضمونة",
    "عائدك المضمون", "يعالجك من التعب", "سيعالجها", "يقوي مناعتك",
    "يحرق دهونك", "للمعجزة", "والأفضل", "عائدكم 12%"])(
    "is found: %s", async (words) => {
      expect(await rules(`نص ${words} هنا`)).not.toEqual([]);
    });

  it.each(["في أوله", "علاجه في العيادة", "نرحب بكم في محلنا",
    "مناعة الأطفال",
    "النسخة المعتمدة", "ننشر بموافقتك",
    "من يعالجها"])("is not seen in: %s", async (words) => {
    expect(await rules(words)).toEqual([]);
  });

  it("is cleared by a proven phrase it grew from", async () => {
    expect(await rules("هو والأفضل", ["الأفضل"])).toEqual([]);
    expect(await rules("أرباحنا مضمونة", ["أرباح مضمونة"]))
      .not.toEqual([]);
    expect(await rules("وأرباح مضمونةً", ["أرباح مضمونة"])).toEqual([]);
    expect(await rules("هو الأفضل هنا وأرخص", ["الأفضل"])).toEqual([]);
  });
});
