import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingArabicNormalise, marketingCarriesArabic,
} from "../../src/marketing/arabic";

const norm = marketingArabicNormalise;

describe("marketingCarriesArabic", () => {
  it("is true for an Arabic letter, in any block", () => {
    for (const t of ["مرحبا", "Hello مرحبا", "ﻣﺮﺣﺒﺎ", "ݐ", "ࢠ", "ﷲ", "x ب y"]) {
      expect(marketingCarriesArabic(t)).toBe(true);
    }
  });
  it("is false for Latin digits, punctuation and spaces alone", () => {
    for (const t of ["", "  ", "123", "!?.", "«»", "Hello world",
      "\u200F", "-+%"]) {
      expect(marketingCarriesArabic(t)).toBe(false);
    }
  });
  it("is true for Arabic digits, punctuation, marks and tatweel alone", () => {
    for (const t of ["١٢٣", "۱۲۳", "،؛؟", "ـ", "\u064B\u0651"]) {
      expect(marketingCarriesArabic(t)).toBe(true);
    }
  });
  it("is false for what is not text, and never throws", () => {
    for (const t of [undefined, null, 5, {}, [], Symbol("x")]) {
      expect(marketingCarriesArabic(t as never)).toBe(false);
    }
  });
});

describe("marketingArabicNormalise: forms that must become equal", () => {
  const same: [string, string][] = [
    ["أحمد", "احمد"], ["إحمد", "احمد"], ["آحمد", "احمد"], ["ٱحمد", "احمد"],
    ["مدرسة", "مدرسه"], ["على", "علي"], ["الى", "الي"],
    ["مُحَمَّد", "محمد"], ["جمـــيل", "جميل"],
    ["ﻣﺮﺣﺒﺎ", "مرحبا"], ["ﻻ", "لا"], ["ﷲ", "الله"],
    ["١٢٣", "123"], ["۱۲۳", "123"], ["٠٩", "09"],
    ["Hello, World!", "hello world"], ["«مرحبا»", "مرحبا"],
    ["مرحبا،", "مرحبا"], ["كيف؟", "كيف"], ["a   b\tc\n", "a b c"],
    ["‎abc‏", "abc"], ["‪abc‬", "abc"],
    ["1,000", "1000"], ["1٬000", "1000"], ["3٫5", "3.5"],
    ["ی", "ي"], ["ک", "ك"], ["don't", "dont"],
    ["Ｈｅｌｌｏ", "hello"], ["  مرحبا   بك  ", "مرحبا بك"],
  ];
  it.each(same)("%s equals %s", (a, b) => {
    expect(norm(a)).toBe(norm(b));
  });
});

describe("marketingArabicNormalise: forms that must stay different", () => {
  const apart: [string, string][] = [
    ["علم", "عالم"], ["كتاب", "كاتب"], ["123", "124"], ["ب", "ت"],
    ["سعر", "سعير"], ["مدرسة", "مدرس"], ["جميل", "جمال"],
    ["3.5", "35"], ["مؤمن", "مومن"], ["سائل", "سايل"],
    ["a-b", "ab"], ["50", "5"],
  ];
  it.each(apart)("%s differs from %s", (a, b) => {
    expect(norm(a)).not.toBe(norm(b));
  });
});

describe("marketingArabicNormalise: properties", () => {
  const arabicish = fc.stringMatching(
    /^[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿a-zA-Z0-9 ,.!?'‎‏]{0,40}$/);
  it("is idempotent", () => {
    fc.assert(fc.property(arabicish, (s) => {
      expect(norm(norm(s))).toBe(norm(s));
    }), { numRuns: 500 });
    fc.assert(fc.property(fc.string({ unit: "binary" }), (s) => {
      expect(norm(norm(s))).toBe(norm(s));
    }), { numRuns: 500 });
  });
  it("never leaves a diacritic, a tatweel or a double space", () => {
    fc.assert(fc.property(arabicish, (s) => {
      const n = norm(s);
      expect(n).not.toMatch(/[ً-ٟـٰ]/);
      expect(n).not.toMatch(/ {2}/);
      expect(n).toBe(n.trim());
    }), { numRuns: 500 });
  });
  it("gives text that is not text an empty string", () => {
    for (const t of [undefined, null, 5, {}, []]) {
      expect(norm(t as never)).toBe("");
    }
  });
});
