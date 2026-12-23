// Which concepts a document must hold (LEDGER 4yg): the loop's five,
// or, when it carries `cardPick`, the one picked card. The tools' twin
// is `tools/lib/concept-set.mjs`.
import type { z } from "zod";
import {
  MARKETING_CONCEPT_COUNT,
  checkDesignsDistinct,
  checkFiveDistinct,
} from "./marketing-landing-concepts";
import type { MarketingLandingConcept } from
  "./marketing-landing-concepts";

export type MarketingCardPick = { id: string } | undefined;

export const marketingWantedConcepts = (card: MarketingCardPick) =>
  card ? 1 : MARKETING_CONCEPT_COUNT;

/** The concepts wanted, all distinct: five, or exactly the card. */
export function checkWantedConcepts(list: MarketingLandingConcept[],
  card: MarketingCardPick, at: (string | number)[], ctx: z.RefinementCtx) {
  if (!card) {
    checkFiveDistinct(list, at, ctx);
    return;
  }
  if (list.map((c) => c.id).join() !== card.id) {
    ctx.addIssue({ code: "custom", path: ["body", ...at],
      message: `a card pick has exactly the picked concept ${card.id}` });
  }
  checkDesignsDistinct(list, at, ctx);
}
