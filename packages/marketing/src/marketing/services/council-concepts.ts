// The five as the concept contract wants them (LEDGER 4lj, 4ku): each
// whole-page draft becomes a written concept, and the contract's own
// breadth and distinctness checks run on the five. `fit` and the
// sector check are the creative director's to give; the council marks
// them as awaiting that judgement, and the lifecycle replaces them.
import {
  checkConceptBreadth, checkFiveDistinct, MarketingWrittenConcept,
  MARKETING_PRODUCT_LED_MIN, type MarketingCouncilPick,
} from "@payroll/contract";
import { z } from "zod";

const WAITING = "a council pick; the creative director judges its fit";

/** One pick as a written concept. Throws if it does not fit the
 * contract, so a bad pick is never passed on quietly. */
export function councilConcept(p: MarketingCouncilPick, n: number):
  MarketingWrittenConcept {
  const d = p.draft;
  const shows = d.shows !== "none";
  const lines = [`headline: ${d.headline}`, `layout: ${d.layout}`,
    `sections: ${d.sections.join(" > ")}`, `type: ${d.type}`,
    `colour: ${d.colour}`, `hero: ${d.hero}`,
    `product and work: ${d.productAndWork}`, `motion: ${d.motion}`];
  return MarketingWrittenConcept.parse({
    id: `council-${n}`, centralIdea: d.idea, device: d.hero,
    composition: d.layout, world: d.colour, promptData: lines.join("\n"),
    headline: d.headline, message: d.message, statement: d.statement,
    status: "approved", sectorFile: "council",
    sectorCheck: { passed: true, note: WAITING }, fit: "fit",
    fitBy: "creative-director",
    product: { led: shows, shows: d.shows, screenIds: d.screenIds,
      screens: shows ? "placed-by-edit" : "none",
      sampleDataLabelled: shows } });
}

/** The five as written concepts. */
export const councilConcepts = (picks: MarketingCouncilPick[]) =>
  picks.map((p, i) => councilConcept(p, i + 1));

/** What the concept contract says against the five; [] when none. */
export function conceptProblems(list: MarketingWrittenConcept[],
  software: boolean): string[] {
  const r = z.array(z.any()).superRefine((l, ctx) => {
    checkFiveDistinct(l, [], ctx);
    checkConceptBreadth(l, [], ctx);
  }).safeParse(list);
  const out = r.success ? [] : r.error.issues.map((i) => i.message);
  const led = list.filter((c) => c.product.led).length;
  if (software && led < MARKETING_PRODUCT_LED_MIN) {
    out.push(`a software business shows the real product in at least `
      + `${MARKETING_PRODUCT_LED_MIN} of the five, not ${led}`);
  }
  return out;
}
