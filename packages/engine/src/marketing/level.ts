import { z } from "zod";
import { MarketingPause, marketingLevelOf } from "@payroll/contract";
import type { MarketingSigner } from "@payroll/contract";
import { marketingParse, marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the level is refused. */
export const MARKETING_LEVEL_CODES = ["invalid-input"] as const;
/** A reason the level is refused. */
export type MarketingLevelCode = (typeof MARKETING_LEVEL_CODES)[number];

const Input = z.object({
  review: z.enum(["on", "off"]),
  planApproved: z.boolean(),
  pauses: z.array(MarketingPause),
});
/** What the level is read from: the switch, the plan, the pauses. */
export type MarketingLevelInput = z.input<typeof Input>;

/** Why the level is 0: no approved plan, or a pause in force by these. */
export type MarketingLevelWhy =
  | { reason: "no-plan" }
  | { reason: "paused"; by: MarketingSigner[] };

/** The level and, at level 0, why; or why the input is refused. */
export type MarketingLevelAnswer =
  | { ok: true; level: 0 | 1 | 2; why?: MarketingLevelWhy }
  | MarketingRefusal<MarketingLevelCode>;

/** The level: 0 with no approved plan or any pause in force, else 1
 * with the review switch on and 2 with it off. At 0 it says why. */
export function marketingLevel(input: MarketingLevelInput):
  MarketingLevelAnswer {
  const r = marketingParse(Input, input);
  if (!r.ok) {
    return marketingRefuse("invalid-input", "The level input is not valid.");
  }
  const level = marketingLevelOf(r.data);
  if (level !== 0) return { ok: true, level };
  const open = r.data.pauses.filter((p) => !p.endedAt).map((p) => p.by);
  return { ok: true, level, why: open.length > 0
    ? { reason: "paused", by: open } : { reason: "no-plan" } };
}
