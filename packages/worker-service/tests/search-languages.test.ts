// LEDGER 5bf: the change set, the pack, the pages and the report of a
// search order follow the languages the client chose, and no others.
import { describe, expect, it } from "vitest";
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
  it("an order with no language answer stops and says why", async () => {
    const o = newOrder("S-1", "c1", SITE, false, BRIEF);
    o.done = ["brief", "readback", "payment"]; o.paid = true;
    const ports = { audit: async () => [f("title-missing")],
      seen: async (_o: unknown, work: string) =>
        ({ brief: "b", client: "c", work }),
      approve: async () => { throw new Error("not reached"); },
      store: async () => {},
    storeZip: async () => "zips/c1/stand-in.zip" } as SearchPorts;
    await tick(o, ports, "2026-12-24", { seat: "performance-lead" });
    expect(o.log.join()).toMatch(/no language answer/);
    expect(o.set).toBeUndefined();
  });
});

describe("the delivery zip", () => {
  it("holds the guide and pack sheets of the chosen language only",
    async () => {
    const pack = packFiles(set(["ar"]));
    const z = await deliveryZip(pack, ["ar"]);
    expect(z.paths.filter((p) => p.startsWith("guide/")))
      .toEqual(["guide/website-guide-ar.pdf"]);
    expect(z.paths.some((p) => p.endsWith(".en.md"))).toBe(false);
    const en = await deliveryZip(packFiles(set(["en"])), ["en"]);
    expect(en.paths.filter((p) => p.startsWith("guide/")))
      .toEqual(["guide/website-guide-en.pdf"]);
  }, 60_000);
});
