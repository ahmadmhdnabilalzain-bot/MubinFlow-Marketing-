// A stand-in for Zernio's address, for tests and live runs on fakes:
// it answers the way the pack says the service does and records every
// call, so a test can see that nothing went to an account of ours.
// Nothing here leaves the process.
import { createReadStream } from "node:fs";
import type { Http } from "./client";
import type { LinkedAccount } from "./accounts";
import type { Totals } from "./insights";

export type FakeZernio = { http: Http;
  calls: { method: string; url: string; body: unknown }[];
  posts: Map<string, unknown>; campaigns: Map<string, { paused: boolean;
    spent: number; body: Record<string, unknown> }>;
  /** Totals the analytics answer gives for a range, by `from` date. */
  totals: Map<string, Totals>;
  /** The slots `/analytics/best-time` answers, by platform. */
  bestTime: Map<string, unknown[]>;
  /** What the insights answer gives for a campaign's day. */
  insights: Map<string, { clicks: number; impressions: number }>;
  /** The currency the metrics answer names. */
  currency: { v: string | null };
  /** Daily rows the account metrics give, by ad account id. */
  accountRows: Map<string, Record<string, unknown>[]>;
  /** The ad accounts a profile's ads connections reach. */
  adAccountList: Map<string, Record<string, unknown>[]>;
  /** What was PUT to the upload address: type, size, and any auth. */
  uploads: Map<string, { type: string; bytes: number;
    auth: string | undefined }>;
  /** A day on: Zernio no longer knows the posts' idempotency keys. */
  expireKeys: () => void;
  /** The next post goes out as a feed post only: its story fails. */
  partialNext: () => void;
  /** The next post is made and its answer lost on the way. */
  loseNext: () => void;
  /** What the accounts' publishing limits answer from now on. */
  creator: (info: Record<string, unknown>) => void;
  /** The next calls to `path` answer with these statuses. */
  failNext: (path: string, statuses: number[]) => void };

export function fakeZernio(accounts: LinkedAccount[]): FakeZernio {
  const calls: FakeZernio["calls"] = [];
  const posts = new Map<string, unknown>();
  const campaigns: FakeZernio["campaigns"] = new Map();
  const totals = new Map<string, Totals>();
  const insights = new Map<string, { clicks: number;
    impressions: number }>();
  const bestTime = new Map<string, unknown[]>();
  const jobs = new Map<string, Record<string, unknown> & { status: string }>();
  const currency = { v: "AED" as string | null };
  const adAccountList = new Map<string, Record<string, unknown>[]>();
  const accountRows = new Map<string, Record<string, unknown>[]>();
  const profiles = new Map<string, string>();
  const changes = new Map<string, { status: number; body: unknown }>();
  const uploads: FakeZernio["uploads"] = new Map();
  const next = { partial: false, lose: false };
  let tiktokInfo: Record<string, unknown> = { platform: "tiktok",
    canPostMore: true,
    privacyLevels: [{ value: "PUBLIC_TO_EVERYONE", label: "Everyone" },
      { value: "SELF_ONLY", label: "Only me" }],
    postingLimits: { interactionSettings: { allow_comment: {
      enabled: true }, allow_duet: { enabled: false }, allow_stitch: {
      enabled: false } } } };
  const fails = new Map<string, number[]>();
  const http: Http = async (r) => {
    const u = new URL(r.url);
    const body = r.body ? JSON.parse(r.body) : null;
    calls.push({ method: r.method, url: r.url, body });
    const path = u.pathname.replace(/^\/v\d+/, "");
    const idem = r.headers["idempotency-key"];
    const queued = fails.get(path);
    if (queued?.length) return { status: queued.shift()!, body: {
      error: { retryable: true } } };
    // v2: `{ data: [...] }`, each row's id is `id`
    if (path === "/accounts") return { status: 200, body: { data:
      accounts.filter((a) => a.profileId === u.searchParams.get(
        "profileId")).map((a) => ({ ...a, id: a.accountId })) } };
    if (path === "/media/uploads") {
      const n = uploads.size + 1;
      return { status: 201, body: { id: `temp/m${n}`, uploadUrl:
        `https://upload.fake/u${n}`, url: `https://cdn.fake/m${n}`,
      expiresIn: 3600 } };
    }
    if (u.hostname === "upload.fake" && r.method === "PUT") {
      uploads.set(u.pathname, { type: r.headers["content-type"] ?? "",
        bytes: r.file ? await counted(r.file.path) : r.bytes?.length ?? 0,
        auth: r.headers.authorization });
      return { status: 200, body: null };
    }
    if (/\/accounts\/[^/]+\/publishing-limits$/.test(path)) {
      return { status: 200, body: tiktokInfo };
    }
    if (path === "/profiles") {
      const key = r.headers["idempotency-key"] ?? "";
      if (!profiles.has(key)) profiles.set(key, `prof-${profiles.size + 1}`);
      return { status: 201, body: { id: profiles.get(key) } };
    }
    if (path === "/posts/validations") return { status: 200, body: {
      valid: true, issues: [], destinations: ((body?.platforms ?? []) as {
        platform: string; accountId?: string }[]).map((d) => ({
        platform: d.platform, accountId: d.accountId ?? null,
        characters: null, tiktokDirectPost: d.platform === "tiktok"
          ? { canPublish: true, alreadyPostedToday: false, reason: "" }
          : null })) } };
    if (path === "/posts" && r.method === "GET") {
      const own = u.searchParams.get("externalId");
      return { status: 200, body: { data: [...posts.values()].filter((p) =>
        (p as { externalId?: string }).externalId === own),
      pagination: { hasMore: false, nextCursor: null } } };
    }
    if (path === "/posts") {
      const key = r.headers["idempotency-key"] ?? "";
      const id = `post-${posts.size + 1}`;
      for (const d of (body?.platforms ?? []) as Record<string,
        unknown>[]) {
        const bad = Object.keys(d).filter((k) => !["platform", "accountId",
          "customContent", "customMedia", "scheduledFor",
          "platformOptions"].includes(k));
        if (bad.length > 0) return { status: 400, body: { error: { code:
          "unknown_field", message: bad.join(), retryable: false } } };
      }
      if (posts.has(key)) return { status: 200, body: posts.get(key) };
      const part = next.partial;
      next.partial = false;
      const platforms = ((body?.platforms ?? []) as { platform: string;
        platformOptions?: { contentType?: string } }[]).map((d) => ({
        ...d, status: part && d.platformOptions?.contentType === "story"
          ? "failed" : "published" }));
      posts.set(key, { id, status: part ? "partial" : "scheduled",
        externalId: body?.externalId ?? null, platforms });
      if (next.lose) {
        next.lose = false;
        throw new Error("the connection dropped");
      }
      return { status: part ? 207 : 201, body: posts.get(key) };
    }
    if (path === "/metrics/accounts") {
      const t = totals.get(u.searchParams.get("fromDate") ?? "");
      return { status: 200, body: { data: t ? [{ date: "", accountId: null,
        platform: null, profileId: null, username: null, metrics: {
          postCount: t.posts, reach: t.reach, impressions: t.impressions,
          engagement: t.engagements, clicks: t.clicks,
          followers: t.followers } }] : [] } };
    }
    if (path === "/metrics/posts") return { status: 200, body: { data: (
      bestTime.get(u.searchParams.get("platform") ?? "") ?? []).map((r) => {
      const x = r as { day_of_week: number; hour: number; post_count: number;
        avg_engagement: number };
      return {
      dayOfWeek: x.day_of_week + 1, hour: x.hour, postCount: x.post_count,
      metrics: { engagement: x.avg_engagement * x.post_count } };
    }) } };
    const boost = /^\/ad-accounts\/([^/]+)\/boosts$/.exec(path);
    if (boost) {
      const id = `camp-${campaigns.size + 1}`;
      campaigns.set(id, { paused: false, spent: 0, body: body ?? {} });
      const job = { id: `job-${jobs.size + 1}`, type: "ad_boost",
        status: "queued", progress: { done: 0, total: 1 }, result: {
          platformCampaignId: id, campaignId: null, ads: [] }, errors: [] };
      jobs.set(job.id, job);
      return { status: 202, body: { ...job, result: null } };
    }
    const seen = /^\/campaigns\/([^/]+)\/live-status$/.exec(path);
    if (seen) {
      const c = campaigns.get(decodeURIComponent(seen[1]!));
      return c ? { status: 200, body: { statusReadAt:
        new Date().toISOString(), platformStatus: c.paused ? "PAUSED"
          : "ACTIVE" } } : { status: 404, body: null };
    }
    if (path === "/campaigns/status-changes") {
      // a key already used is answered from memory: nothing is done
      const kept = changes.get(idem ?? "");
      if (idem && kept) return kept;
      const rows = ((body?.campaigns ?? []) as { platformCampaignId:
        string }[]).map((x) => {
        const c = campaigns.get(x.platformCampaignId);
        if (!c) return { platformCampaignId: x.platformCampaignId,
          updated: 0, skipped: 0, error: "no campaign",
          errorCode: "invalid_resource_state" };
        const was = c.paused;
        c.paused = body?.status === "paused";
        return { platformCampaignId: x.platformCampaignId,
          updated: was === c.paused ? 0 : 1, skipped: was === c.paused ? 1
            : 0, platformCampaignStatus: c.paused ? "PAUSED" : "ACTIVE" };
      });
      const job = { id: `job-${jobs.size + 1}`, type:
        "campaign_bulk_status", status: "queued", progress: { done: 0,
          total: rows.length }, errors: [], result: { totals: { updated:
            rows.filter((x) => x.updated).length, skipped: rows.filter((
              x) => x.skipped).length, failed: rows.filter((x) =>
              "error" in x).length }, results: rows } };
      jobs.set(job.id, job);
      const answer = { status: 202, body: { ...job, result: null } };
      if (idem) changes.set(idem, answer);
      return answer;
    }
    const jm = /^\/jobs\/([^/]+)$/.exec(path);
    if (jm) {
      const j = jobs.get(decodeURIComponent(jm[1]!));
      if (!j) return { status: 404, body: null };
      j.status = j.status === "queued" ? "running" : "succeeded";
      return { status: 200, body: j.status === "succeeded" ? j
        : { ...j, result: null } };
    }
    if (path === "/metrics/campaigns") {
      const ids = (u.searchParams.get("campaignId") ?? "").split(",");
      const day = u.searchParams.get("fromDate") ?? "";
      if (!u.searchParams.has("granularity")) return { status: 200, body: {
        data: ids.filter((i) => campaigns.has(i)).map((i) => ({ platform:
          "facebook", campaignId: i, currency: currency.v, metrics: {
            spend: campaigns.get(i)!.spent, conversions: 0 } })) } };
      return { status: 200, body: { data: ids.filter((i) => campaigns.has(
        i)).map((i) => ({ platform: "facebook", campaignId: i, currency:
        currency.v, daily: [{ date: day, spend: campaigns.get(i)!.spent,
          ...(insights.get(i) ?? { clicks: 0, impressions: 0 }),
          conversions: 0 }] })) } };
    }
    if (path === "/ad-accounts") {
      const pf = u.searchParams.get("platform");
      return { status: 200, body: { data: (adAccountList.get(
        u.searchParams.get("profileId") ?? "") ?? []).filter((x) =>
        !pf || x.platform === pf), pagination: { nextCursor: null,
        hasMore: false } } };
    }
    if (path === "/metrics/ad-accounts") return { status: 200, body: {
      daily: accountRows.get(u.searchParams.get("adAccountId") ?? "")
        ?? [] } };
    return { status: 404, body: null };
  };
  const expireKeys = () => {
    changes.clear();
    for (const [k, v] of [...posts]) {
      posts.delete(k);
      posts.set(`gone:${posts.size}:${k}`, v);
    }
  };
  return { http, calls, expireKeys,
    partialNext: () => { next.partial = true; },
    loseNext: () => { next.lose = true; },
    creator: (info) => { tiktokInfo = info; }, posts, campaigns, totals,
      uploads, insights,
    bestTime, currency, accountRows, adAccountList,
    failNext: (p, s) => { fails.set(p, s); } };
}

/** The bytes of a file, counted as they are read in pieces. */
async function counted(path: string): Promise<number> {
  let n = 0;
  for await (const p of createReadStream(path)) n += p.length;
  return n;
}
