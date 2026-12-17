// Every writer prompt shows the guideline shape with the exact keys of
// the schema, so a model never guesses a field name (LEDGER 4mj).
import { describe, expect, it } from "vitest";
import { MarketingFloorGuideline } from "@payroll/contract";
import {
  FLOOR_DRAFT_SHAPE, FLOOR_GENERAL_SHAPE, FLOOR_PATCH_SHAPE,
  FLOOR_SECTORS_SHAPE, floorGeneralPrompt, floorRepairPrompt,
  floorSectorsPrompt, floorWriterPrompt,
} from "../../src/marketing/services/floor-guide-prompts";
import { floorRoot, goodDraft, studyOf } from "./floor-guide-kit";

describe("the writer prompts show the guideline keys", () => {
  it("names every key of the schema and never says same shape", () => {
    const keys = Object.keys(MarketingFloorGuideline.shape);
    expect(keys.length).toBeGreaterThan(3);
    const s = studyOf(floorRoot());
    const draft = goodDraft(s.sites);
    const b = { sectors: [s.sites[0]!.sector], files: s.files,
      sites: s.sites };
    const back = { draft: "x", why: ["w"] };
    const prompts = {
      general: floorGeneralPrompt(s),
      sectors: floorSectorsPrompt(b, draft.general),
      whole: floorWriterPrompt(s),
      wholeBack: floorWriterPrompt(s, back),
      patch: floorWriterPrompt(s, { ...back, base: draft }),
      repairGeneral: floorRepairPrompt("{}", "why", FLOOR_GENERAL_SHAPE),
      repairSectors: floorRepairPrompt("{}", "why", FLOOR_SECTORS_SHAPE),
      repairDraft: floorRepairPrompt("{}", "why", FLOOR_DRAFT_SHAPE),
      repairPatch: floorRepairPrompt("{}", "why", FLOOR_PATCH_SHAPE),
    };
    for (const [name, p] of Object.entries(prompts)) {
      for (const k of keys) {
        expect(p, `${name} lacks "${k}"`).toContain(`"${k}":`);
      }
      expect(p, name).toContain(
        `exactly these keys: ${keys.join(", ")}.`);
      expect(p, name).not.toContain("same shape");
    }
  });
});
