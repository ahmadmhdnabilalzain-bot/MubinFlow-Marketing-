// Join daily spend to CRM revenue by campaign and click id. A sale is
// tied to a campaign by its click id first (the click map says which
// network and campaign the click came from), then by the network and
// campaign it names itself. A sale that ties to nothing, or whose
// currency differs from the campaign's spend, is listed apart: it is
// never dropped and never added in.
import type { DailySpend, Network } from "./schema";

/** A won deal or sale from the CRM. */
export type Revenue = { id: string; amount: number; currency: string;
  closedOn: string; network?: Network; campaignId?: string;
  clickId?: string };
/** Which campaign a click id came from. */
export type Click = { clickId: string; network: Network;
  campaignId: string };

export type CampaignLine = { network: Network; campaignId: string;
  currency: string; spend: number; revenue: number; deals: number;
  /** Revenue over spend; null when nothing was spent. */
  returnOnSpend: number | null };
export type Held = { revenue: Revenue; why: string };
export type Joined = { lines: CampaignLine[]; unmatched: Held[];
  mismatched: Held[] };

const key = (n: string, c: string) => `${n}\u0000${c}`;

function sumSpend(spend: DailySpend[]) {
  const m = new Map<string, CampaignLine>();
  for (const s of spend) {
    const k = key(s.network, s.campaignId);
    const l = m.get(k) ?? { network: s.network, campaignId: s.campaignId,
      currency: s.currency, spend: 0, revenue: 0, deals: 0,
      returnOnSpend: null };
    if (l.currency === s.currency) l.spend += s.spend;
    m.set(k, l);
  }
  return m;
}

/** Where a sale belongs: its click id, else its own campaign. */
function homeOf(r: Revenue, clicks: Map<string, Click>) {
  const c = r.clickId ? clicks.get(r.clickId) : undefined;
  if (c) return { network: c.network, campaignId: c.campaignId };
  return r.network && r.campaignId
    ? { network: r.network, campaignId: r.campaignId } : undefined;
}

export function joinRevenue(spend: DailySpend[], revenue: Revenue[],
  clicks: Click[] = []): Joined {
  const lines = sumSpend(spend);
  const byClick = new Map(clicks.map((c) => [c.clickId, c]));
  const out: Joined = { lines: [], unmatched: [], mismatched: [] };
  for (const r of revenue) {
    const h = homeOf(r, byClick);
    const l = h && lines.get(key(h.network, h.campaignId));
    if (!l) out.unmatched.push({ revenue: r, why: h
      ? "no spend for its campaign" : "no click id or campaign" });
    else if (l.currency !== r.currency) out.mismatched.push({
      revenue: r, why: `sale in ${r.currency}, spend in ${l.currency}` });
    else { l.revenue += r.amount; l.deals += 1; }
  }
  for (const l of lines.values()) out.lines.push({ ...l,
    returnOnSpend: l.spend > 0 ? l.revenue / l.spend : null });
  return out;
}
