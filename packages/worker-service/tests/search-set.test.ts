import { describe, expect, it } from "vitest";
import {
  changeSetOf, levelOfGeo, packFiles, setProblems, unwritten,
  type ChangeSet, type FindingIn,
} from "../src/search-set";
import { RULES } from "../../site-audit/src/rules";

const ev = [{ url: "https://client.example/", element: "title" }];
const f = (id: string, level: FindingIn["level"] = "medium",
  count = 1): FindingIn => ({ id, level, owner: "seo-specialist", count,
  evidence: ev });

describe("the change set", () => {
  it("has words in both languages for every audit rule and every "
    + "readiness finding", () => {
    const geo = ["ai-robots-unreachable", "ai-crawler-blocked",
      "ai-crawler-partly", "ai-h1", "ai-thin-html", "ai-answer-first",
      "ai-no-list", "ai-lang", "ai-dir", "ai-no-jsonld", "ai-canonical",
      "ai-no-date"];
    expect(unwritten([...Object.keys(RULES), ...geo].map((i) => f(i))))
      .toEqual([]);
  });
  it("ranks by impact, then places, then id; one item per id", () => {
    const s = changeSetOf("https://client.example/", "2026-12-20", [
      f("title-length", "low", 9), f("title-missing", "high", 2),
      f("desc-missing", "medium", 5), f("title-missing", "high", 2),
      f("h1-missing", "medium", 5)]);
    expect(s.items.map((i) => i.id)).toEqual(["title-missing",
      "desc-missing", "h1-missing", "title-length"]);
    expect(setProblems(s)).toEqual([]);
  });
  it("sorts the four sections in the pack, English and Arabic", () => {
    const s = changeSetOf("https://client.example/", "2026-12-20",
      [f("redirect-chain"), f("title-missing", "high"),
        f("hreflang-missing"), { ...f("ai-no-jsonld"), evidence: [] }]);
    const files = packFiles(s);
    expect(Object.keys(files).sort()).toEqual(["README.md",
      "change-set.ar.md", "change-set.en.md", "change-set.json",
      "guide.ar.md", "guide.en.md"]);
    expect(files["change-set.en.md"]).toContain("Technical health");
    expect(files["change-set.en.md"]).toContain(
      "Visibility in smart answer engines");
    expect(files["guide.en.md"]).toContain("we do not host");
  });
  it("shows English where the Arabic group has no passing record "
    + "(LEDGER 4me)", () => {
    const s = changeSetOf("https://client.example/", "2026-12-20",
      [f("title-missing", "high")]);
    expect(s.arabicShown).toBe(false);
    expect(s.items[0]!.title.ar).toBe(s.items[0]!.title.en);
  });
  it("maps the AI reading's levels to impact", () => {
    expect([levelOfGeo("fix"), levelOfGeo("check"), levelOfGeo("note")])
      .toEqual(["high", "medium", "low"]);
  });
});

describe("planted faults are refused", () => {
  const good = (): ChangeSet => changeSetOf("https://client.example/",
    "2026-12-20", [f("title-missing", "high")]);
  it("an empty set", () => {
    expect(setProblems({ ...good(), items: [] })[0]).toMatch(/no change/);
  });
  it("an item with no English", () => {
    const s = good();
    s.items[0]!.fix.en = " ";
    expect(setProblems(s).join()).toMatch(/English is empty/);
  });
  it("an item the store has no Arabic for", () => {
    const s = good();
    s.items[0]!.id = "made-up-rule";
    expect(setProblems(s).join()).toMatch(/Arabic title is missing/);
  });
  it("an item with no place it was seen", () => {
    const s = good();
    s.items[0]!.evidence = [];
    expect(setProblems(s).join()).toMatch(/no place where it was seen/);
  });
  it("a finding with no words is reported, not dropped silently", () => {
    expect(unwritten([f("brand-new-rule")])).toEqual(["brand-new-rule"]);
  });
});
