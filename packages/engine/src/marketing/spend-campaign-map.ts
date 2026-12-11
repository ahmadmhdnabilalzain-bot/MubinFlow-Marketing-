// Spend watcher: the platform's campaign id to ours. Day rows carry the
// platform's own id; plans and alarms use ours. The host supplies the
// lookup; an id it cannot place is refused, never guessed.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import type { SpendDay } from "./spend-watch-types";

/** Our campaign id for a platform's id, or undefined when unknown. */
export type CampaignLookup = (platform: string, platformId: string) =>
  string | undefined | Promise<string | undefined>;

export type SpendMapCode = "unmapped-campaign";

export type SpendMapResult =
  | { ok: true; rows: SpendDay[] }
  | MarketingRefusal<SpendMapCode>;

/** Rows with `campaignId` turned into ours. Every unmapped id is
 * named in one refusal, so nothing is judged on a wrong campaign. */
export async function mapSpendCampaigns(rows: readonly SpendDay[],
  lookup: CampaignLookup): Promise<SpendMapResult> {
  const known = new Map<string, string | undefined>();
  const missing: string[] = [];
  const out: SpendDay[] = [];
  for (const r of rows) {
    const key = `${r.platform}/${r.campaignId}`;
    if (!known.has(key)) {
      const ours = await lookup(r.platform, r.campaignId);
      known.set(key, ours && ours.length > 0 ? ours : undefined);
      if (!known.get(key)) missing.push(key);
    }
    const ours = known.get(key);
    if (ours) out.push({ ...r, campaignId: ours });
  }
  if (missing.length > 0) {
    return marketingRefuse("unmapped-campaign",
      `These platform campaigns are not linked to one of our campaigns: ${
        missing.join(", ")}. Link them first; no spend was judged.`);
  }
  return { ok: true, rows: out };
}
