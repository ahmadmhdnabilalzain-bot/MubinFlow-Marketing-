// The campaign a create with no clear answer may have made, looked for
// in the ad account by our own name (docs.zernio.com/v2/ads/
// list-ad-account-live-campaigns and /list-ad-account-campaigns, read
// 2026-12-23). Meta and TikTok have a live list, read from the network
// now; the others have none, so their stored list is searched and
// finding nothing there is no proof.
import {
  auth, ZERNIO_API, type Http,
} from "@payroll/marketing-connect-zernio";
import type { AdsPlatform } from "@payroll/marketing-worker-service";

export type FoundByName = { kind: "found"; id: string }
  | { kind: "none" } | { kind: "unclear" };

const UNCLEAR: FoundByName = { kind: "unclear" };
/** More pages than this cannot be judged. */
const MAX_PAGES = 10;

type Row = { platformCampaignId?: unknown; campaignName?: unknown;
  status?: unknown; platformCampaignStatus?: unknown };

export async function findByName(d: { key: string; http: Http },
  x: AdsPlatform, ref: string, name: string): Promise<FoundByName> {
  const at = `${ZERNIO_API}/ad-accounts/${encodeURIComponent(ref)}`;
  const first = x === "meta" || x === "tiktok"
    ? `${at}/live-campaigns?limit=500`
    : `${at}/campaigns?${new URLSearchParams({
      search: name, limit: "100", includeMetrics: "false" })}`;
  const rows: Row[] = [];
  let url = first;
  for (let n = 0; ; n += 1) {
    const r = await d.http({ method: "GET", url, headers: auth(d.key) })
      .catch(() => ({ status: 0, body: null }));
    const b = (r.body ?? {}) as { data?: unknown; pagination?:
      { nextCursor?: unknown; hasMore?: unknown } };
    if (r.status !== 200 || !Array.isArray(b.data)) return UNCLEAR;
    rows.push(...b.data as Row[]);
    const next = b.pagination?.nextCursor;
    if (typeof next !== "string" || !next) {
      if (b.pagination?.hasMore === true) return UNCLEAR;
      break;
    }
    if (n + 1 >= MAX_PAGES) return UNCLEAR;
    url = `${first}&cursor=${encodeURIComponent(next)}`;
  }
  const ours = rows.filter((c) => c.campaignName === name);
  if (!ours.length) return { kind: "none" };
  const [c] = ours;
  // we make them paused: anything else is for a person to look at
  const paused = /^(campaign_)?(paused|disable|disabled)$/i.test(
    String(c!.platformCampaignStatus ?? c!.status));
  return ours.length === 1 && paused
    && typeof c!.platformCampaignId === "string"
    ? { kind: "found", id: c!.platformCampaignId } : UNCLEAR;
}
