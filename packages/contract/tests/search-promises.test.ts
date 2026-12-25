// The search service says only what it does: no door to connect Search
// Console, no second read of a site on a chat message, no next report,
// and no promise of appearing in a search engine's summary.
import { describe, expect, it } from "vitest";
import { MARKETING_CLIENT_ARABIC_GATED, marketingClientArabicLines,
  marketingClientLine } from "../src/marketing-client-arabic";
import { MARKETING_SERVICES } from "../src/marketing-product";

const PROMISES = /Connect it|read the site again|next month|next week/i;
const ARABIC = /اربطه|من جديد|القادم/;

describe("the search order's words", () => {
  it.each(["search.report.gsc.none", "search.report.gsc.failed",
    "search-weekly.gsc.none", "search-weekly.gsc.failed"])(
    "%s promises nothing that no step does", (id) => {
      const l = marketingClientLine(id);
      expect(l.en).not.toMatch(PROMISES);
      expect(l.ar).not.toMatch(ARABIC);
      expect(l.ar).not.toMatch(PROMISES);
    });
  it("has no line that asks the client to tell the chat", () => {
    expect(() => marketingClientLine("search.guide.verify")).toThrow();
  });
  it("keeps the search group's Arabic shown", () => {
    expect(MARKETING_CLIENT_ARABIC_GATED).toContain("search");
    expect(marketingClientArabicLines("search").length).toBeGreaterThan(0);
  });
  it("does not promise a place in Google's summary", () => {
    const l = marketingClientLine("services.search-optimisation.d3");
    expect(l.en).not.toMatch(/appearing/i);
    expect(l.ar).not.toContain("الظهور");
    expect(JSON.stringify(MARKETING_SERVICES))
      .not.toContain("Appearing in the summary");
  });
});
