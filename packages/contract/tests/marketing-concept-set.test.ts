// The card path's pictures (LEDGER 4yg): one concept with `cardPick`.
import { describe, expect, it } from "vitest";
import {
  MarketingWebsiteConceptPictures,
  marketingChosenDesign,
} from "../src/marketing-art-website-concept-pictures";
import { loadFixture } from "./marketing-fixture";

const five = loadFixture("website-concept-pictures");
const ID = "drum-glow";

const PICTURE = { file: "docs/card-preview/drum-glow/preview.png",
  sha256: `sha256:${"a".repeat(64)}`, readerOutcome: "passed",
  fixes: { menu: ["Home"] } };

/** A card's document: the one concept and the picture it was picked
 * from, with no review of five pictures. */
function card() {
  const d = structuredClone(five);
  const b = d.body;
  const concepts = b.concepts.filter((c: { id: string }) => c.id === ID);
  d.body = { concepts,
    cardPick: { id: ID, picture: structuredClone(PICTURE) } };
  d.envelope.builtFrom = d.envelope.builtFrom.filter(
    (r: { artifact: string }) => r.artifact === "website-concept");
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
  it("refuses a card's document that claims a ranking", () => {
    const d = card();
    d.body.ranking = five.body.ranking;
    expect(ok(d)).toBe(false);
  });
  it("still asks a document of five for its ranking", () => {
    const d = structuredClone(five);
    delete d.body.ranking;
    expect(ok(d)).toBe(false);
  });
  it("refuses one concept with no card pick", () => {
    const d = card();
    delete d.body.cardPick;
    expect(ok(d)).toBe(false);
  });
  it("refuses a concept other than the card", () => {
    const d = card();
    d.body.cardPick = { id: "cup-layers", picture: PICTURE };
    expect(ok(d)).toBe(false);
  });
  it("refuses five concepts beside a card pick", () => {
    const d = structuredClone(five);
    d.body.cardPick = { id: ID, picture: PICTURE };
    expect(ok(d)).toBe(false);
  });
});
