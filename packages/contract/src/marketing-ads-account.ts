// Ads run on the client's own ad account on each platform (4gm: no
// password, the client links it). We cannot make one for them, so the
// money is not taken for a platform where we know of none.

import { ADS_PLATFORM_NAMES } from "./marketing-ads-needs";
import type { ADS_PLATFORMS } from "./marketing-ads-form";

type Platform = (typeof ADS_PLATFORMS)[number];

/** Where a client makes an ad account of their own. */
export const ADS_ACCOUNT_AT: Record<Platform, string> = {
  meta: "business.facebook.com", tiktok: "ads.tiktok.com",
  google: "ads.google.com", youtube: "ads.google.com",
  snapchat: "ads.snapchat.com", linkedin: "linkedin.com/campaignmanager",
  x: "ads.x.com", reddit: "ads.reddit.com" };

/** The ticked platforms with no ad account typed or linked, as one
 * message naming each, or nothing. A Google Ads account buys the
 * YouTube ads too. */
export function adsAccountRefusal(ticked: readonly { platform: Platform;
  adAccount: string | null }[], linked: readonly string[]):
  string | undefined {
  const typed = (p: Platform) =>
    ticked.some((t) => t.platform === p && t.adAccount !== null);
  const none = ticked.map((t) => t.platform).filter((p) => !typed(p)
    && !linked.includes(p) && !(p === "youtube" && typed("google")));
  if (none.length === 0) return undefined;
  const each = none.map((p) =>
    `${ADS_PLATFORM_NAMES[p]} (make one at ${ADS_ACCOUNT_AT[p]})`);
  return "Before you pay: ads run on your own ad account. Type its "
    + `number or link on your ads form for ${each.join(", ")}.`;
}
