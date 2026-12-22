// The two sections that record what was not chosen: a table of options
// rejected (paid media plan) and blocks of alternatives rejected (one per
// shot or asset), and the check plan table of the logo documents.
import { z } from "zod";
import { text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

const Rejected = z.strictObject({
  route: text(1, 200),
  why: marketingProse(300),
  tried: text(1, 120),
});

/**
 * One block of "Alternatives rejected", for the shots or assets it
 * names: the route chosen and the fact that chose it, the two nearest
 * routes not taken, and what would reopen the choice. Where the
 * client's file forces one route, the block says so instead.
 */
export function marketingAlternativesBlock<I extends z.ZodType>(ids: I) {
  return z.union([
    z.strictObject({
      covers: z.array(ids).min(1),
      chosen: marketingProse(400),
      rejected: z.array(Rejected).length(2),
      reopenWhen: marketingProse(300),
    }),
    z.strictObject({
      covers: z.array(ids).min(1),
      notApplicable: text(1, 300),
    }),
  ]);
}

/** The "Alternatives rejected" section: at least one block. */
export function marketingAlternatives<I extends z.ZodType>(ids: I) {
  return marketingTable(marketingAlternativesBlock(ids), { min: 1 });
}

/** One check of a check plan: what, how, against which file, the pass
 * line and when. */
export const MarketingCheckRow = z.strictObject({
  check: text(1, 200),
  how: text(1, 300),
  file: boundedText(1, MARKETING_PATH_CHARS, "path"),
  passLine: text(1, 200),
  when: text(1, 200),
});
