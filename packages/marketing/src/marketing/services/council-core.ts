// The standard of one council run (LEDGER 4lp, 5dt): the owner's rules
// for website work, one card each. Every member, on any vendor, is given
// the same text, and a hash of that text says which. The cards are read
// by the caller (`marketingReadCouncilCore` in the runner package).
import { createHash } from "node:crypto";
import { MarketingCouncilCore } from "@payroll/contract";

export type MarketingCoreCard = { id: string; text: string };

const sha = (text: string) =>
  createHash("sha256").update(text).digest("hex");

/** Builds the core from the owner's cards. */
export function buildCouncilCore(cards: MarketingCoreCard[]):
  MarketingCouncilCore {
  const text = ["Owner rules for website work, one line each (id, rule):",
    ...cards.map((c) => `- ${c.id}: ${c.text}`)].join("\n");
  return MarketingCouncilCore.parse({ hash: sha(text), text,
    ruleIds: [...new Set(cards.map((c) => c.id))] });
}

/** Whether a core's hash is the hash of its text. */
export const coreHolds = (c: MarketingCouncilCore): boolean =>
  sha(c.text) === c.hash;
