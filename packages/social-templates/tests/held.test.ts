// A family is offered only while its social-floor verdict (the median of
// three judge runs) passes in English and Arabic; the others are held.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAMILIES, familiesOf, familyOf } from "../src/families";
import { HELD } from "../src/families/held";
import { pickFamily } from "../src/pick";
import { MARKETING_SECTORS } from "../src/types";

const DIR = path.resolve(import.meta.dirname,
  "../../../lab/claude-w-social-templates/floor-social");

const CUT = Date.parse((JSON.parse(fs.readFileSync(path.resolve(
  import.meta.dirname, "../../../org/verdict-void.json"), "utf8")) as
  { before: string }).before);
/** LEDGER 4op: a verdict counts only if dated on or after the cut. */
const counts = (v: { at?: string } | null) => typeof v?.at === "string"
  && Date.parse(v.at) >= CUT;

function verdict(id: string, lang: string) {
  const f = path.join(DIR, `${id}-${lang}.json`);
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, "utf8")) as { outcome: string;
    at?: string; runs?: number; fit?: { fits: boolean }[] };
}

describe("held families (4nt)", () => {
  it("offers a family only if it passed in both languages over 3 runs",
    () => {
      for (const f of FAMILIES.filter((x) => !HELD[x.id])) {
        for (const lang of ["en", "ar"]) {
          const v = verdict(f.id, lang);
          expect(v?.outcome, `${f.id} ${lang}`).toBe("pass");
          expect(counts(v ?? null), `${f.id} ${lang} is dated on or `
            + "after the cut (4op)").toBe(true);
          expect(v?.runs ?? 1, `${f.id} ${lang} runs`)
            .toBeGreaterThanOrEqual(3);
          // 4og: every picture shows the business named in its copy
          expect(v?.fit?.length ?? 0, `${f.id} ${lang} fit`)
            .toBeGreaterThan(0);
          expect(v?.fit?.every((r) => r.fits), `${f.id} ${lang} fit`)
            .toBe(true);
        }
      }
    });

  it("holds every family whose pass was made before the cut (4op)", () => {
    for (const f of FAMILIES) {
      const passed = ["en", "ar"].every((l) => {
        const v = verdict(f.id, l);
        return v?.outcome === "pass" && counts(v);
      });
      if (!passed && !HELD[f.id]) throw new Error(`${f.id} is offered `
        + "without a pass that counts");
    }
    for (const id of ["atelier", "monolith", "arch", "leaf"]) {
      expect(HELD[id], id).toMatch(/^not judged \(4op\)/);
    }
  });

  it("gives every held family a reason, and names only real families",
    () => {
      const ids = FAMILIES.map((f) => f.id);
      for (const [id, why] of Object.entries(HELD)) {
        expect(ids, id).toContain(id);
        expect(why.length, id).toBeGreaterThan(20);
      }
    });

  it("never picks a held family, and refuses one asked for by name", () => {
    for (const s of MARKETING_SECTORS) {
      for (const f of familiesOf(s)) expect(HELD[f.id]).toBeUndefined();
      for (let i = 0; i < 20; i++) {
        let id = "";
        try { id = pickFamily(s, `c${i}`).id; } catch { break; }
        expect(HELD[id], id).toBeUndefined();
      }
    }
    for (const id of Object.keys(HELD)) {
      expect(() => familyOf(id)).toThrow(/is held/);
      expect(familyOf(id, true).id).toBe(id);
    }
  });

  it("says so when a sector has no family on offer", () => {
    for (const s of MARKETING_SECTORS) {
      if (familiesOf(s).length === 0) {
        expect(() => pickFamily(s, "x")).toThrow(/no family is offered/);
      }
    }
  });
});
