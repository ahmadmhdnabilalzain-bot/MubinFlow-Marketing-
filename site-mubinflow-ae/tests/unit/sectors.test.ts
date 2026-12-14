import { describe, expect, it } from "vitest";
import { dictionaries } from "../../src/i18n";
import { PRODUCTS } from "../../src/lib/contact";
import { SECTORS, sectorHref } from "../../src/lib/sectors";

describe("sectors", () => {
  it("every sector has copy in both languages and a status word", () => {
    for (const d of Object.values(dictionaries)) {
      for (const s of SECTORS) {
        expect(d.sectors[s.id].name, s.id).not.toBe("");
        expect(d.sectors[s.id].line, s.id).not.toBe("");
        expect(d.stack.status[s.status], s.status).not.toBe("");
      }
      expect(Object.keys(d.sectors).sort()).toEqual(
        SECTORS.map((s) => s.id).sort(),
      );
    }
  });

  it("every card leads to the form with its product, except marketing", () => {
    const external = SECTORS.filter((s) => s.kind === "external");
    expect(external.map((s) => s.id)).toEqual(["marketing"]);
    const forForm = SECTORS.filter((s) => s.kind === "contact").map((s) => s.id);
    expect([...forForm].sort()).toEqual([...PRODUCTS].sort());
    for (const s of SECTORS.filter((x) => x.kind === "contact")) {
      expect(sectorHref(s, "ar")).toBe(`/ar/?product=${s.id}#contact`);
      expect(sectorHref(s, "en")).toBe(`/?product=${s.id}#contact`);
    }
  });

  it("ids are unique and the list can grow without a layout rule", () => {
    expect(new Set(SECTORS.map((s) => s.id)).size).toBe(SECTORS.length);
    // Coming-soon products promise no date and no price.
    for (const s of SECTORS.filter((x) => x.status === "soon")) {
      for (const d of Object.values(dictionaries)) {
        expect(d.sectors[s.id].action, s.id).not.toBe("");
        expect(d.sectors[s.id].line, s.id).not.toMatch(
          /\d{4}|AED|\bQ[1-4]\b|price|\u0633\u0639\u0631/i,
        );
      }
    }
  });
});
