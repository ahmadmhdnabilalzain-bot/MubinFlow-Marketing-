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
  if (!Number.isFinite(p.dailyAed) || !(p.dailyAed > 0)
    || !Number.isInteger(p.days) || p.days < 1) {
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
  if (!Number.isFinite(a.dailyAed) || !Number.isFinite(a.totalAed)) {
    return "the approval holds no amount";
  }
  if (p.dailyAed > a.dailyAed || totalOf(p) > a.totalAed) {
    return "the plan spends more than the client approved";
  }
  return null;
}

const GOAL: Record<Objective, string> = { engagement: "engagement",
  traffic: "traffic", leads: "lead_generation", awareness: "awareness" };
const addDays = (day: string, n: number) => new Date(Date.parse(
  `${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Boosts the client's post as an ad, in the client's own ad account.
 * Docs: https://docs.zernio.com/v2/ads/create-ad-account-boost (read
 * 2026-12-21): `POST /v2/ad-accounts/{adAccountId}/boosts`; body needs
 * `name` and `goal`; `budget` is `{ amount, type: daily|lifetime }`;
 * `Idempotency-Key` is required; the answer is `202` with an `ad_boost`
 * job (`GET /v2/jobs/{id}`) whose result holds `platformCampaignId`. */
export function campaignRequest(key: string, p: CampaignPlan,
  a: CampaignApproval | undefined, linked: readonly LinkedAccount[],
  agency: readonly string[] = []): Req {
  const bad = campaignFault(p, a, linked, agency);
  if (bad) throw new Error(`campaign refused: ${bad}`);
  return { method: "POST", url: `${ZERNIO_API}/ad-accounts/${
    encodeURIComponent(p.adAccountId)}/boosts`,
  headers: { ...auth(key), "content-type": "application/json",
    "idempotency-key": `campaign:${p.id}` },
  body: JSON.stringify({ name: `Campaign ${p.id}`, goal: GOAL[p.objective],
    postId: p.postId, budget: { amount: p.dailyAed, type: "daily" },
    currency: "AED", status: "ACTIVE", schedule: { startDate: p.startDate,
      endDate: addDays(p.startDate.slice(0, 10), p.days - 1) } }) };
}

/** A job of the service. Docs: https://docs.zernio.com/v2 (`GET
 * /v2/jobs/{jobId}`, openapi-v2.yaml `Job`): `status` is queued,
 * running, succeeded or failed; `result` is set when it succeeded. */
export type Job = { id: string; status: "queued" | "running" | "succeeded"
  | "failed"; result: unknown; errors: unknown[] };

export const jobRequest = (key: string, id: string): Req => ({
  method: "GET", headers: auth(key),
  url: `${ZERNIO_API}/jobs/${encodeURIComponent(id)}` });

export function readJob(body: unknown): Job | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const ok = ["queued", "running", "succeeded", "failed"];
  if (typeof b.id !== "string" || typeof b.status !== "string"
    || !ok.includes(b.status)) return null;
  return { id: b.id, status: b.status as Job["status"],
    result: b.result ?? null,
    errors: Array.isArray(b.errors) ? b.errors : [] };
}

/** The campaign id the boost job made, or null. */
export const boostedCampaign = (j: Job): string | null => {
  const id = (j.result as { platformCampaignId?: unknown } | null)
    ?.platformCampaignId;
  return typeof id === "string" && id !== "" ? id : null;
};

/** Pauses a campaign (its own switch only; nothing is deleted). Docs:
 * https://docs.zernio.com/v2/ads/create-campaign-status-change (read
 * 2026-12-21): `POST /v2/campaigns/status-changes`, body `{ status:
 * active|paused, campaigns: [{ platformCampaignId, platform }] }`, an
 * idempotency key, and a `202` job whose result has one row each. */
export const statusChangeRequest = (key: string, campaignId: string,
  platform: string, status: "active" | "paused", intent: string): Req =>
  ({ method: "POST", url: `${ZERNIO_API}/campaigns/status-changes`,
    headers: { ...auth(key), "content-type": "application/json",
      // one key for one intent: the service answers a repeated key from
      // its memory for a day, without doing anything
      "idempotency-key": `${status}:${campaignId}:${intent}` },
    body: JSON.stringify({ status, campaigns: [{
      platformCampaignId: campaignId, platform }] }) });

export const pauseRequest = (key: string, campaignId: string,
  platform: string, intent: string): Req =>
  statusChangeRequest(key, campaignId, platform, "paused", intent);

/** A campaign's own status read from its network now. Docs: https://
 * docs.zernio.com/v2/ads/get-campaign-live-status (read 2026-12-23). */
export const liveStatusRequest = (key: string, campaignId: string): Req =>
  ({ method: "GET", headers: auth(key), url: `${ZERNIO_API}/campaigns/${
    encodeURIComponent(campaignId)}/live-status` });

export type CampaignState = "live" | "paused" | "ended" | "unknown";

/** The network's own word for the status; `unknown` when it was not
 * read now (no live read on that network, or the call failed). */
export function readLiveStatus(body: unknown): CampaignState {
  const b = (body ?? {}) as { platformStatus?: unknown;
    statusReadAt?: unknown };
  if (!b.statusReadAt || typeof b.platformStatus !== "string") {
    return "unknown";
  }
  const s = b.platformStatus.toLowerCase();
  if (/^(active|enable|enabled)$/.test(s)) return "live";
  if (/^(paused|disable|disabled)$/.test(s)) return "paused";
  return /removed|deleted|archived|completed|cancel/.test(s) ? "ended"
    : "unknown";
}

/** The `platform` values the status change takes. Docs: https://docs.
 * zernio.com/ad-campaigns/update-ad-campaign-status (read 2026-12-21):
 * Meta ads are `facebook` or `instagram`, X is `twitter`. */
export const STATUS_PLATFORMS = ["facebook", "instagram", "tiktok",
  "linkedin", "pinterest", "google", "twitter", "openai", "reddit",
  "microsoft", "amazon", "tradedesk", "snapchat", "apple"] as const;

/** The status-change platform of a linked account's platform name (the
 * ads connection `metaads`, `tiktokads`, `googleads`, or a plain one),
 * or null when it is none the service pauses: never a guess. */
export function statusPlatformOf(platform: string): string | null {
  const s = platform.toLowerCase().replace(/-?ads$/, "");
  const p = ({ meta: "facebook", x: "twitter" } as Record<string,
    string>)[s] ?? s;
  return (STATUS_PLATFORMS as readonly string[]).includes(p) ? p : null;
}

/** The pause answered well: the row updated or was already paused. */
export function pausedOk(j: Job): boolean {
  const r = (j.result as { results?: { updated?: number; skipped?: number;
    error?: string }[] } | null)?.results?.[0];
  return j.status === "succeeded" && !!r && !r.error
    && ((r.updated ?? 0) > 0 || (r.skipped ?? 0) > 0);
}

/** A campaign's delivery for a range, one point a day. Docs: https://
 * docs.zernio.com/v2/metrics/get-campaign-metrics (read 2026-12-21):
 * `GET /v2/metrics/campaigns?campaignId=<platform id>&metrics=spend,
 * impressions,clicks,conversions&granularity=day&fromDate&toDate`; each
 * row has `currency`, `metrics` and `daily[]` (with `date`). */
export const campaignMetricsRequest = (key: string, campaignId: string,
  from: string, to: string): Req => ({ method: "GET", headers: auth(key),
  url: `${ZERNIO_API}/metrics/campaigns?${new URLSearchParams({
    campaignId, metrics: "spend,impressions,clicks,conversions",
    granularity: "day", fromDate: from, toDate: to })}` });

/** A campaign's whole-range total (no `granularity`): `data[].metrics`.
 * Same docs page: with no dates it reads only the last 90 days. A range
 * over 730 days is refused (live GET, 2026-12-23), so it starts 729
 * days back. */
export const campaignTotalRequest = (key: string, campaignId: string,
  today = new Date().toISOString().slice(0, 10)): Req => ({ method: "GET",
  headers: auth(key), url:
  `${ZERNIO_API}/metrics/campaigns?${new URLSearchParams({ campaignId,
    metrics: "spend,conversions",
    fromDate: addDays(today, -729) })}` });

/** The spend so far in dirhams, or null (not AED, not a number). */
export function readCampaignTotal(body: unknown, campaignId: string):
{ spentAed: number; results: number } | null {
  const rows = ((body ?? {}) as { data?: unknown }).data;
  const row = (Array.isArray(rows) ? rows : []).find((r) =>
    (r as { campaignId?: unknown }).campaignId === campaignId) as
    { currency?: unknown; metrics?: Record<string, unknown> } | undefined;
  if (!row || (row.currency !== "AED" && row.currency !== null)) {
    return null;
  }
  const spent = row.metrics?.spend ?? 0, res = row.metrics?.conversions ?? 0;
  const ok = (v: unknown): v is number => typeof v === "number"
    && Number.isFinite(v) && v >= 0;
  return ok(spent) && ok(res) ? { spentAed: spent, results: res } : null;
}

export type DayFigures = { spentAed: number; results: number;
  clicks: number; impressions: number };

/** One day's figures in dirhams, or null when they are not read: a
 * currency other than AED, or a figure that is not a whole number
 * (clicks, impressions) or is negative, is never converted or guessed.
 * A day with no row is a day of no delivery. */
export function readCampaignDay(body: unknown, campaignId: string,
  day: string): DayFigures | null {
  const rows = ((body ?? {}) as { data?: unknown }).data;
  const row = (Array.isArray(rows) ? rows : []).find((r) =>
    (r as { campaignId?: unknown }).campaignId === campaignId) as
    { currency?: unknown; daily?: unknown } | undefined;
  if (!row) return null;
  if (row.currency !== "AED" && row.currency !== null) return null;
  const pt = (Array.isArray(row.daily) ? row.daily : []).find((d) =>
    (d as { date?: unknown }).date === day) as
    Record<string, unknown> | undefined;
  if (!pt) return { spentAed: 0, results: 0, clicks: 0, impressions: 0 };
  const num = (v: unknown) => v === undefined ? 0 : v;
  const f = { spentAed: num(pt.spend), results: num(pt.conversions),
    clicks: num(pt.clicks), impressions: num(pt.impressions) };
  const ok = (v: unknown): v is number => typeof v === "number"
    && Number.isFinite(v) && v >= 0;
  const whole = (v: unknown): v is number => ok(v) && Number.isInteger(v);
  return ok(f.spentAed) && ok(f.results) && whole(f.clicks)
    && whole(f.impressions) ? f as DayFigures : null;
}

/** The account's totals over a range (the baseline and the report).
 * Docs: https://docs.zernio.com/v2/metrics/get-ad-account-metrics (read
 * 2026-12-21, openapi-v2.yaml `/metrics/ad-accounts`): `GET /v2/metrics/
 * ad-accounts?adAccountId=<Zernio ad account id>&granularity=day&
 * platform&fromDate&toDate`: `daily[]` rows of `date`, `currency`,
 * `spend`, `reach`, `clicks`, `conversions`. */
export const accountMetricsRequest = (key: string, adAccountId: string,
  platform: string, from: string, to: string): Req => ({ method: "GET",
  headers: auth(key), url: `${ZERNIO_API}/metrics/ad-accounts?${
    new URLSearchParams({ adAccountId, granularity: "day", platform,
      fromDate: from, toDate: to })}` });

/** The sum of the rows, or null when any row is not in AED. */
export function readAccountTotals(body: unknown): { spendAed: number;
  reach: number; clicks: number; results: number } | null {
  const rows = ((body ?? {}) as { daily?: unknown }).daily;
  const t = { spendAed: 0, reach: 0, clicks: 0, results: 0 };
  for (const r of Array.isArray(rows) ? rows : []) {
    const x = r as Record<string, unknown>;
    if (x.currency !== "AED") return null;
    const add = (k: keyof typeof t, v: unknown) => {
      if (v === undefined) return;
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0) {
        throw new Error("a figure that is not a number");
      }
      t[k] += v;
    };
    add("spendAed", x.spend); add("reach", x.reach);
    add("clicks", x.clicks); add("results", x.conversions);
  }
  return t;
}

/** What monitoring does with a reading: pause at the approved total,
 * warn at 80 per cent, else carry on. */
export function monitorAction(spentAed: number, a: CampaignApproval):
  "pause" | "warn" | "ok" {
  if (spentAed >= a.totalAed) return "pause";
  return spentAed >= a.totalAed * 0.8 ? "warn" : "ok";
}
