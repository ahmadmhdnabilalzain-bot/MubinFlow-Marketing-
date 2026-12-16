// The five as the concept contract wants them (LEDGER 4lj, 4ku, 4ll):
// each whole-page draft becomes a written concept, and the contract's
// own distinctness and breadth checks run on the five. `fit` is the
// creative director's to give; the council marks it as awaiting that
// judgement, and the lifecycle replaces it.
import {
  checkConceptBreadth, checkFiveDistinct, MarketingWrittenConcept,
  MARKETING_PAGE_PICTURE_TARGET, type MarketingCouncilPick,
} from "@payroll/contract";
import { z } from "zod";

/** One pick as a written concept. Throws if it does not fit the
 * contract, so a bad pick is never passed on quietly. */
export function councilConcept(p: MarketingCouncilPick, n: number):
  MarketingWrittenConcept {
  const { id: _i, drafter: _d, sampleLabelled: _s, cites: _c,
    pagePicturePrompt, ...d } = p.draft;
  return MarketingWrittenConcept.parse({ ...d, id: `council-${n}`,
    pagePicture: { target: MARKETING_PAGE_PICTURE_TARGET,
      prompt: pagePicturePrompt },
    status: "approved", fit: "fit", fitBy: "creative-director" });
}

/** The five as written concepts. */
export const councilConcepts = (picks: MarketingCouncilPick[]) =>
  picks.map((p, i) => councilConcept(p, i + 1));

/** What the concept contract says against the five; [] when none. */
export function conceptProblems(list: MarketingWrittenConcept[]): string[] {
  const r = z.array(z.any()).superRefine((l, ctx) => {
    checkFiveDistinct(l, [], ctx);
    checkConceptBreadth(l, [], ctx);
  }).safeParse(list);
  return r.success ? [] : r.error.issues.map((i) => i.message);
}
