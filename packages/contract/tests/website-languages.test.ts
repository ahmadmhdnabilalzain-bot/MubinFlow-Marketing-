// LEDGER 5bf: a website brief holds the languages the client chose,
// one or both: none added, none dropped.
import { describe, expect, it } from "vitest";
import { MarketingWebsiteBrief } from "../src/marketing-art-website-brief";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-brief");
const MSA = "Modern Standard Arabic";
const ok = (languages: string[], defaultLanguage: string,
  bothOn?: string) => MarketingWebsiteBrief.safeParse(withPath(good,
  "body.languages", { languages, defaultLanguage,
    ...(bothOn ? { bothOn } : {}) })).success;

describe("a website brief follows the client's language answer", () => {
  it.each([["English"], [MSA]])("accepts %s alone", (one) => {
    expect(ok([one], one)).toBe(true);
  });
  it("accepts both, saying which pages carry each", () => {
    expect(ok(["English", MSA], "English", "every page")).toBe(true);
    expect(ok([MSA, "English"], MSA, "every page")).toBe(true);
  });
  it("refuses two languages with no word on the pages", () => {
    expect(ok(["English", MSA], "English")).toBe(false);
  });
  it("refuses no language, a repeat and an unchosen default", () => {
    expect(ok([], "English")).toBe(false);
    expect(ok(["English", "English"], "English", "all")).toBe(false);
    expect(ok([MSA], "English")).toBe(false);
  });
});
