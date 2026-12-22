import { describe, expect, it } from "vitest";
import {
  CARD_SLOT, cardTypedFacts, MarketingConceptCard, MarketingConceptCards,
} from "../src/marketing-concept-card";

const good = {
  id: "card-p-1", lens: "product-led",
  idea: "Two live screens: {product:1} and {product:2} side by side",
  firstScreen: "The real {product:1} screen fills the right half; the "
    + "{product:2} screen sits below it; the wordmark is top left.",
  headline: "One system for every sector",
  lead: "{product:1} and {product:2} run the work. {action:primary}.",
  look: "Ink ground #10151C, text #F4F6F8 on #10151C, grain.",
  motion: "The two screens slide in from opposite edges.",
  sectorPattern: "suite-first: a visitor expects the suite at once",
};
const bad = (patch: object) => MarketingConceptCard.safeParse(
  { ...good, ...patch });

describe("marketing concept card", () => {
  it("accepts a card whose facts are all slots", () => {
    const r = MarketingConceptCard.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a year", { headline: "Since 2026 we build systems" }],
    ["a web address", { lead: "Visit mubinflow.ae today" }],
    ["a licence", { lead: "DET Dubai Trader Licence No. 1633275" }],
    ["a copyright line", { motion: "\u00a9 QuotesDone fades in" }],
  ])("refuses %s typed into a field", (_n, patch) => {
    expect(bad(patch).success).toBe(false);
  });
  it("lets a slot stand where a fact would be", () => {
    expect(cardTypedFacts("{product:1} {status:1} {action:primary}"))
      .toEqual([]);
    expect("{product:12}".match(CARD_SLOT)).toEqual(["{product:12}"]);
  });
  it("refuses an extra field and a bad id", () => {
    expect(bad({ extra: "x" }).success).toBe(false);
    expect(bad({ id: "card-9" }).success).toBe(false);
  });
  it("takes one to nine cards from a writer (rule 4za)", () => {
    const { id, lens, ...card } = good;
    void id; void lens;
    expect(MarketingConceptCards.safeParse({ cards: [] }).success)
      .toBe(false);
    expect(MarketingConceptCards.safeParse({ cards: [card] }).success)
      .toBe(true);
    expect(MarketingConceptCards.safeParse({ cards: [card, card, card,
      card] }).success).toBe(true);
  });
});
