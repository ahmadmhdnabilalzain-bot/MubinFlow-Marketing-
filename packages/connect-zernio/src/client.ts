// The seam: one function sends a request. A test scripts it; a live
// run uses `fetch`. No other place sends anything out of the package.
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import {
  accountsRequest, adAccountsRequest, profileRequest, readAccounts,
  readAdAccounts,
} from "./accounts";
import {
  analyticsRequest, bestTimeRequest, readBestSlots, readTotals,
} from "./insights";
import {
  accountMetricsRequest, boostedCampaign, campaignMetricsRequest,
  campaignRequest, campaignTotalRequest, jobRequest, pausedOk,
  liveStatusRequest, pauseRequest, readLiveStatus, readAccountTotals,
  readCampaignDay, readCampaignTotal, readJob,
  type CampaignApproval, type CampaignPlan,
} from "./campaign";
import { setSlotsRequest, type QueueSlot } from "./calendar";
import {
  postMediaFault, presignRequest, readPresign, shaOf, uploadRequest,
  type MediaFile,
} from "./media";
import { creatorInfoRequest, readCreatorInfo } from "./tiktok";
import type { LinkedAccount } from "./accounts";
import {
  connectRequest, postApprovalFault, postOutcome,
  postRequest, findPostRequest, type ConnectIn, type PostIn,
  type Req,
} from "./rules";
import { postTimeFault } from "./time";

export type Http = (r: Req) =>
  Promise<{ status: number; body: unknown }>;

export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method,
    headers: r.file ? { ...r.headers, "content-length": String(r.file.size) }
      : r.headers,
    redirect: "error", ...(r.body ? { body: r.body } : r.bytes ? { body:
      r.bytes as unknown as BodyInit } : r.file ? { body: Readable.toWeb(
      createReadStream(r.file.path)) as unknown as BodyInit,
    duplex: "half" } : {}) } as RequestInit);
  return { status: res.status, body: await res.json().catch(() => null) };
};

/** The agency's Zernio client; `apiKey` comes from Secrets. */
export function createZernio(o: { apiKey: string; http?: Http;
  /** Waits between two reads of a job (tests pass none). */
  wait?: () => Promise<void>; tries?: number;
  /** The clock a post's time is read against. */
  now?: () => string }) {
  const http = o.http ?? fetchHttp;
  const now = o.now ?? (() => new Date().toISOString());
  const sleep = o.wait ?? (() => new Promise<void>((ok) =>
    setTimeout(ok, 1000)));
  /** Follows a job the service accepted (`202`) until it ends. */
  const settle = async (r: { status: number; body: unknown }) => {
    if (r.status !== 200 && r.status !== 201 && r.status !== 202) {
      return null;
    }
    let j = readJob(r.body);
    for (let n = 0; j && (j.status === "queued" || j.status === "running")
      && n < (o.tries ?? 30); n += 1) {
      await sleep();
      const next = await http(jobRequest(o.apiKey, j.id));
      j = next.status === 200 ? readJob(next.body) : null;
    }
    return j && (j.status === "succeeded" || j.status === "failed")
      ? j : null;
  };
  /** One day of one campaign; a day that is not read is an error. */
  const campaignDay = async (id: string, day: string) => {
    const r = await http(campaignMetricsRequest(o.apiKey, id, day, day));
    const f = r.status === 200 ? readCampaignDay(r.body, id, day) : null;
    if (!f) throw new Error(`campaign figures failed: ${r.status}`);
    return f;
  };
  return {
    /** The address the client's browser is sent to, posting only
     * unless the areas say more. */
    async connect(i: ConnectIn): Promise<string> {
      const r = await http(connectRequest(o.apiKey, i));
      const url = (r.body as { authUrl?: unknown } | null)?.authUrl;
      if (r.status !== 201 && r.status !== 200 || typeof url !== "string") {
        throw new Error(`connect failed: ${r.status}`);
      }
      return url;
    },
    /** The accounts the client linked into the client's profile. */
    async accounts(profileId: string): Promise<LinkedAccount[]> {
      const r = await http(accountsRequest(o.apiKey, profileId));
      if (r.status !== 200) throw new Error(`accounts failed: ${r.status}`);
      return readAccounts(r.body);
    },
    /** The ad accounts the profile's ads connections reach, with the
     * Zernio id of each (`platform` is Zernio's: Meta is `facebook`). */
    async adAccounts(profileId: string, platform: string) {
      const r = await http(adAccountsRequest(o.apiKey, { profileId,
        platform }));
      if (r.status !== 200) throw new Error(`ad accounts failed: ${r.status}`);
      return readAdAccounts(r.body);
    },
    /** The client's profile, made once (a second call finds it). */
    async createProfile(i: { name: string; externalId: string }) {
      const r = await http(profileRequest(o.apiKey, i));
      const id = (r.body as { id?: unknown } | null)?.id;
      if (r.status !== 200 && r.status !== 201 || typeof id !== "string") {
        throw new Error(`profile failed: ${r.status}`);
      }
      return id;
    },
    async setQueue(i: { profileId: string; name: string;
      slots: readonly QueueSlot[] }) {
      const r = await http(setSlotsRequest(o.apiKey, i));
      return r.status === 200 || r.status === 201;
    },
    async totals(i: { profileId: string; from: string; to: string }) {
      const r = await http(analyticsRequest(o.apiKey, i));
      if (r.status !== 200) throw new Error(`analytics failed: ${r.status}`);
      return readTotals(r.body);
    },
    /** The slots of the profile's best times on one platform. */
    async bestTime(i: { profileId: string; platform: string }) {
      const r = await http(bestTimeRequest(o.apiKey, i));
      if (r.status !== 200) throw new Error(`best time failed: ${r.status}`);
      return readBestSlots(r.body);
    },
    /** Refuses before sending unless the client approved this plan. */
    async startCampaign(p: CampaignPlan, a: CampaignApproval | undefined,
      linked: readonly LinkedAccount[], agency: readonly string[] = []) {
      const r = await http(campaignRequest(o.apiKey, p, a, linked, agency));
      const j = await settle(r);
      const id = j && j.status === "succeeded" ? boostedCampaign(j) : null;
      if (!id) throw new Error(`campaign failed: ${r.status}`);
      return id;
    },
    /** Pauses one campaign and waits for the job to say so. */
    async pauseCampaign(id: string, platform: string,
      intent: string = randomUUID()) {
      const r = await http(pauseRequest(o.apiKey, id, platform, intent));
      const j = await settle(r);
      // false is a clear "not done"; no clear answer is an error
      const refused = r.status >= 400 && r.status < 500
        && r.status !== 408 && r.status !== 409;
      if (!j && !refused) {
        throw new Error(`no clear answer to the pause: ${r.status}`);
      }
      return j !== null && pausedOk(j);
    },
    /** The status read from the network now. */
    async campaignStatus(id: string) {
      const r = await http(liveStatusRequest(o.apiKey, id));
      return r.status === 200 ? readLiveStatus(r.body) : "unknown";
    },
    /** One day's spend, or the whole spend so far without a day. */
    async campaignSpend(id: string, day?: string) {
      if (day) {
        const f = await campaignDay(id, day);
        return { spentAed: f.spentAed, results: f.results };
      }
      const r = await http(campaignTotalRequest(o.apiKey, id));
      const t = r.status === 200 ? readCampaignTotal(r.body, id) : null;
      if (!t) throw new Error(`spend failed: ${r.status}`);
      return t;
    },
    async campaignInsights(id: string, day: string) {
      const f = await campaignDay(id, day);
      return { clicks: f.clicks, impressions: f.impressions };
    },
    /** The account's figures over a range, all in dirhams. */
    async accountTotals(adAccountId: string, platform: string,
      from: string, to: string) {
      const r = await http(accountMetricsRequest(o.apiKey, adAccountId,
        platform, from, to));
      const t = r.status === 200 ? readAccountTotals(r.body) : null;
      if (!t) throw new Error(`totals failed: ${r.status}`);
      return t;
    },
    /** One upload per asset: presign, then the bytes with no key sent. */
    async upload(f: MediaFile) {
      const p = await http(presignRequest(o.apiKey, f));
      const pre = p.status === 200 || p.status === 201
        ? readPresign(p.body) : null;
      if (!pre) throw new Error(`presign failed: ${p.status}`);
      const u = await http(uploadRequest(pre.uploadUrl, f));
      if (u.status !== 200) throw new Error(`upload failed: ${u.status}`);
      return { publicUrl: pre.publicUrl, key: pre.key,
        sha256: shaOf(f) };
    },
    async tiktokInfo(accountId: string) {
      const r = await http(creatorInfoRequest(o.apiKey, accountId));
      return r.status === 200 ? readCreatorInfo(r.body) : null;
    },
    /** The post already made under our id, one that failed or was
     * cancelled aside; `null` when there is none. Unread is an error. A
     * `Idempotency-Key` is kept for 24 hours only (docs.zernio.com/v2). */
    async findPost(externalId: string): Promise<{ id: string } | null> {
      const r = await http(findPostRequest(o.apiKey, externalId));
      const rows = (r.body as { data?: unknown } | null)?.data;
      if (r.status !== 200 || !Array.isArray(rows)) {
        throw new Error(`posts not read: ${r.status}`);
      }
      return (rows as { id: string; status?: string;
        externalId?: string }[]).find((p) => p.externalId === externalId
        && p.status !== "failed" && p.status !== "cancelled") ?? null;
    },
    /** One post's state as it stands; null when it is not found. */
    async postState(externalId: string, id: string) {
      const r = await http(findPostRequest(o.apiKey, externalId));
      const rows = (r.body as { data?: unknown } | null)?.data;
      if (r.status !== 200 || !Array.isArray(rows)) {
        throw new Error(`posts not read: ${r.status}`);
      }
      const all = rows as { id: string; status?: string; platforms?:
        { platform: string; status?: string }[] }[];
      return all.find((p) => p.id === id) ?? null;
    },
    async post(i: PostIn) {
      const need = postApprovalFault(i) ?? postTimeFault(i, now())
        ?? postMediaFault(i);
      if (need) throw new Error(`post refused: ${need}`);
      const r = await http(postRequest(o.apiKey, i));
      return { outcome: postOutcome(r.status, r.body), body: r.body };
    },
  };
}
