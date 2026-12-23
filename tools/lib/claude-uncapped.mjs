// LEDGER 4ui: no money cap stops or refuses a Claude call, ever (it
// replaces the switch of 4nd). Spend is metered, and a call above its
// expected cost is flagged (tools/lib/cost-flag.mjs). Other vendors
// (Gemini, fal and so on) keep their limits.
export const CLAUDE_UNCAPPED_DURING_BUILD = true;

/** Whether this provider's calls run with no money cap (4ui). */
export const isUncapped = (provider) => provider === 'anthropic';

/** Claude has no money cap, now or later (4ui). */
export const uncappedNow = () => true;
