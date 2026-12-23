// The element bank (gap-lib-ui) is reached through the maker's picker:
// a concept that names a bank family and a mood gets bank elements, and
// the writer's guide lists the bank's families (LIB-11, 4tj).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  askGuide, clearCatalogues, pickForConcept, picksText, registerCatalogue,
  type CatalogueSource, type PickQuery,
} from "../../src/marketing/services/concept-pick";
import {
  ELEMENT_CATALOGUE, elementFamilies, pickElements,
} from "../../../ui-library/src/elements/catalogue";
import type { KitMood } from "../../../ui-library/src/elements/kit";

const ui: CatalogueSource = { kind: "ui-elements",
  families: elementFamilies,
  pick: (q: PickQuery) => pickElements({
    ...(q.family === undefined ? {} : { family: q.family }),
    ...(q.mood === undefined ? {} : { mood: q.mood as KitMood }),
  }) };
const BANK = ["switches", "loader-looks", "word-motion", "card-looks",
  "button-looks", "surfaces", "fields", "timelines"];

describe("the picker reaches the bank", () => {
  beforeEach(() => { clearCatalogues(); registerCatalogue(ui); });
  afterEach(() => clearCatalogues());

  it("holds at least 354 elements for a maker to draw on", () => {
    expect(ELEMENT_CATALOGUE.length).toBeGreaterThanOrEqual(354);
  });

  it.each(BANK)("answers a concept that asks for %s", (family) => {
    const r = pickForConcept({ elementFamily: family });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = r.picks["ui-elements"]!;
    expect(got.length).toBeGreaterThan(4);
    for (const e of got) {
      expect(e.family).toBe(family);
      expect(e.id).toMatch(/^bank-/);
    }
    expect(picksText(r)).toContain(`ui-elements/${got[0]!.id}`);
  });

  it("narrows a bank family by mood", () => {
    const r = pickForConcept({ elementFamily: "switches",
      elementMood: "bold" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = r.picks["ui-elements"]!;
    expect(got.length).toBeGreaterThan(0);
    expect(got.length).toBeLessThan(pickElements(
      { family: "switches" }).length);
    for (const e of got) expect(e.mood).toContain("bold");
  });

  it("tells a concept writer every bank family by name", () => {
    const guide = askGuide();
    for (const f of BANK) expect(guide).toContain(f);
  });
});
