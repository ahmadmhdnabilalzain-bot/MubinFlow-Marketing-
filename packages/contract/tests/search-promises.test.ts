// The search service says only what it does: no door to connect Search
// Console, no second read of a site on a chat message, no next report,
// and no promise of appearing in a search engine's summary.
import { describe, expect, it } from "vitest";
import { MARKETING_CLIENT_ARABIC_GATED, marketingClientArabicLines,
  marketingClientLine, marketingClientLineHeld, marketingClientShownLines,
} from "../src/marketing-client-arabic";
import { MARKETING_SERVICES } from "../src/marketing-product";

const PROMISES = /Connect it|read the site again|next month|next week/i;
const ARABIC = /اربطه|من جديد|القادم/;

describe("the search order's words", () => {
  const stored = () => marketingClientArabicLines("search");
  // both lines changed after the gate run, so they are held: English
  it.each(["report.gsc.none", "report.gsc.failed"])(
    "%s promises nothing that no step does", (k) => {
      const l = marketingClientLine(`search.${k}`);
      expect(marketingClientLineHeld(`search.${k}`)).toBe(true);
      expect(l.en).not.toMatch(PROMISES);
      expect(l.ar).toBe(l.en);
    });
  it.each(["gsc.none", "gsc.failed"])(
    "the weekly %s promises nothing either", (k) => {
      const l = marketingClientArabicLines("search-weekly")
        .find((x) => x.id === `client.search-weekly.${k}`)!;
      expect(l.en).not.toMatch(PROMISES);
      expect(l.ar).not.toMatch(ARABIC);
    });
  it("has no line that asks the client to tell the chat", () => {
    expect(stored().map((x) => x.id)).not.toContain(
      "client.search.guide.verify");
  });
  it("shows no Arabic of a group the gate has not approved", () => {
    for (const id of ["search.report.gsc.none", "search-weekly.gsc.none"]) {
      const group = id.slice(0, id.indexOf("."));
      if (MARKETING_CLIENT_ARABIC_GATED.includes(group)) continue;
      const l = marketingClientLine(id);
      expect(l.ar).toBe(l.en);
    }
  });
  it("does not promise a place in Google's summary", () => {
    const l = marketingClientLine("services.search-optimisation.d3");
    expect(l.en).not.toMatch(/appearing/i);
    expect(l.ar).not.toContain("الظهور");
    expect(JSON.stringify(MARKETING_SERVICES))
      .not.toContain("Appearing in the summary");
  });
});

describe("what a page lists of a group (4wa)", () => {
  it("holds the store's lines and the held ones, English in both", () => {
    const all = marketingClientShownLines("search");
    const fix = all.find((l) => l.id === "client.search.report.gsc.none")!;
    expect(fix.ar).toBe(fix.en);
    expect(fix.en).not.toBe("");
    expect(all.length).toBeGreaterThan(
      marketingClientArabicLines("search").length);
    expect(new Set(all.map((l) => l.id)).size).toBe(all.length);
  });
});
