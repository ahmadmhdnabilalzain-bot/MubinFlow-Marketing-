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

/** The refusal for a brief that breaks an owner term, or null. */
export function marketingTermsCheck(i: MarketingArtifactSubmitInput,
  makerLine?: string) {
  if (!BRIEFS.includes(i.document.envelope.artifact)) return null;
  // the signed maker credit, as its own line, names the company
  const text = marketingBodyStrings(i.document.body).join("\n")
    .split("\n").filter((l) => l.trim() !== makerLine).join("\n");
  const why = marketingOwnerTermProblem(text, "brief");
  return why === null ? null
    : marketingToolNo("not-ready", `owner terms: ${why}`);
}
