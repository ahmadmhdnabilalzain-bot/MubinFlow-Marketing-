import { describe, expect, it } from "vitest";
import { dictionaries } from "../../src/i18n";
import { SECTORS } from "../../src/lib/sectors";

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

  it("ids are unique and the list can grow without a layout rule", () => {
    expect(new Set(SECTORS.map((s) => s.id)).size).toBe(SECTORS.length);
    // Coming-soon products have no link, no date and no price.
    for (const s of SECTORS.filter((x) => x.status === "soon")) {
      expect(s.href, s.id).toBeNull();
      for (const d of Object.values(dictionaries)) {
        expect(d.sectors[s.id].action, s.id).toBe("");
        expect(d.sectors[s.id].line, s.id).not.toMatch(
          /\d{4}|AED|\bQ[1-4]\b|price|\u0633\u0639\u0631/i,
        );
      }
    }
  });
});
