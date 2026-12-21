// A paid campaign runs in the client's own ad account, on the client's
// own budget, and only as the client approved it (LEDGER 4rw, 4re).
// Silence never approves a budget. Every rule is a function that
// returns the reason, so a test plants the fault. Pure.
import type { LinkedAccount } from "./accounts";
import { auth, ZERNIO_API, type Req } from "./rules";

export const OBJECTIVES =
  ["engagement", "traffic", "leads", "awareness"] as const;
export type Objective = (typeof OBJECTIVES)[number];

export type CampaignPlan = { id: string; adAccountId: string;
  objective: Objective; postId: string; dailyAed: number; days: number;
  startDate: string; sendsTo: string };

/** What the client typed and signed in to approve: the account and the
 * money, never "by silence". */
export type CampaignApproval = { campaignId: string; adAccountId: string;
  dailyAed: number; totalAed: number; by: string; at: string;
  how: "client-signed-in" | "silence" };

export const totalOf = (p: CampaignPlan) => p.dailyAed * p.days;

/** Why the campaign may not be created, or null. */
export function campaignFault(p: CampaignPlan, a: CampaignApproval | undefined,
  linked: readonly LinkedAccount[], agencyAccountIds: readonly string[] = []):
  string | null {
  if (!OBJECTIVES.includes(p.objective)) return "unknown objective";
  if (!(p.dailyAed > 0) || !Number.isInteger(p.days) || p.days < 1) {
    return "the budget is not a positive daily amount for whole days";
  }
  if (agencyAccountIds.includes(p.adAccountId)) {
    return "the ad account is the agency's own";
  }
  const own = linked.find((x) => x.accountId === p.adAccountId);
  if (!own?.ads) return "the ad account is not one the client linked";
  if (!a) return "the client has not approved the budget";
  if (a.how !== "client-signed-in") return "silence never approves a budget";
  if (a.campaignId !== p.id) return "the approval is for another campaign";
  if (a.adAccountId !== p.adAccountId) {
    return "the approval names another ad account";
  }
  if (p.dailyAed > a.dailyAed || totalOf(p) > a.totalAed) {
    return "the plan spends more than the client approved";
  }
  return null;
}

export function campaignRequest(key: string, p: CampaignPlan,
  a: CampaignApproval | undefined, linked: readonly LinkedAccount[],
  agency: readonly string[] = []): Req {
  const bad = campaignFault(p, a, linked, agency);
  if (bad) throw new Error(`campaign refused: ${bad}`);
  return { method: "POST", url: `${ZERNIO_API}/ads/campaigns`,
    headers: { ...auth(key), "content-type": "application/json",
      "idempotency-key": `campaign:${p.id}` },
    body: JSON.stringify({ adAccountId: p.adAccountId, objective:
      p.objective, postId: p.postId, dailyBudget: p.dailyAed,
    currency: "AED", days: p.days, startDate: p.startDate,
    destination: p.sendsTo }) };
}

export const pauseRequest = (key: string, campaignId: string): Req =>
  ({ method: "POST", headers: auth(key), url:
    `${ZERNIO_API}/ads/campaigns/${encodeURIComponent(campaignId)}/pause` });

export const spendRequest = (key: string, campaignId: string): Req =>
  ({ method: "GET", headers: auth(key), url:
    `${ZERNIO_API}/ads/campaigns/${encodeURIComponent(campaignId)}/spend` });

export function readSpend(body: unknown): { spentAed: number;
  results: number } {
  const b = (body ?? {}) as Record<string, unknown>;
  const n = (v: unknown) => typeof v === "number" && v >= 0 ? v : 0;
  return { spentAed: n(b.spent), results: n(b.results) };
}

/** One day's clicks and impressions of a campaign (the daily run). */
export const insightsRequest = (key: string, campaignId: string,
  day: string): Req => ({ method: "GET", headers: auth(key), url:
  `${ZERNIO_API}/ads/campaigns/${encodeURIComponent(campaignId)}/insights`
  + `?${new URLSearchParams({ fromDate: day, toDate: day })}` });

/** Whole, non-negative figures only; anything else is not read. */
export function readInsights(body: unknown): { clicks: number;
  impressions: number } | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const ok = (v: unknown): v is number => typeof v === "number"
    && Number.isInteger(v) && v >= 0;
  return ok(b.clicks) && ok(b.impressions)
    ? { clicks: b.clicks, impressions: b.impressions } : null;
}

/** What monitoring does with a reading: pause at the approved total,
 * warn at 80 per cent, else carry on. */
export function monitorAction(spentAed: number, a: CampaignApproval):
  "pause" | "warn" | "ok" {
  if (spentAed >= a.totalAed) return "pause";
  return spentAed >= a.totalAed * 0.8 ? "warn" : "ok";
}
