// The answer to "is this client's sector regulated?", and the two
// questions every other unit asks of it.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingSigner } from "./marketing-product-ids";

const SECTOR_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** What was decided about the client's sector. */
export const MarketingRegulatedVerdict = z.enum([
  "regulated", "prohibited", "not-regulated", "unsure",
]);
export type MarketingRegulatedVerdict =
  z.infer<typeof MarketingRegulatedVerdict>;

/** The regulated-sector answer in a client profile. `value` is the
 * old yes-or-no, kept readable: when present it agrees with the
 * verdict. `earlier` is the verdict this one replaced. */
export const MarketingRegulatedAnswer = z.strictObject({
  verdict: MarketingRegulatedVerdict,
  value: z.boolean().optional(),
  source: z.enum(["licence-activity", "client-stated", "operator"]),
  tableVersion: z.number().int().min(1).optional(),
  sectors: z.array(z.string().regex(SECTOR_ID)).refine(
    (s) => new Set(s).size === s.length, { message: "no repeats" }),
  decidedAt: Timestamp,
  earlier: MarketingRegulatedVerdict.optional(),
  confirmedBy: MarketingSigner.optional(),
}).superRefine((r, ctx) => {
  const fail = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  if (r.source === "licence-activity" && r.verdict !== "unsure"
    && r.tableVersion === undefined) {
    fail(["tableVersion"], "a licence verdict names the table version");
  }
  if (r.value !== undefined && r.value !== (r.verdict !== "not-regulated")) {
    fail(["value"], "the old flag agrees with the verdict");
  }
  const lowered = r.verdict === "not-regulated"
    && r.earlier !== undefined && r.earlier !== "not-regulated";
  if (lowered && !r.confirmedBy) {
    fail(["confirmedBy"], "lowering a verdict needs the operator");
  }
  if (r.confirmedBy && r.confirmedBy.role !== "operator") {
    fail(["confirmedBy", "role"], "the operator confirms it");
  }
});
export type MarketingRegulatedAnswer =
  z.infer<typeof MarketingRegulatedAnswer>;

type Holder = { regulated?: { verdict: MarketingRegulatedVerdict } }
  | null | undefined;

/** True when the client must release every public piece: regulated,
 * prohibited, unsure, or no verdict yet. */
export function marketingMustReleasePublic(profile: Holder): boolean {
  return profile?.regulated?.verdict !== "not-regulated";
}

/** False when paid advertising may not run: a prohibited sector. */
export function marketingMayAdvertise(profile: Holder): boolean {
  return profile?.regulated?.verdict !== "prohibited";
}
