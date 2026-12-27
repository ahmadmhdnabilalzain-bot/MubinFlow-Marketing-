// The days of a built, paused campaign moved in the client's own ad
// account, on the same campaign: each of its ad sets is edited and then
// read back from the platform. Written from the official package
// (@zernio/node 0.4.526, dist/index.d.ts, read 2026-12-27): PATCH
// `/ad-sets/{adSetId}` (`UpdateAdSetData$1`, line 117447; `startDate` and
// `endDate`, lines 117631-2) and GET `/ad-accounts/{id}/live-ad-sets`
// (`LiveAdSet`, line 13074; `schedule`, line 13098). That list is read
// live for Meta and TikTok; the other platforms have no door. The read
// back decides: days not taken are never called moved.
import { auth, ZERNIO_API, type Http } from
  "@payroll/marketing-connect-zernio";
import type { AdsBuilt, AdsDates, AdsRedated } from
  "@payroll/marketing-worker-service";
import type { Record_, ZernioPortDeps } from "./ads-zernio-port";

/** What this writer keeps of each campaign it made. */
export const BUILT = "ads-zernio-built";
export const REDATES = ["meta", "tiktok"] as const;
const MAX_PAGES = 10;
type AdSet = { platformAdSetId?: unknown; platformCampaignId?: unknown;
  schedule?: { startDate?: unknown; endDate?: unknown } | null };
type Door = { key: string; http: Http };

/** The campaign's ad sets now; null where they cannot all be read. */
async function adSets(d: Door, ref: string, campaign: string):
  Promise<AdSet[] | null> {
  const first = `${ZERNIO_API}/ad-accounts/${encodeURIComponent(ref)}`
    + "/live-ad-sets?limit=500";
  const rows: AdSet[] = [];
  let url = first;
  for (let n = 0; n < MAX_PAGES; n += 1) {
    const r = await d.http({ method: "GET", url, headers: auth(d.key) })
      .catch(() => ({ status: 0, body: null }));
    const b = (r.body ?? {}) as { data?: unknown; pagination?:
      { nextCursor?: unknown; hasMore?: unknown } };
    if (r.status !== 200 || !Array.isArray(b.data)) return null;
    rows.push(...b.data as AdSet[]);
    const next = b.pagination?.nextCursor;
    if (typeof next !== "string" || !next) {
      return b.pagination?.hasMore === true ? null
        : rows.filter((x) => x.platformCampaignId === campaign);
    }
    url = `${first}&cursor=${encodeURIComponent(next)}`;
  }
  return null;
}

/** The Gulf day of what the platform reads. */
function day(v: unknown): string {
  const at = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isNaN(at) ? "" : new Date(at + 4 * 36e5).toISOString()
    .slice(0, 10);
}

export async function redate(d: Door, ref: string, campaign: string,
  to: AdsDates): Promise<AdsRedated> {
  const no = (why: string): AdsRedated => ({ ok: false, why });
  const sets = await adSets(d, ref, campaign);
  if (!sets?.length) return no("The campaign's ad sets cannot be read.");
  for (const s of sets) {
    if (typeof s.platformAdSetId !== "string") {
      return no("An ad set of the campaign has no id.");
    }
    const r = await d.http({ method: "PATCH", url: `${ZERNIO_API}/ad-sets/${
      encodeURIComponent(s.platformAdSetId)}`, headers: { ...auth(d.key),
      "content-type": "application/json" }, body: JSON.stringify({
      startDate: `${to.startDate}T00:00:00+04:00`,
      endDate: `${to.endDate}T23:59:59+04:00` }) })
      .catch(() => ({ status: 0, body: null }));
    if (r.status < 200 || r.status >= 300) {
      return no(`The platform did not take the new days (${r.status}).`);
    }
  }
  const now = await adSets(d, ref, campaign);
  if (!now?.length) return no("The new days cannot be read back.");
  const other = now.find((s) => day(s.schedule?.startDate) !== to.startDate
    || day(s.schedule?.endDate) !== to.endDate);
  return other ? { ok: true, read: {
    startDate: day(other.schedule?.startDate),
    endDate: day(other.schedule?.endDate) } } : { ok: true, read: to };
}

/** Days a person set in the ad account: kept, so a start is not refused
 * after the old last one. */
export async function keepDates(d: ZernioPortDeps, client: string,
  built: AdsBuilt, to: AdsDates) {
  const at = `${client}/${built.campaignId}`;
  const made = await d.records.get<Record_>(BUILT, at);
  if (made) await d.records.put(BUILT, at, { ...made, endDate: to.endDate });
}

/** Its days moved; the start is refused after the last one we keep. */
export async function move(d: ZernioPortDeps, client: string,
  built: AdsBuilt, to: AdsDates): Promise<AdsRedated> {
  const made = await d.records.get<Record_>(BUILT,
    `${client}/${built.campaignId}`);
  if (!made?.ref) return { ok: false, why: "Its ad account is not kept." };
  const got = await redate(d, made.ref, built.campaignId, to);
  if (got.ok && got.read.endDate === to.endDate) {
    await keepDates(d, client, built, to);
  }
  return got;
}
