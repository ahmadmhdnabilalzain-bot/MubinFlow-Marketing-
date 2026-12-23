// LEDGER 4me: the groups moved out of code (sector, city and occasion
// names, printed deliverables, app pages) are in the store, and a group
// with no passing gate record reads its English in the Arabic place.
import { describe, expect, it } from "vitest";
import {
  MARKETING_CLIENT_ARABIC_GATED, marketingClientArabicGroups,
  marketingClientArabicLines, marketingClientLine,
} from "../src";

const GROUPS = ["sectors", "cities", "occasions", "print-labels",
  "invoice", "terms-plain", "email-footer", "service-names",
  "brand-guide", "logo-guide", "app-start-ads", "app-start-social",
  "app-study", "app-setup", "app-finish", "app-orders"];
const ARABIC = /[\u0600-\u06FF]/;

describe("groups moved out of code", () => {
  it.each(GROUPS)("%s is in the store with both languages", (g) => {
    expect(marketingClientArabicGroups()).toContain(g);
    const lines = marketingClientArabicLines(g);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      expect(l.en, l.id).not.toBe("");
      expect(l.ar, l.id).not.toBe("");
    }
  });
  it.each(GROUPS)("%s: the client reads English until gated", (g) => {
    const gated = MARKETING_CLIENT_ARABIC_GATED.includes(g);
    for (const l of marketingClientArabicLines(g)) {
      const id = l.id.replace(/^client\./, "");
      const shown = marketingClientLine(id).ar;
      if (gated) expect(shown, id).toBe(l.ar);
      else expect(shown, id).toBe(l.en);
    }
  });
  it("a group's filed Arabic is Arabic, bar names kept in Latin", () => {
    const bare = marketingClientArabicLines("sectors");
    expect(bare.every((l) => ARABIC.test(l.ar))).toBe(true);
  });
});
