// The written set passes the pack's own limits (LEDGER 4mj): every line
// at most 80 characters, every page at most 300 lines, every page linked
// from the floor's index, and the twin outside the pack with no long
// string. No exemption anywhere: a fault shows.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { MarketingFloorGuidelines } from "@payroll/contract";
import {
  marketingFloorPageProblems, marketingFloorPages,
  marketingLoadFloorGuidelines, marketingWriteFloorGuidelines,
} from "../../src/marketing";
import { FLOOR, floorRoot, goodDraft, studyOf } from "./floor-guide-kit";

/** The lines of a text over 80 characters (as check-lines counts). */
const findLongLines = (text: string, max: number, _name: string) =>
  text.split("\n").flatMap((l, i) => l.length > max ? [i + 1] : []);

const WORDS = "the page keeps its large type steady across every screen "
  .repeat(5).trim();
const LONG = ["a-long-example-one.com", "a-long-example-two.com",
  "a-long-example-three.com", "a-long-example-four.com"];
/** A set of the most the contract allows, each sentence long. */
function big(root: string): MarketingFloorGuidelines {
  const study = studyOf(root);
  const d = goodDraft(study.sites);
  const general = Array.from({ length: 50 }, (_, k) => ({
    ...d.general[k % 10]!, id: `g-${k}`,
    sites: LONG, sentence: `${WORDS} ${k}`
      .slice(0, 255) }));
  return { version: 1, studyHash: study.hash, date: "2026-12-17",
    writer: { vendor: "anthropic", model: "w" },
    checker: { vendor: "anthropic", model: "c" }, rounds: 0,
    sites: [...study.sites.map((s) => ({ id: s.id, sector: s.sector })),
      ...LONG.map((id) => ({ id, sector: study.sites[0]!.sector }))],
    general, sectors: d.sectors } as MarketingFloorGuidelines;
}

describe("the written set keeps the pack's limits", () => {
  it("cuts a long general set into pages under 300 lines", () => {
    const pages = marketingFloorPages(big(floorRoot()));
    const general = pages.filter((p) => p.name.startsWith(
      "guidelines-general"));
    expect(general.length).toBeGreaterThan(1);
    for (const p of pages) {
      expect(p.text.split("\n").length).toBeLessThanOrEqual(300);
      expect(findLongLines(p.text, 80, p.name)).toEqual([]);
    }
    expect(marketingFloorPageProblems(pages)).toEqual([]);
  });
  it("writes pages the index links, and a twin whose strings fit", () => {
    const root = floorRoot();
    const g = big(root);
    marketingWriteFloorGuidelines(root, g);
    const dir = path.join(root, FLOOR);
    const index = readFileSync(path.join(dir, "index.md"), "utf8");
    const pages = readdirSync(dir).filter((f) => /^guidelines-/.test(f));
    expect(pages.length).toBeGreaterThan(3);
    for (const f of pages) expect(index).toContain(`(${f})`);
    const twin = readFileSync(path.join(root, "org/floor-guidelines.json"),
      "utf8");
    expect(findLongLines(twin, 80, "floor-guidelines.json")).toEqual([]);
    expect(marketingLoadFloorGuidelines(root).general[3]!.sentence)
      .toBe(g.general[3]!.sentence);
  });
  it("keeps the hand-written index and swaps only its own block", () => {
    const root = floorRoot();
    const f = path.join(root, FLOOR, "index.md");
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(f, "# Floor\n\nHand-written line.\n");
    marketingWriteFloorGuidelines(root, big(root));
    marketingWriteFloorGuidelines(root, big(root));
    const text = readFileSync(f, "utf8");
    expect(text).toContain("Hand-written line.");
    expect(text.match(/floor-guidelines:start/g)).toHaveLength(1);
  });
  it("sees an unwrapped line and a page over 300 lines", () => {
    const long = "x ".repeat(50);
    expect(marketingFloorPageProblems([{ name: "p.md", text: long }]))
      .toEqual([expect.stringMatching(/p\.md:1: 100 characters/)]);
    const tall = Array.from({ length: 301 }, () => "a").join("\n");
    expect(marketingFloorPageProblems([{ name: "q.md", text: tall }]))
      .toEqual([expect.stringMatching(/q\.md: 301 lines/)]);
  });
});
