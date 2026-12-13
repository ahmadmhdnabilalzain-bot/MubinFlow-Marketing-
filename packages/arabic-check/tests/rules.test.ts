import { describe, expect, it } from "vitest";
import { textFindings } from "../src/check";
import { arabicRuns } from "../src/runs";
import { shouldJoin } from "../src/shape";

const kinds = (t: string, d: "western" | "arabic-indic" = "western") =>
  textFindings(t, d).map((f) => f.kind);

describe("text rules", () => {
  it("passes plain Arabic with Western digits", () => {
    expect(kinds("السعر 25 درهم، شكرا؟")).toEqual([]);
  });
  it("flags mixed digit sets in one run", () => {
    const k = kinds("السعر 25 و ٣٠ درهم");
    expect(k).toContain("digits-mixed");
    expect(k).toContain("digits-wrong-set");
  });
  it("flags the other set when the brief chose Arabic-Indic", () => {
    expect(kinds("السعر 25 درهم", "arabic-indic"))
      .toEqual(["digits-wrong-set"]);
    expect(kinds("السعر ٢٥ درهم", "arabic-indic")).toEqual([]);
  });
  it("flags Persian digits as a wrong set", () => {
    expect(kinds("السعر ۲۵ درهم", "arabic-indic"))
      .toEqual(["digits-wrong-set"]);
  });
  it("flags Latin comma, semicolon and question mark", () => {
    const f = textFindings("مرحبا, كيف حالك? نعم; شكرا", "western");
    expect(f.map((x) => x.where.span)).toEqual([",", "?", ";"]);
    expect(f[0]?.where.index).toBe(5);
  });
  it("leaves a thousands comma and Latin text alone", () => {
    expect(kinds("المبلغ 1,000 درهم")).toEqual([]);
    expect(kinds("Hello, world? yes; no")).toEqual([]);
  });
  it("flags direction overrides and presentation forms", () => {
    expect(kinds("‮مرحبا بكم")).toContain("direction");
    expect(kinds("ﻣﺮﺣﺒﺎ")).toContain("presentation-forms");
  });
  it("splits runs at Latin words", () => {
    const r = arabicRuns("مرحبا iPhone بكم\nشكرا");
    expect(r.map((x) => x.text.trim())).toEqual(["مرحبا", "بكم", "شكرا"]);
    expect(r[2]?.line).toBe(1);
  });
});

describe("joining rules", () => {
  it("joins dual letters to the next letter, not alef or waw", () => {
    const t = "مبين";
    expect([0, 1, 2, 3].map((i) => shouldJoin(t, i)))
      .toEqual([true, true, true, true]);
    const u = "دار";
    expect([0, 1, 2].map((i) => shouldJoin(u, i)))
      .toEqual([false, false, false]);
  });
  it("skips marks when finding the neighbour", () => {
    expect(shouldJoin("مَبين", 0)).toBe(true);
  });
  it("does not join across a zero-width non-joiner", () => {
    expect(shouldJoin("م‌بين", 0)).toBe(false);
  });
});
