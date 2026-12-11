import { describe, expect, it } from "vitest";
import { diagnose, lcs } from "../src/align";
import { normalise, tokenise, toWesternDigits } from "../src/normalise";

describe("normalise", () => {
  it("drops marks and tatweel", () => {
    expect(normalise("مَرْحَبـــا")).toBe("مرحبا");
  });
  it("folds alef and yaa forms", () => {
    expect(normalise("إلى أحمد آمن")).toBe(normalise("الي احمد امن"));
    expect(normalise("على")).toBe(normalise("علي"));
  });
  it("folds Arabic-Indic and Persian digits to Western", () => {
    expect(toWesternDigits("٠١٢٣٤٥٦٧٨٩ ۰۱۲")).toBe("0123456789 012");
    expect(normalise("٢٠٢٥")).toBe("2025");
  });
  it("drops punctuation and invisible controls", () => {
    expect(tokenise("مرحبا، بكم! ‏في؟").map((t) => t.word))
      .toEqual(["مرحبا", "بكم", "في"]);
  });
  it("keeps the line of each word", () => {
    const t = tokenise("أ ب\nج");
    expect(t.map((x) => x.line)).toEqual([0, 0, 1]);
  });
});

describe("alignment", () => {
  it("finds the words read in order", () => {
    const p = lcs(["a", "b", "c", "d"], ["a", "x", "c", "d"]);
    expect(p.map((x) => x.src)).toEqual([0, 2, 3]);
  });
  it("names a word read with its letters turned round", () => {
    const d = diagnose(["abc", "dd"], ["cba", "dd"]);
    expect(d.kinds).toEqual(["letters-reversed", "ok"]);
  });
  it("names a reversed word order", () => {
    const d = diagnose(["a", "bb", "cc", "dd"], ["dd", "cc", "bb", "a"]);
    expect(d.orderReversed).toBe(true);
  });
});
