// The copy checker on stand-in English and Arabic ad and post copy:
// each fault named, with its place.
import { describe, expect, it } from "vitest";
import {
  COPY_LIMITS, COPY_SOURCES, checkCopyFor, copyCounts, copyLength,
  hashtagsIn, mentionsIn, offsetAtCount, type CopyResult,
} from "../src/index";

const run = (id: string, text: string): CopyResult => {
  const r = checkCopyFor(id, { text });
  if ("refused" in r) throw new Error(r.message);
  return r;
};
const rules = (r: CopyResult) => r.findings.map((f) => f.rule);

describe("counting", () => {
  it("counts an emoji sequence as one grapheme, many code points", () => {
    const family = "👨‍👩‍👧"; // man ZWJ woman ZWJ girl
    expect(copyCounts(family)).toEqual(
      { codepoints: 5, graphemes: 1, utf16: 8 });
  });
  it("counts Arabic letters and marks as code points", () => {
    // "مَرْحَبًا": 5 letters and 4 marks
    const t = "مَرْحَبًا";
    expect(copyCounts(t).codepoints).toBe(9);
    expect(copyCounts(t).graphemes).toBe(5);
  });
  it("counts as X does: Arabic 1, emoji 2, a link 23", () => {
    expect(copyLength("مرحبا", "x-weighted")).toBe(5);
    expect(copyLength("hi 😀", "x-weighted")).toBe(5);
    expect(copyLength("see https://example.com/a/very/long/path",
      "x-weighted")).toBe(4 + 23);
    expect(copyLength("日本", "x-weighted")).toBe(4);
  });
  it("counts as TikTok ads do: emoji 2, ends trimmed, wide 2", () => {
    expect(copyLength("  hi 😀  ", "tiktok-ad")).toBe(5);
    expect(copyLength("日本", "tiktok-ad")).toBe(4);
    expect(copyLength("a b", "tiktok-ad")).toBe(3);
  });
  it("counts wide letters as 2 for Google, Arabic as 1", () => {
    expect(copyLength("日本語", "double-width")).toBe(6);
    expect(copyLength("عرض خاص", "double-width")).toBe(7);
  });
  it("finds hashtags and mentions, Arabic included", () => {
    const t = "عرض #رمضان_كريم و #Eid2026 @brand.ae a@b.com #123";
    expect(hashtagsIn(t).map((h) => h.text)).toEqual(
      ["#رمضان_كريم", "#Eid2026"]);
    expect(mentionsIn(t).map((m) => m.text)).toEqual(["@brand.ae"]);
  });
  it("gives the offset where the count is passed", () => {
    expect(offsetAtCount("abcdef", "codepoints", 4)).toBe(4);
    expect(offsetAtCount("abc", "codepoints", 4)).toBe(3);
    expect(offsetAtCount("ab😀cd", "tiktok-ad", 3)).toBe(2);
  });
});

describe("Google search ad copy", () => {
  it("passes a 30-character headline", () => {
    const r = run("google-ads.rsa-headline", "a".repeat(30));
    expect(r.ok).toBe(true);
    expect(r.findings).toEqual([]);
  });
  it("names a 31st character and where it starts", () => {
    const r = run("google-ads.rsa-headline", "a".repeat(30) + "XYZ");
    expect(r.ok).toBe(false);
    expect(r.findings[0]).toMatchObject({ rule: "over-max",
      level: "fault", start: 30, end: 33, excerpt: "XYZ",
      count: 33, limit: 30 });
    expect(r.findings[0]!.message).toContain("from character 31");
  });
  it("refuses an Arabic description over 90", () => {
    const r = run("google-ads.rsa-description", "ع".repeat(91));
    expect(rules(r)).toContain("over-max");
  });
});

describe("Instagram captions", () => {
  const tags = "#a1 #b2 #c3 #d4 #e5 #f6 #g7";
  it("names the sixth hashtag as where the extra ones begin", () => {
    const text = "New drop " + tags;
    const f = run("instagram.caption", text).findings
      .find((x) => x.rule === "too-many-hashtags")!;
    expect(f).toMatchObject({ level: "fault", count: 7, limit: 5,
      start: text.indexOf("#f6"), excerpt: "#f6 #g7" });
  });
  it("accepts five hashtags", () => {
    const r = run("instagram.caption", "Hello #a1 #b2 #c3 #d4 #e5");
    expect(rules(r)).not.toContain("too-many-hashtags");
  });
  it("tells where 'more' hides the text, as advice not a fault", () => {
    const text = "x".repeat(130);
    const r = run("instagram.caption", text);
    expect(r.ok).toBe(true);
    expect(r.findings[0]).toMatchObject({ rule: "cut-by-more",
      level: "advice", start: 125, end: 130 });
  });
  it("refuses a caption over 2,200", () => {
    const r = run("instagram.caption", "y".repeat(2201));
    expect(r.findings.map((f) => f.rule)).toContain("over-max");
    expect(r.ok).toBe(false);
  });
  it("keeps 10 percent clear for Arabic cut by width", () => {
    const near = run("instagram.bio", "ع".repeat(140));
    expect(rules(near)).toEqual([]);
    const cap = run("instagram.caption", "ع".repeat(2100));
    expect(rules(cap)).toContain("arabic-width-margin");
  });
});

describe("paid social copy", () => {
  it("advises on a Meta headline over 27, not a refusal", () => {
    const r = run("meta-ads.headline", "Ramadan offers for the whole "
      + "family");
    expect(r.ok).toBe(true);
    expect(r.findings[0]).toMatchObject({ rule: "over-recommended",
      level: "advice", limit: 27, start: 27 });
  });
  it("refuses a TikTok ad caption over 100 as TikTok counts", () => {
    const r = run("tiktok-ads.caption", "😀".repeat(51));
    expect(r.findings[0]).toMatchObject({ rule: "over-max", count: 102,
      start: 100 });
  });
  it("counts the X link as 23, not its length", () => {
    const r = run("x.post", "a".repeat(250) + " https://example.com/x");
    expect(r.length).toBe(250 + 1 + 23);
    expect(r.findings).toEqual([]);
  });
  it("refuses an X post over 280 and names where", () => {
    const r = run("x.post", "ع".repeat(285));
    expect(r.findings[0]).toMatchObject({ rule: "over-max",
      start: 280, end: 285 });
  });
  it("refuses an empty text", () => {
    expect(rules(run("x.post", "   "))).toEqual(["empty"]);
  });
});

describe("refusals and data", () => {
  it("refuses an unknown limit and a non-text input", () => {
    expect(checkCopyFor("nope", { text: "a" })).toMatchObject(
      { refused: true, code: "unknown-limit" });
    expect(checkCopyFor("x.post", { text: 5 })).toMatchObject(
      { refused: true, code: "invalid-input" });
    expect(checkCopyFor("x.post", { text: "a", extra: 1 })).toMatchObject(
      { refused: true, code: "invalid-input" });
  });
  it("has unique ids, valid rows, and a source for each page", () => {
    const ids = COPY_LIMITS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of COPY_LIMITS) {
      for (const f of Object.values(l.facts)) {
        if (f.src) expect(COPY_SOURCES[f.src]).toBeDefined();
        else expect(f.basis).toBeTruthy();
      }
      expect(l.max ?? l.recommendedMax).toBeDefined();
    }
  });
});
