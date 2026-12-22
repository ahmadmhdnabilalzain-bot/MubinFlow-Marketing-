// A client's brief keeps the owner terms (the gate of owner-terms-gate):
// a brief that offers to post, hint at a price, state VAT, host, quote an
// extra round or write the brand wrongly is refused at submit, naming the
// term and the line, before it is filed.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import { marketingOwnerTermProblem } from "../owner-terms-gate";
import { marketingToolNo } from "./toolhost-types";

const BRIEFS = ["client-brief", "website-brief"];

/** Every string in a document body, in order. */
export function marketingBodyStrings(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(marketingBodyStrings);
  if (v !== null && typeof v === "object") {
    return Object.values(v).flatMap(marketingBodyStrings);
  }
  return [];
}

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MAKER = /^MubinFlow is made by (.+), Dubai, United Arab Emirates\.$/;

/** The signed credit in Arabic: one wording, the same maker. */
const arabicCredit = (credit: string) => {
  const maker = MAKER.exec(credit)?.[1];
  return maker === undefined ? [] : [`(?:منصة )?MubinFlow من إنتاج ${
    esc(maker)}، دبي، الإمارات العربية المتحدة\\.`];
};

/** `text` without each maker credit the order's signed footer holds, in
 * English or Arabic, where it stands as its own sentence
 * (tools/lib/maker-credit.mjs). */
function withoutCredits(text: string, credits: readonly string[]) {
  return credits.flatMap((c) => [esc(c), ...arabicCredit(c)])
    .reduce((t, c) => t.replace(new RegExp(
      `(^|[\\n"“]|[.!?]\\s)${c}(?=$|[\\s"”])`, "g"), "$1"), text);
}

/** The refusal for a brief that breaks an owner term, or null. */
export function marketingTermsCheck(i: MarketingArtifactSubmitInput,
  credits: readonly string[] = []) {
  if (!BRIEFS.includes(i.document.envelope.artifact)) return null;
  const why = marketingOwnerTermProblem(
    withoutCredits(marketingBodyStrings(i.document.body).join("\n"),
      credits), "brief");
  return why === null ? null
    : marketingToolNo("not-ready", `owner terms: ${why}`);
}
