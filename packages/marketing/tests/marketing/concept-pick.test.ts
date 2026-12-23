// The maker's picker (LIB-11, 4tj): the concept's family and mood ask the
// registered catalogues; an unknown family is refused in words; a second
// kind joins by registering, with no edit to the picker.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  askGuide, askOf, askProblems, clearCatalogues, pickForConcept,
  picksText, registerCatalogue,
  registeredKinds, type CatalogueSource, type PickQuery,
} from "../../src/marketing/services/concept-pick";
import {
  families, pick, type Mood as SceneMood,
} from "../../../env-scenes/src/catalogue";
import {
  elementFamilies, pickElements,
} from "../../../ui-library/src/elements/catalogue";
import type { KitMood } from "../../../ui-library/src/elements/kit";

const ui: CatalogueSource = { kind: "ui-elements",
  families: elementFamilies,
  pick: (q: PickQuery) => pickElements({
    ...(q.family === undefined ? {} : { family: q.family }),
    ...(q.mood === undefined ? {} : { mood: q.mood as KitMood }),
  }) };

describe("the concept picker", () => {
  beforeEach(() => { clearCatalogues(); registerCatalogue(ui); });
  afterEach(() => clearCatalogues());

  it("gives a concept with a family and mood its elements", () => {
    const fam = elementFamilies()[0]!;
    const mood = pickElements({ family: fam })[0]!.mood[0]!;
    const r = pickForConcept({ elementFamily: fam, elementMood: mood });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = r.picks["ui-elements"]!;
    expect(got.length).toBeGreaterThan(0);
    for (const e of got) {
      expect(e.family).toBe(fam);
      expect(e.mood).toContain(mood);
    }
    expect(picksText(r)).toContain(`ui-elements/${got[0]!.id}`);
  });

  it("refuses an unknown family in words", () => {
    const r = pickForConcept({ elementFamily: "sofas" });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.message).toMatch(/family "sofas".*which no catalogue holds/);
    expect(r.message).toContain(elementFamilies()[0]!);
  });

  it("refuses an unknown mood in words", () => {
    const r = pickForConcept({ elementMood: "loud" });
    expect(r.ok === false && r.message).toMatch(/mood "loud"/);
  });

  it("refuses when no catalogue is registered", () => {
    clearCatalogues();
    const r = pickForConcept({ elementFamily: "buttons" });
    expect(r.ok === false && r.message).toMatch(/no element catalogue/);
  });

  it("offers no stored layout: only entries, never pages", () => {
    const r = pickForConcept({});
    if (!r.ok) throw new Error(r.message);
    const keys = new Set(Object.values(r.picks).flat()
      .flatMap((e) => Object.keys(e)));
    for (const k of ["layout", "page", "html", "download", "zip"]) {
      expect(keys.has(k)).toBe(false);
    }
  });

  it("a second kind plugs in by registering, picker untouched", () => {
    registerCatalogue({ kind: "scenes-3d", families: () => ["cafe"],
      pick: (q) => (!q.family || q.family === "cafe") ? [{ id: "s1",
        family: "cafe", name: "Counter", summary: "a steamed counter",
        mood: ["calm"] }] : [] });
    expect(registeredKinds()).toEqual(["ui-elements", "scenes-3d"]);
    const r = pickForConcept({ elementFamily: "cafe",
      elementMood: "calm" });
    if (!r.ok) throw new Error(r.message);
    expect(Object.keys(r.picks)).toEqual(["scenes-3d"]);
    expect(pickForConcept({ elementFamily: "cafe" }).ok).toBe(true);
  });

  it("reads the ask from the concept, trimmed and lower-cased", () => {
    expect(askOf({ elementFamily: " Buttons ", elementMood: 3 }))
      .toEqual({ family: "buttons", mood: undefined,
      by: { elementFamily: "buttons" } });
    expect(askOf(null).family).toBeUndefined();
  });

  it("a scene catalogue registers as a second kind and is picked", () => {
    registerCatalogue({ kind: "scene", families,
      pick: (q: PickQuery) => pick({
        ...(q.family === undefined ? {} : { family: q.family }),
        ...(q.mood === undefined ? {} : { mood: q.mood as SceneMood }),
      }) });
    const r = pickForConcept({ elementFamily: "finish",
      elementMood: "bold" });
    if (!r.ok) throw new Error(r.message);
    expect(Object.keys(r.picks)).toEqual(["scene"]);
    expect(r.picks.scene!.every((e) => e.family === "finish")).toBe(true);
  });

  it("checks a concept's two fields and tells the writer the values",
    () => {
      expect(askProblems({ elementFamily: "buttons",
        elementMood: "calm" }, "c1", true)).toEqual([]);
      expect(askProblems({ elementFamily: "sofas" }, "c1").join())
        .toMatch(/c1: elementFamily "sofas" is not held/);
      expect(askProblems({}, "c1")).toEqual([]);
      expect(askProblems({}, "c1", true).join("\n"))
        .toMatch(/name elementFamily[\s\S]*name elementMood/);
      expect(askGuide()).toMatch(/elementFamily[\s\S]*buttons/);
    });

  it("a source with its own field is asked only when named", () => {
    registerCatalogue({ kind: "style", field: "styleFamily",
      families: () => ["cafes"], pick: (q) => (!q.family
        || q.family === "cafes") ? [{ id: "st1", family: "cafes",
          name: "Souk", summary: "a warm ledger", mood: ["calm"] }] : [] });
    const none = pickForConcept({ elementFamily: "buttons" });
    if (!none.ok) throw new Error(none.message);
    expect(Object.keys(none.picks)).toEqual(["ui-elements"]);
    const both = pickForConcept({ elementFamily: "buttons",
      styleFamily: "cafes", elementMood: "calm" });
    if (!both.ok) throw new Error(both.message);
    expect(Object.keys(both.picks)).toEqual(["ui-elements", "style"]);
    const bad = pickForConcept({ styleFamily: "zoos" });
    expect(bad.ok === false && bad.message)
      .toMatch(/styleFamily "zoos".*cafes/);
    expect(askProblems({}, "c", ["elementFamily", "styleFamily"]).join())
      .toMatch(/name elementFamily[\s\S]*name styleFamily/);
    expect(askProblems({}, "c")).toEqual([]);
    expect(askGuide()).toMatch(/styleFamily` \(one of cafes\)/);
  });
});
