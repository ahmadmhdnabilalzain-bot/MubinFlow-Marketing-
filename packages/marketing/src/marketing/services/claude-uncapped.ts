// LEDGER 4ui: no money cap stops or refuses a Claude call, ever (it
// replaces the switch of 4nd). Spend is metered and a call above its
// expected cost is flagged. Other vendors (Gemini) stay capped.
export const CLAUDE_UNCAPPED_DURING_BUILD = true as boolean;

/** Whether this vendor's calls run with no money cap (4ui). */
export const marketingUncapped = (vendor: string): boolean =>
  vendor === "anthropic";
