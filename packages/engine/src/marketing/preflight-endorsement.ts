// The endorsement gate: a paid or gifted creator post carries a clear
// disclosure of the return and the creator's permit number. The gate
// never prescribes a wording: it recognises any clear one, and where
// it cannot tell, a blind reader rules. Sources: Executive Regulation
// Art. 33 items 6 and 7, and the advertiser permit pages
// (docs/research/local-reads.md s1 and s8, read 11 Dec 2026). The
// permit number's format and the enforcement date are not found on an
// official page, so neither is checked.
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import {
  marketingPreflightBad, marketingPreflightDate,
  marketingPreflightResult,
} from "./preflight-common";
import type {
  MarketingGateResult, MarketingPreflightFinding,
  MarketingPreflightRefusal,
} from "./preflight-common";
import { marketingDisclosureRead } from "./preflight-disclosure";

const ART33 = "Executive Regulation Art. 33 item 7 (local-reads s8.2)";
const PERMIT = "Advertiser permit pages (local-reads s1)";
const Input = z.strictObject({
  text: z.string().max(MARKETING_RUNAWAY_CHARS),
  today: marketingPreflightDate,
  /** Paid in money, gifted, unpaid, or not known. */
  return: z.enum(["paid", "gifted", "none", "unknown"]),
  /** The creator promotes their own products from their own account. */
  ownProducts: z.boolean().optional(),
  /** The platform's own paid-partnership label, or a label burnt into
   * the picture or sound, is on the piece. */
  labelOutsideText: z.boolean().optional(),
  permit: z.strictObject({
    number: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
    expiresOn: marketingPreflightDate,
  }).optional(),
});
/** Past this many characters a label in the text may sit behind the
 * fold of a post: a blind reader rules whether it is clear. */
const FOLD = 125;

/** Checks a creator post. The disclosure is the one the regulation
 * asks for (clear, of any financial return), found in any wording we
 * recognise or in a platform or on-piece label. */
export function marketingPreflightEndorsement(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const f = p.data;
  const holds: MarketingPreflightFinding[] = [];
  const reads: MarketingPreflightFinding[] = [];
  if (f.return === "none") return marketingPreflightResult("endorsement", []);
  if (f.return === "unknown") holds.push({ rule: "return-not-known",
    reason: "It is not known whether the creator received a return: "
    + "record it before the post goes out.", source: ART33 });
  if (f.labelOutsideText !== true) {
    const found = marketingDisclosureRead(f.text, f.return === "gifted");
    if (found.kind === "none") holds.push({ rule: "disclosure-missing",
      reason: "No clear disclosure of the return was found in the text "
      + "or as a label on the piece.", source: ART33 });
    else if (found.kind === "doubtful") reads.push({
      rule: "disclosure-doubtful", reason: `"${found.place.excerpt}" is `
      + "not a plain statement, in the post's own language, that it is "
      + "paid for or an advertisement: a blind reader rules.",
      source: ART33, place: found.place });
    else if (found.place.start > FOLD) reads.push({
      rule: "disclosure-far-down", reason: "The only disclosure sits "
      + `after ${FOLD} characters: a blind reader rules whether it is clear.`,
      source: ART33, place: found.place });
  }
  if (f.ownProducts !== true) {
    if (f.permit === undefined) holds.push({ rule: "permit-missing",
      reason: "No creator permit number is on record.", source: PERMIT });
    else if (f.permit.expiresOn < f.today) holds.push({
      rule: "permit-expired", reason: `The permit ran out on `
      + `${f.permit.expiresOn}.`, source: PERMIT });
  }
  return marketingPreflightResult("endorsement", holds, reads);
}
