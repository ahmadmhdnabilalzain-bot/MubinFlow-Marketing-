// The launch gate where money starts (LEDGER 4sl): taking a real
// payment is launching, so a live key is refused while any launch
// service has an open rival row. The data is imported (the web app
// bundles it); the rule is the `open` half of launchGate in
// tools/lib/rival-gaps.mjs, and tests/launch.test.ts holds the two
// together.
import catalogue from "../../../org/service-chats.json";
import logo from "../../../org/rival-gaps/logo.json";
import seoGeo from "../../../org/rival-gaps/seo-geo.json";
import socialCampaigns from
  "../../../org/rival-gaps/social-campaigns.json";
import socialContent from "../../../org/rival-gaps/social-content.json";
import website from "../../../org/rival-gaps/website.json";

type Gaps = Record<string, { rows: { status: string }[] } | undefined>;
const GAPS: Gaps = { website, logo, "social-content": socialContent,
  "seo-geo": seoGeo, "social-campaigns": socialCampaigns };
const LAUNCH = catalogue.services.filter((s) => s.launch).map((s) => s.id);
const HOLDS = ["open", "building"];
const TEST_KEY = /^(sk|rk)_test_/;

/** The launch services that may not launch yet. */
export function launchBlockers(services: string[] = LAUNCH): string[] {
  return services.filter((s) =>
    GAPS[s]?.rows.some((r) => HOLDS.includes(r.status)) ?? true);
}

/** Throws for a key that can take real money while a gate is open.
 * Anything not plainly a test key counts as live. */
export function assertLaunchable(key: string): void {
  if (TEST_KEY.test(key)) return;
  const held = launchBlockers();
  if (held.length === 0) return;
  throw new Error("live payments refused: the rival gate is not closed "
    + `for ${held.join(", ")} (node tools/rival-gaps-index.mjs)`);
}
