// LEDGER 4nd: until the build is finished, Claude seats run with no
// money cap and no cost ceiling, per call or per job; spend is still
// metered and reported. Google (Gemini) spend stays capped. One switch
// (org/claude-uncapped.json) names the rule, so it goes back in one line.
import flag from
  "../../../../../org/claude-uncapped.json" with { type: "json" };

export const CLAUDE_UNCAPPED_DURING_BUILD: boolean =
  flag.CLAUDE_UNCAPPED_DURING_BUILD;

/** Whether this vendor's calls run with no money cap (4nd). */
export const marketingUncapped = (vendor: string): boolean =>
  CLAUDE_UNCAPPED_DURING_BUILD && vendor === "anthropic";
