// The played clients of every service (LEDGER 5dq).
import { WEBSITE } from "./intake-replay-website";
import { LOGO } from "./intake-replay-logo";
import { SOCIAL } from "./intake-replay-social";
import { SEARCH } from "./intake-replay-search";
import { ADS } from "./intake-replay-ads";

export const PLAYED: Record<string, [string, string][]> = {
  website: WEBSITE,
  logo: LOGO,
  social: SOCIAL,
  search: SEARCH,
  ads: ADS,
};
