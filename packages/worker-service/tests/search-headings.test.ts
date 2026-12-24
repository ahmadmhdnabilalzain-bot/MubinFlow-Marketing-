// LEDGER 5bf: the weekly notes and the headings of the geo and theme
// files follow the order's language. The store gives each heading; here
// it is stood in for, so the chosen side shows.
import { describe, expect, it, vi } from "vitest";

vi.mock("@payroll/contract", async (real) => {
  const c = await real<typeof import("@payroll/contract")>();
  return { ...c, marketingClientLine: (id: string,
    v?: Record<string, string | number>) =>
    /^search(-weekly)?\.(themes|geo|title|gsc|source)/.test(id)
      ? { en: `EN:${id}`, ar: `AR:${id}` } : c.marketingClientLine(id, v) };
});

import { geoFilesOf } from "../src/search-geo";
import { arabicAloneReady } from "../src/search-set";
import { themeFiles } from "../src/search-theme-files";
import { weeklyNote } from "../src/search-weekly";

const BRIEF = { sector: "food", areas: ["dubai"], goals: ["enquiries"] };
const R = { from: "2027-01-01", to: "2027-01-07" };
const READ = { site: "https://client.example/", findings: [], pages: [{
  url: "https://client.example/",
  html: "<html lang='en'><title>Bakery</title><body>Bread</body></html>" }] };
const THEMES = { site: READ.site, at: "d", note: "", themes: [{
  id: "t", title: { en: "Bread", ar: "خبز" }, basis: "sector pack",
  terms: [], brief: { target: { kind: "new" }, head: {}, areas: [],
    goals: [], issues: [] } }] } as never;
const note = (langs?: ("en" | "ar")[]) => weeklyNote(1, R,
  { searchConsole: { state: "not-connected" } }, langs);

describe("the weekly note", () => {
  it("is in the order's one language on both sides", () => {
    expect(note(["en"]).ar).toBe(note(["en"]).en);
    expect(note(["ar"]).en).toMatch(/^AR:search-weekly\.title/);
    expect(note(["ar"]).en).toBe(note(["ar"]).ar);
    expect(note(["en", "ar"]).en).not.toBe(note(["en", "ar"]).ar);
  });
});

describe("the file headings", () => {
  it("theme sheets take each language's headings", () => {
    const f = themeFiles(THEMES, ["en", "ar"]);
    for (const k of ["title", "basis", "brief", "page", "newPage",
      "headTerm", "noVolume"]) {
      expect(f["themes/themes.ar.md"]).toContain(`AR:search.themes.${k}`);
      expect(f["themes/themes.en.md"]).toContain(`EN:search.themes.${k}`);
    }
  });
  it("geo files take the main language of the order", () => {
    const ar = geoFilesOf(READ, BRIEF, "d", ["ar"]);
    expect(ar["geo/llms.txt"]).toContain("## AR:search.geo.pages");
    expect(ar["geo/ai-audit-sheet.csv"]).toContain("AR:search.geo.question");
    const both = geoFilesOf(READ, BRIEF, "d", ["en", "ar"]);
    expect(both["geo/llms.txt"]).toContain("## EN:search.geo.pages");
    expect(both["geo/ai-audit-sheet.csv"]).toContain("EN:search.geo.question");
  });
});

it("Arabic alone waits while any heading is still held", () => {
  expect(arabicAloneReady()).toBe(false);
});
