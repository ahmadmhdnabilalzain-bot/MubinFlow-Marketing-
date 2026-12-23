// No silent cut (LEDGER 4za): when the picker shows fewer than match, it
// says how many matched and how to ask for the next ones; the order's
// facts reach the catalogue that ranks.
import { beforeEach, describe, expect, it } from "vitest";
import { clearCatalogues, pickForConcept, picksText, registerCatalogue,
  type PickQuery } from "../../src/marketing/services/concept-pick";

let asked: PickQuery | undefined;
const entries = Array.from({ length: 14 }, (_, i) => ({ id: `e${i}`,
  family: "f", name: `n${i}`, summary: "s", mood: ["calm"] }));

describe("the picker never cuts in silence", () => {
  beforeEach(() => {
    clearCatalogues();
    registerCatalogue({ kind: "look", families: () => ["f"],
      pick: (q) => { asked = q; return entries; } });
  });
  it("says how many matched and names the next page", () => {
    const t = picksText(pickForConcept({ elementMood: "calm" }));
    expect(t.match(/^- /gm)).toHaveLength(6);
    expect(t).toContain("14 look entries match; 1 to 6 shown; "
      + "name libraryPage 2 for the next");
  });
  it("shows the page asked for, and the last page says so", () => {
    const two = picksText(pickForConcept({ libraryPage: 2 }));
    expect(two).toContain("look/e6 ");
    expect(two).not.toContain("look/e5 ");
    const last = picksText(pickForConcept({ libraryPage: 3 }));
    expect(last).toContain("14 look entries match; 13 to 14 shown.");
  });
  it("passes the order's facts and the concept's wishes to the source",
    () => {
      pickForConcept({ lookTone: "light", lookMotion: "still",
        lookSide: "right", lookTrade: "Juice bar" },
      { seed: "o-7", trade: "cafe" });
      expect(asked).toMatchObject({ tone: "light", motion: "still",
        side: "right", seed: "o-7" });
      expect(asked!.trade).toMatch(/cafe.*juice bar/);
    });
});
