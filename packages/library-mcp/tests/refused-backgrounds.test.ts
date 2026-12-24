// A background drawn by code is no item of the library (LEDGER 5bc).
import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingExport, marketingInspect }
  from "../src/index";

const cat = marketingBuildCatalogue();
const COL = ["#10151c", "#2b3fff", "#f4f2ee"];

describe("drawn backgrounds", () => {
  it.each(["grain", "mesh", "noise", "beams"])(
    "%s is not listed, and is refused by name", (name) => {
      const id = `effect/${name}`;
      expect(cat.byId.has(id)).toBe(false);
      for (const r of [marketingInspect(cat, id),
        marketingExport(cat, { id, colours: COL })]) {
        expect(!r.ok && r.error.code).toBe("drawn_object");
        expect(!r.ok && r.error.message).toContain(`${name}: refused`);
      }
    });
});
