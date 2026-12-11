import { describe, expect, it } from "vitest";
import { lintCopy } from "../src/index";
import { fixture, rules, words } from "./helpers";

describe("clean copy", () => {
  it("English plain copy has no findings", async () => {
    const r = await lintCopy(fixture("en-clean.txt"));
    expect(r.findings).toEqual([]);
    expect(r.verdict.result).toBe("no_signs_found");
    expect(r.pass).toBe(true);
  });
  it("Arabic plain copy has no findings", async () => {
    const r = await lintCopy(fixture("ar-clean.txt"));
    expect(r.findings).toEqual([]);
    expect(r.pass).toBe(true);
  });
});

describe("English claims", () => {
  it("names the rule and the words", async () => {
    const r = await lintCopy(fixture("en-claims.txt"));
    expect(words(r.findings, "claim-superlative")).toContain("best");
    expect(words(r.findings, "claim-compliance"))
      .toEqual(expect.arrayContaining(["certified", "regulator approved"]));
    expect(words(r.findings, "claim-health"))
      .toEqual(expect.arrayContaining(["cures", "lose 8 kg in"]));
    expect(words(r.findings, "claim-finance"))
      .toEqual(expect.arrayContaining(["guaranteed returns",
        "12% return"]));
    expect(r.pass).toBe(false);
  });
});

describe("Arabic claims", () => {
  it("finds superlative, certification, health and finance", async () => {
    const r = await lintCopy(fixture("ar-claims.txt"));
    expect(rules(r.findings)).toEqual(["claim-compliance",
      "claim-finance", "claim-health", "claim-superlative"]);
    expect(words(r.findings, "claim-finance"))
      .toEqual(expect.arrayContaining(["أرباح مضمونة", "وبدون مخاطر"]));
  });
  it("matches through marks and letter variants", async () => {
    const r = await lintCopy("هذا الدَّواء يُعَالِجُ كلّ شيء ويعالج");
    expect(words(r.findings, "claim-health").length).toBe(2);
  });
});

describe("Arabic punctuation and numerals", () => {
  it("flags a Latin comma and mixed digits", async () => {
    const r = await lintCopy("نفتح غدا, الساعة ٩ صباحا وبسعر 14 درهما");
    expect(words(r.findings, "ai-tell-10")).toEqual([","]);
    expect(words(r.findings, "ai-tell-10-numerals")).toEqual(["14"]);
  });
});

describe("proven claims", () => {
  it("clears a claim the log covers and says so", async () => {
    const t = "The largest rooftop pool in Dubai Marina is open.";
    const r = await lintCopy(t, {
      proven: ["largest rooftop pool in Dubai Marina"] });
    expect(r.findings).toEqual([]);
    expect(r.cleared.map((f) => f.words)).toEqual(["largest"]);
  });
  it("does not clear the same word elsewhere", async () => {
    const t = "Largest pool here. Our largest sale ever.";
    const r = await lintCopy(t, { proven: ["Largest pool here"] });
    expect(words(r.findings, "claim-superlative")).toEqual(["largest"]);
  });
});

describe("ai tells", () => {
  it("English families and verdict", async () => {
    const r = await lintCopy(fixture("en-tells.txt"));
    expect(rules(r.findings)).toEqual(expect.arrayContaining(
      ["ai-tell-2", "ai-tell-3", "ai-tell-6", "ai-tell-9"]));
    expect(r.verdict.result).toBe("fail");
    expect(r.verdict.reasons).toContain("a sign from family 9");
  });
  it("Arabic families including family 10", async () => {
    const r = await lintCopy(fixture("ar-tells.txt"));
    expect(rules(r.findings)).toEqual(expect.arrayContaining(
      ["ai-tell-1", "ai-tell-2", "ai-tell-3", "ai-tell-6",
        "ai-tell-10"]));
    expect(words(r.findings, "ai-tell-10")).toEqual(
      expect.arrayContaining(["تم افتتاح", "بشكل سريع"]));
  });
});
