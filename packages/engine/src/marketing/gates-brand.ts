// The brand-source gate (LEDGER 4lu): a document that builds on the
// client's brand starts only when the job records where the brand
// comes from. An existing brand is confirmed by the client; with none,
// the logo job comes first (its need is the lifecycle's own).
import type { MarketingLifecycleRow } from "./common";
import type { MarketingStartResult } from "./gates";

/** The conditions the host derives from the signed intake's
 * `brandSource`: `brand-is-existing` only once the client confirmed it. */
export const MARKETING_BRAND_CONDITIONS = ["brand-is-existing",
  "brand-is-none"] as const;

/** A refusal when the document needs a brand source and the job has
 * none recorded (or an existing brand the client has not confirmed). */
export function marketingBrandRefusal(
  row: Pick<MarketingLifecycleRow, "needsBrandSource">,
  conditions: readonly string[]): MarketingStartResult | null {
  if (row.needsBrandSource !== true) return null;
  if (MARKETING_BRAND_CONDITIONS.some((c) => conditions.includes(c))) {
    return null;
  }
  return { ok: false, code: "no-brand-source", missing: [], advice: [],
    message: "brand source: not recorded, or the client has not "
      + "confirmed the existing brand" };
}
