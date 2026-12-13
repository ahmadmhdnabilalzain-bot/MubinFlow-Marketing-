import { describe, expect, it } from "vitest";
import { lintCopy } from "../src/index";
import { fixture, rules, words } from "./helpers";

const f11 = (r: { findings: { rule: string; family?: number }[] }) =>
  r.findings.filter((f) => f.family === 11);

describe("family 11, English", () => {
  it("finds each shape the before lines carry", async () => {
    const r = await lintCopy(fixture("en-family11-before.txt"));
    expect(rules(r.findings)).toEqual(expect.arrayContaining(
      ["ai-tell-11", "ai-tell-11-mic-drop"]));
    const w = words(r.findings, "ai-tell-11").map((s) => s.toLowerCase());
    for (const want of ["let's dive", "can potentially help",
      "it is important to note that", "at its core",
      "from boutiques to brands", "evolving landscape",
      "the future of dining is bright"]) {
      expect(w).toContain(want);
    }
    expect(words(r.findings, "ai-tell-11-mic-drop")).toEqual(
      ["Early. Every day."]);
  });
  it("finds nothing in the rebuilt after lines", async () => {
    const r = await lintCopy(fixture("en-family11-after.txt"));
    expect(f11(r)).toEqual([]);
  });
  it("reports as warnings, never errors", async () => {
    const r = await lintCopy(fixture("en-family11-before.txt"));
    expect(f11(r).length).toBeGreaterThan(0);
    expect(r.findings.filter((f) => f.family === 11
      && f.severity !== "warning")).toEqual([]);
  });
  it("does not flag plain ranges or a single hedge", async () => {
    const r = await lintCopy(
      "Open from Monday to Friday. Deliveries may take two days.");
    expect(f11(r)).toEqual([]);
  });
});

describe("family 11, Arabic", () => {
  it("finds signposting, hedges, intensifiers and endings", async () => {
    const r = await lintCopy(fixture("ar-family11-before.txt"));
    expect(words(r.findings, "ai-tell-11")).toEqual(
      expect.arrayContaining(["دعونا نستكشف", "قد تساهم", "للغاية",
        "في نهاية المطاف", "المستقبل مشرق"]));
  });
  it("finds nothing in the rebuilt after lines", async () => {
    const r = await lintCopy(fixture("ar-family11-after.txt"));
    expect(f11(r)).toEqual([]);
  });
});
