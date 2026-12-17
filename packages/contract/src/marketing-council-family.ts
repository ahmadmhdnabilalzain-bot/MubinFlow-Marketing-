// What a family brief and a rework add to the council's input (LEDGER
// 4ih: mubinflow.ae is the whole family, a full rework, not an upgrade).
// The family: every product the brief lists, live or coming, and which
// product each given screen belongs to. The rework: the lines of the
// current site's copy, which may be read for facts but must seed no
// statement and no concept.
import { z } from "zod";
import { marketingData } from "./marketing-product-ids";

const Id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

/** One product of the brief's product lines. */
export const MarketingFamilyProduct = z.strictObject({
  id: Id, name: marketingData(60), live: z.boolean(),
});
export type MarketingFamilyProduct = z.infer<typeof MarketingFamilyProduct>;

/** The brief lists more than one product: a family brief. `screenOf`
 * names the product (by id) each given screen belongs to. */
export const MarketingCouncilFamily = z.strictObject({
  products: z.array(MarketingFamilyProduct).min(2).max(14),
  screenOf: z.record(marketingData(80), Id),
});
export type MarketingCouncilFamily = z.infer<typeof MarketingCouncilFamily>;

/** A rework: the current site's own copy, as lines (a line has at
 * least four words), the material no statement or concept may quote. */
export const MarketingCouncilRework = z.strictObject({
  oldCopy: z.array(marketingData(400)).max(800),
});
export type MarketingCouncilRework = z.infer<typeof MarketingCouncilRework>;

/** The distinctness judge's scope verdict on one of the five: does its
 * idea and message hold for every live product, with room for the
 * coming ones? Recorded per round in the run. */
export const MarketingCouncilScope = z.strictObject({
  pick: Id, holds: z.boolean(), why: marketingData(300),
});
export type MarketingCouncilScope = z.infer<typeof MarketingCouncilScope>;
