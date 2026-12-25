// LEDGER 5bf: the change set, the pack, the pages and the report of a
// search order follow the languages the client chose, and no others.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingClientLine } from "@payroll/contract";
import { deliveryZip } from "../src/search-client";
import { figuresText, noFacts } from "../src/search-report";
import { newOrder, tick, type SearchPorts } from "../src/search-order";
import {
  changeSetOf, packFiles, setProblems, type FindingIn,
} from "../src/search-set";

const ARABIC = /[\u0600-\u06FF]/;
const SITE = "https://client.example/";
const BRIEF = { sector: "food", areas: ["dubai"], goals: ["enquiries"] };
const f = (id: string): FindingIn => ({ id, level: "high",
  owner: "seo-specialist", count: 1, evidence: [{ url: SITE }] });
const set = (languages: ("en" | "ar")[], id = "title-missing") =>
  changeSetOf(SITE, "2026-12-24", [f(id)], BRIEF, languages);

describe("search follows the chosen languages", () => {
  it("English only: no Arabic file, line or word", () => {
    const files = packFiles(set(["en"]));
    expect(Object.keys(files).sort()).toEqual(["README.md",
      "change-set.en.md", "change-set.json", "guide.en.md"]);
    for (const t of Object.values(files)) expect(t).not.toMatch(ARABIC);
    expect(setProblems(set(["en"]))).toEqual([]);
  });
  it("Arabic only: no English file or words", () => {
    const files = packFiles(set(["ar"]));
    expect(Object.keys(files).sort()).toEqual(["README.md",
      "change-set.ar.md", "change-set.json", "guide.ar.md"]);
    const json = JSON.parse(files["change-set.json"]!);
    expect(json.items[0].title).toEqual({ ar: expect.stringMatching(ARABIC) });
    expect(json.pages[0].fix.en).toBeUndefined();
    expect(files["README.md"]).not.toMatch(/Everything in this pack/);
    expect(setProblems(set(["ar"]))).toEqual([]);
  });
  it("both: both are whole", () => {
    expect(Object.keys(packFiles(set(["en", "ar"]))).length).toBe(6);
  });
  it("Arabic only is refused when a line has no gated Arabic yet", () => {
    expect(setProblems(set(["ar"], "cro-cta-missing")).join())
      .toMatch(/Arabic title is not yet written/);
  });
  it("the report's figures are in the chosen languages only", () => {
    expect(figuresText(noFacts(), ["en"])).not.toMatch(ARABIC);
    for (const impressions of [0, 40]) {
      const ar = figuresText({ ...noFacts(), searchConsole: {
        state: "read", from: "2026-12-01", to: "2026-12-07", clicks: 0,
        impressions, position: 3 } }, ["ar"]);
      expect(ar).toMatch(ARABIC);
      expect(ar).not.toMatch(/Search Console is|in any search/);
    }
  });
  // 4wa: two lines changed after their gate. They read English until
  // their Arabic passes; this fails the day it does, to be removed.
  it("only the two held Search Console lines read in English", () => {
    const held = JSON.parse(readFileSync(new URL(
      "../../../org/client-arabic/held-list.json", import.meta.url),
      "utf8")).keys as string[];
    for (const [id, state] of [["gsc.none", { state: "not-connected" }],
      ["gsc.failed", { state: "failed", why: "x" }]] as const) {
      expect(held).toContain(`search.report.${id}`);
      const l = marketingClientLine(`search.report.${id}`);
      expect(l.ar).toBe(l.en);
      expect(figuresText({ ...noFacts(), searchConsole: state }, ["ar"]))
        .toContain(l.en);
    }
    expect(held.filter((k) => k.startsWith("search.report.")))
      .toEqual(["search.report.gsc.failed", "search.report.gsc.none"]);
  });
  it("an order with no language answer stops and says why", async () => {
    const o = newOrder("S-1", "c1", SITE, false, BRIEF);
    o.done = ["brief", "readback", "payment"]; o.paid = true;
    const ports = { audit: async () => [f("title-missing")],
      approve: async () => { throw new Error("not reached"); },
      store: async () => {} } as SearchPorts;
    await tick(o, ports, "2026-12-24",
      { seat: "performance-lead", escalateTo: "x", maxReturns: 1 });
    expect(o.log.join()).toMatch(/no language answer/);
    expect(o.set).toBeUndefined();
  });
});

describe("the delivery zip", () => {
  it("holds guide pages and pack sheets of the chosen language only", () => {
    const pack = packFiles(set(["ar"]));
    const z = deliveryZip(pack, ["ar"]);
    expect(z.paths.filter((p) => /^guide\//.test(p)
      && !p.startsWith("guide/ar/"))).toEqual([]);
    expect(z.paths.some((p) => p.endsWith(".en.md"))).toBe(false);
    const en = deliveryZip(packFiles(set(["en"])), ["en"]);
    expect(en.paths.some((p) => p.includes("/ar/"))).toBe(false);
  });
});
