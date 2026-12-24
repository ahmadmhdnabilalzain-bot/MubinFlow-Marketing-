// LEDGER 4bn: the client never sees how the work was made. A document's
// body and text pass through here before a client reads them: our header
// lines go, and no agent is named.
import { MarketingAgentId } from "@payroll/contract";

const IDS: readonly string[] = MarketingAgentId.options;
const AGENCY = "MubinFlow";
/** Body keys that say who made or checked a document. */
const OURS = new Set(["author", "signOff", "signedOffBy", "reviews",
  "reviewedBy", "preparedBy"]);
const HEADER = /^[\s>*-]*\**(author|sign-?off|reviewed by|prepared by)\**\s*:/i;
// hyphenated ids are never English; one-word ids only when quoted
const NAMED = new RegExp(`\`?\\b(${IDS.filter((i) => i.includes("-"))
  .join("|")})\\b\`?|\`(${IDS.join("|")})\``, "g");

export const clientWords = (text: string): string => text.split("\n")
  .filter((l) => !HEADER.test(l)).join("\n").replace(NAMED, AGENCY);

export function clientBody(v: unknown): unknown {
  if (typeof v === "string") {
    return IDS.includes(v) ? AGENCY : clientWords(v);
  }
  if (Array.isArray(v)) return v.map(clientBody);
  if (typeof v !== "object" || v === null) return v;
  return Object.fromEntries(Object.entries(v)
    .filter(([k]) => !OURS.has(k)).map(([k, x]) => [k, clientBody(x)]));
}
