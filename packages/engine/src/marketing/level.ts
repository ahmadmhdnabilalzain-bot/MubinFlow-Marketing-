import { z } from "zod";
import { marketingLevelOf } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the level is refused. */
export const MARKETING_LEVEL_CODES = ["invalid-input"] as const;
/** A reason the level is refused. */
export type MarketingLevelCode = (typeof MARKETING_LEVEL_CODES)[number];

const Input = z.object({
  review: z.enum(["on", "off"]),
  planApproved: z.boolean(),
  pauses: z.array(z.object({ endedAt: z.string().optional() })),
});
/** What the level is read from: the switch, the plan, the pauses. */
export type MarketingLevelInput = z.input<typeof Input>;

/** The level, or why the input is not readable. */
export type MarketingLevelAnswer =
  | { ok: true; level: 0 | 1 | 2 }
  | MarketingRefusal<MarketingLevelCode>;

/** The level: 0 with no approved plan or a pause in force, else 1 with
 * the review switch on and 2 with it off. */
export function marketingLevel(input: MarketingLevelInput):
  MarketingLevelAnswer {
  const r = Input.safeParse(input);
  if (!r.success) {
    return marketingRefuse("invalid-input", "The level input is not valid.");
  }
  return { ok: true, level: marketingLevelOf(r.data) };
}
