import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { marketingClientArabicLines } from "@payroll/contract";
import { themeFiles } from "../src/search-theme-files";
import { SECTOR_TYPES, themeTypes } from "../src/search-theme-types";
import { themeProblems, themesOf, type ThemeSet }
  from "../src/search-themes";
import {
  clientStep, newOrder, SEARCH_STEPS, tick, type SearchOrder,
  type SearchPorts,
} from "../src/search-order";
import { clientApprove } from "../src/search-client";
import type { Approval, FindingIn } from "../src/search-set";

const SITE = "https://bakery.example/";
const BRIEF = { sector: "food", areas: ["dubai", "dubai-marina"],
  goals: ["orders", "ai-answers"] };
const findings: FindingIn[] = [
  { id: "title-missing", level: "high", owner: "seo-specialist", count: 1,
    evidence: [{ url: "https://bakery.example/our-bakery",
      element: "<title>" }] },
  { id: "redirect-chain", level: "medium", owner: "seo-specialist",
    count: 1, evidence: [{ url: "https://bakery.example/sourdough-bread" },
      { url: "https://bakery.example/%D9%85%D8%AE%D8%A8%D8%B2-%D8%AF"
        + "%D8%A8%D9%8A" }] },
];
const make = (f = findings, b = BRIEF): ThemeSet => themesOf({ site: SITE,
  at: "2026-12-21", brief: b, findings: f });

describe("keyword themes (S10)", () => {
  it("makes ten or more terms a theme, English and Arabic side by side",
    () => {
      const s = make();
      expect(s.themes.length).toBeGreaterThan(0);
      for (const t of s.themes) {
        expect(t.terms.length).toBeGreaterThanOrEqual(10);
        const both = t.terms.filter((x) => x.en && x.ar);
        expect(both.length).toBeGreaterThanOrEqual(10);
        expect(both.every((x) => /[\u0600-\u06FF]/.test(x.ar!))).toBe(true);
        expect(both.every((x) => /[a-z]/.test(x.en!))).toBe(true);
      }
      expect(themeProblems(s)).toEqual([]);
    });
  it("keeps every type the client's pages name, and its kin", () => {
    const named = ["bakery", "cafe", "patisserie", "juice", "ice-cream"];
    const s = make([{ id: "title-missing", level: "high", count: 5,
      owner: "seo-specialist", evidence: named.map((n) => ({
        url: `${SITE}${n}` })) }]);
    expect(s.themes.map((t) => t.id).sort()).toEqual(
      named.map((n) => `theme-${n}`).sort());
    const rest = SECTOR_TYPES["food"]!.length - named.length;
    for (const t of themeTypes("food", [{ id: "a", level: "high",
      count: 5, owner: "seo-specialist", evidence: named.map((n) => ({
        url: `${SITE}${n}` })) }], SITE)) {
      expect(t.kin).toHaveLength(rest);
    }
  });
  it("reads the bakery from the client's own pages", () => {
    const t = make().themes.find((x) => x.id === "theme-bakery")!;
    expect(t.basis).toBe("pages");
    expect(t.brief.target).toEqual({ kind: "existing",
      url: "https://bakery.example/our-bakery" });
    const own = t.terms.filter((x) => x.source === "page");
    expect(own.some((x) => x.en === "our bakery" && x.ar === null)).toBe(true);
    expect(own.some((x) => x.ar === "مخبز دبي" && x.en === null)).toBe(true);
  });
  it("puts the form's areas in the terms, in both languages", () => {
    const t = make().themes[0]!;
    const en = t.terms.map((x) => x.en);
    expect(en).toContain("bakery in dubai marina");
    expect(t.terms.some((x) => x.ar === "مخبز في مرسى دبي")).toBe(true);
  });
  it("offers the sector's likeliest types, marked to confirm, when no "
    + "page names one", () => {
    const s = make([], BRIEF);
    expect(s.themes.map((x) => x.basis)).toEqual(["sector pack",
      "sector pack"]);
    expect(s.themes[0]!.brief.target).toEqual({ kind: "new" });
    expect(themeProblems(s)).toEqual([]);
  });
  it("makes no theme for a sector with no pack, and says why", () => {
    const s = make(findings, { ...BRIEF, sector: "other" });
    expect(s.themes).toEqual([]);
    expect(s.note).toMatch(/no sector pack/);
    expect(themeFiles(s, ["en", "ar"])).toEqual({});
  });
  it("invents no statistic: no volume, rank or number in a term", () => {
    const s = make();
    const json = JSON.stringify(s);
    expect(json).not.toMatch(/"(volume(?!\")|searches|rank|difficulty|score)/i);
    expect(s.volume).toBe("no volume data");
    for (const t of s.themes) {
      for (const x of t.terms) expect(`${x.en}${x.ar}`).not.toMatch(/\d/);
    }
    expect(themeFiles(s, ["en", "ar"])["themes/themes.en.md"])
      .toMatch(/No volume data/);
  });
  it("takes every Arabic word from the client store", () => {
    const ar = marketingClientArabicLines("sectors").map((l) => l.ar)
      .concat(marketingClientArabicLines("cities").map((l) => l.ar),
        marketingClientArabicLines("search").map((l) => l.ar));
    const words = new Set(ar.join(" ").split(/\s+/));
    for (const t of make().themes) {
      for (const x of t.terms.filter((y) => y.source !== "page")) {
        for (const w of x.ar!.split(/\s+/)) expect(words.has(w)).toBe(true);
      }
    }
    for (const f of ["search-themes", "search-theme-types",
      "search-theme-files"]) {
      const src = readFileSync(new URL(`../src/${f}.ts`, import.meta.url),
        "utf8");
      expect(src).not.toMatch(/[\u0600-\u06FF]/);
    }
  });
  it("has store words for every type the sector table names", () => {
    const have = new Map(marketingClientArabicLines("sectors")
      .map((l) => [l.id, l.ar]));
    for (const ids of Object.values(SECTOR_TYPES)) {
      for (const id of ids) {
        expect(have.get(`client.sectors.${id}`) ?? "").toMatch(
          /[\u0600-\u06FF]/);
      }
    }
  });
});

describe("content briefs (S11)", () => {
  it("names the page, the goals and what the audit saw on it", () => {
    const b = make().themes.find((x) => x.id === "theme-bakery")!.brief;
    expect(b.head.en).toBe("bakery");
    expect(b.goals.map((g) => g.id)).toEqual(["orders", "ai-answers"]);
    expect(b.goals[0]!.fix.en).toMatch(/order/i);
    expect(b.issues.map((x) => x.id)).toEqual(["title-missing"]);
    expect(b.areas.length).toBeGreaterThan(0);
  });
  it("writes the files in both languages, with the brief", () => {
    const f = themeFiles(make(), ["en", "ar"]);
    expect(Object.keys(f).sort()).toEqual(["themes/themes.ar.md",
      "themes/themes.en.md", "themes/themes.json"]);
    expect(f["themes/themes.en.md"]).toMatch(/### Brief/);
    expect(f["themes/themes.ar.md"]).toMatch(/[\u0600-\u06FF]/);
    expect(f["themes/themes.en.md"]).toMatch(/our-bakery/);
  });
});

const ports = (): SearchPorts => ({
  seen: async (_o: unknown, work: string) =>
    ({ brief: "b", client: "c", work }),
  audit: async (step) => (step === "audit-onpage" ? findings : []),
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: "approved", at: "", notes: [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
});
const rules = { seat: "performance-lead" };
const paid = (brief = BRIEF): SearchOrder => {
  const o = newOrder("S-9", "c9", SITE, false, brief, ["en", "ar"]);
  clientStep(o, "brief"); clientStep(o, "readback", "typed yes");
  clientStep(o, "payment", "evt-9");
  return o;
};

describe("the order reaches the themes", () => {
  it("runs the themes step right after the geo audit", () => {
    const ids = SEARCH_STEPS.map((s) => s.id);
    expect(ids.indexOf("themes")).toBe(ids.indexOf("audit-geo") + 1);
    expect(SEARCH_STEPS[ids.indexOf("themes")]!.who).toBe("agent");
  });
  it("is not run before payment", async () => {
    const o = newOrder("S-8", "c8", SITE, false, BRIEF, ["en", "ar"]);
    const r = await tick(o, ports(), "d", rules);
    expect(r.ran).not.toContain("themes");
  });
  it("puts the theme files in the hand-over pack", async () => {
    const o = paid();
    await tick(o, ports(), "2026-12-21", rules);
    expect(o.themes?.themes.length).toBeGreaterThan(0);
    expect(clientApprove(o).ok).toBe(true);
    await tick(o, ports(), "2026-12-21", rules);
    expect(o.done).toContain("handover");
    expect(Object.keys(o.pack ?? {})).toEqual(expect.arrayContaining([
      "themes/themes.en.md", "themes/themes.ar.md", "themes/themes.json",
      "change-set.en.md"]));
    expect(o.zip?.paths).toContain("themes/themes.json");
  });
  it("leaves the theme files out when the sector has no pack", async () => {
    const o = paid({ ...BRIEF, sector: "other" });
    await tick(o, ports(), "2026-12-21", rules);
    clientApprove(o);
    await tick(o, ports(), "2026-12-21", rules);
    expect(o.themes?.themes).toEqual([]);
    expect(Object.keys(o.pack ?? {}).some((k) => k.startsWith("themes/")))
      .toBe(false);
  });
});

describe("who the pages are written for (4zd)", () => {
  it("heads both theme files with the client's positioning", () => {
    const s = make(findings, { ...BRIEF,
      positioning: ["Buyer: owners of small cafes"] } as typeof BRIEF);
    const files = themeFiles(s, ["en", "ar"]);
    for (const l of ["en", "ar"]) {
      const sheet = files[`themes/themes.${l}.md`]!;
      expect(sheet).toContain("## Write for");
      expect(sheet).toContain("Buyer: owners of small cafes");
    }
    expect(themeFiles(make(), ["en", "ar"])["themes/themes.en.md"])
      .not.toContain("Write for");
  });
});
