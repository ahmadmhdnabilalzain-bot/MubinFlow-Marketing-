// The brief's facts in a maker's task (LEDGER 4ol): the judge scores a
// claim against the brief's facts and real results, so the maker is told
// the same lists, read by the same function (marketingBriefFacts).
import {
  marketingBriefFacts, marketingVisualKindOf,
  type MarketingClientBriefBody,
} from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingView } from "./orchestrator-facts";

const MAX = 700;

/** The words of the brief's facts for a maker's step on a judged piece;
 * "" for any other step, or where the brief is not on file. */
export function marketingBriefLine(s: MarketingStep, v: MarketingView):
  string {
  if ((s.kind !== "start" && s.kind !== "submit")
    || marketingVisualKindOf(s.artifact) === null) return "";
  const doc = v.docs.find((d) => d.envelope.artifact === "client-brief");
  if (!doc) return "";
  const f = marketingBriefFacts(doc.body as Partial<
    MarketingClientBriefBody>);
  const text = ` The brief's facts, the only facts a claim may rest on (the `
    + `judge scores any other claim as unsupported): ${
      f.facts.join(" | ") || "(none)"}. Real results in the brief: ${
      f.results.join(" | ") || "(none)"}.`;
  return text.slice(0, MAX);
}
