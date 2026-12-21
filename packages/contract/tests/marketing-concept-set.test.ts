// The card path's pictures (LEDGER 4yg): one concept with `cardPick`.
import { describe, expect, it } from "vitest";
import {
  MarketingWebsiteConceptPictures,
  marketingChosenDesign,
} from "../src/marketing-art-website-concept-pictures";
import { loadFixture } from "./marketing-fixture";

const five = loadFixture("website-concept-pictures");
const ID = "drum-glow";

/** The pack's example cut to the one picked card. */
function card() {
  const d = structuredClone(five);
  const b = d.body;
  const mine = (rows: { concept: string }[]) =>
    rows.filter((r) => r.concept === ID);
  b.concepts = b.concepts.filter((c: { id: string }) => c.id === ID);
  b.pictures = mine(b.pictures);
  b.promptReview = mine(b.promptReview);
  b.ranking = mine(b.ranking);
  delete b.shortlist;
  delete b.clientPick;
  b.cardPick = { id: ID };
  return d;
}
const ok = (d: unknown) =>
  MarketingWebsiteConceptPictures.safeParse(d).success;

describe("concept pictures on the card path", () => {
  it("accepts the one picked card, which is the chosen design", () => {
    const d = card();
    const r = MarketingWebsiteConceptPictures.safeParse(d);
    expect(r.success ? [] : r.error.issues).toEqual([]);
    expect(marketingChosenDesign(d.body as never, "agency-only")).toBe(ID);
  });
  it("refuses one concept with no card pick", () => {
    const d = card();
    delete d.body.cardPick;
    expect(ok(d)).toBe(false);
  });
  it("refuses a concept other than the card", () => {
    const d = card();
    d.body.cardPick = { id: "cup-layers" };
    expect(ok(d)).toBe(false);
  });
  it("refuses five concepts beside a card pick", () => {
    const d = structuredClone(five);
    d.body.cardPick = { id: ID };
    expect(ok(d)).toBe(false);
  });
});
