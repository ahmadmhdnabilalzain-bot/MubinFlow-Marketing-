import { describe, expect, it } from "vitest";
import { dictionaries } from "../../src/i18n";
import { PRODUCTS } from "../../src/lib/contact";
import { SECTORS, sectorHref } from "../../src/lib/sectors";

describe("sectors", () => {
  it("every sector has copy in both languages and a status word", () => {
    for (const d of Object.values(dictionaries)) {
      for (const s of SECTORS) {
        expect(d.sectors[s.id].name, s.id).not.toBe("");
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
    const forForm = SECTORS.filter((s) => s.kind === "contact").map(
      (s) => s.id,
    );
    // Every card that leads to the form is a product the form accepts; the
    // form also accepts marketing, for enquiries sent from its own site.
    for (const id of forForm) expect(PRODUCTS, id).toContain(id);
    expect([...PRODUCTS].sort()).toEqual(SECTORS.map((s) => s.id).sort());
    for (const s of SECTORS.filter((x) => x.kind === "contact")) {
      expect(sectorHref(s, "ar")).toBe(`/ar/?product=${s.id}#contact`);
      expect(sectorHref(s, "en")).toBe(`/?product=${s.id}#contact`);
    }
  });

  it("ids are unique and the list can grow without a layout rule", () => {
    expect(new Set(SECTORS.map((s) => s.id)).size).toBe(SECTORS.length);
    // Coming-soon products promise no date and no price.
    // and, by LEDGER 4is, no line and no action at all; live ones have both.
    for (const s of SECTORS) {
      for (const d of Object.values(dictionaries)) {
        const c = d.sectors[s.id];
        if (s.status === "soon") {
          expect(c.line, s.id).toBeUndefined();
          expect(c.action, s.id).toBeUndefined();
        } else {
          expect(c.line, s.id).toBeTruthy();
          expect(c.action, s.id).toBeTruthy();
          expect(c.line, s.id).not.toMatch(
            /VAT|AED|\u0636\u0631\u064a\u0628\u0629/i,
          );
        }
      }
    }
  });
});
