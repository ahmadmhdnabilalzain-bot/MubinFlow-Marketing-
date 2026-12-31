// GA4 Data API: run report and realtime, from
// https://developers.google.com/analytics/devguides/reporting/data/v1/
// quotas and .../rest/v1beta/properties/runRealtimeReport (read
// 2026-12-10). POST analyticsdata.googleapis.com/v1beta/properties/
// {id}:runReport or :runRealtimeReport. A standard property has
// 200,000 tokens a day, 40,000 an hour, 10 concurrent requests; every
// request here sets returnPropertyQuota, the balance is read from the
// answer and a call is refused while the hour's balance is spent.
// Realtime reaches back 30 minutes, 2 minute ranges. Read only.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { clean } from "./clean";
import { createReader, type OauthOptions, type Reader } from
  "./gsc-auth";
import { GA4_LIMITS, HOSTS } from "./gsc-limits";
import { at, bad, dayOk, num } from "./gsc-site";
import { GA4_DIMENSIONS, GA4_METRICS, GA4_REALTIME_DIMENSIONS,
  GA4_REALTIME_METRICS, GA4_REPORTS } from "./ga4-standard";

export type Ga4Request = {
  property: string;
  /** A named report from `GA4_REPORTS`, or your own lists. */
  report?: string; dimensions?: string[]; metrics?: string[];
  startDate: string; endDate: string; limit?: number; offset?: number;
};
export type Ga4Row = { dimensions: Record<string, string>;
  metrics: Record<string, number> };
export type Ga4Quota = { tokensDayLeft?: number; tokensHourLeft?: number;
  projectHourLeft?: number };
export type Ga4Report = { property: string; startDate: string;
  endDate: string; rows: Ga4Row[]; rowCount?: number; quota: Ga4Quota;
  readAt: string; source: "ga4-data-api"; notRead: NotRead[] };

/** Tokens left in an hour below which no more calls are made. */
const SAFETY = 500;
const REL = /^(\d{1,4})(daysAgo)$|^today$|^yesterday$/;
const when = (v: unknown) => dayOk(v) || (typeof v === "string"
  && REL.test(v));

/** The property's number, or null. Takes `properties/123` or 123. */
export function propertyId(p: unknown): string | null {
  const m = /^(?:properties\/)?(\d{1,15})$/.exec(String(p ?? ""));
  return m ? m[1]! : null;
}

function pick(a: Ga4Request) {
  const n = a.report ? GA4_REPORTS[a.report] : undefined;
  return { dims: a.dimensions ?? n?.dimensions ?? [],
    mets: a.metrics ?? n?.metrics ?? [], named: n };
}

export function reportWhy(a: Ga4Request): string | null {
  if (!propertyId(a.property)) return "the property is a number or "
    + "properties/number";
  if (a.report !== undefined && !GA4_REPORTS[a.report]) {
    return "that named report is not one of ours";
  }
  const { dims, mets } = pick(a);
  if (!mets.length) return "at least one metric is needed";
  if (dims.some((d) => !(GA4_DIMENSIONS as readonly string[])
    .includes(d)) || mets.some((m) => !(GA4_METRICS as readonly string[])
    .includes(m))) return "a dimension or metric is not on our "
    + "standard list";
  if (!when(a.startDate) || !when(a.endDate)) return "the dates are "
    + "YYYY-MM-DD, today, yesterday or NdaysAgo";
  const L = GA4_LIMITS.rowsMax;
  if (a.limit !== undefined && !(Number.isInteger(a.limit)
    && a.limit >= 1 && a.limit <= L)) return `the limit is 1 to ${L}`;
  return a.offset === undefined || (Number.isInteger(a.offset)
    && a.offset >= 0) ? null : "the offset is zero or more";
}

function filterOf(f: { dimension: string; regex: string }) {
  return { filter: { fieldName: f.dimension, stringFilter: {
    matchType: "PARTIAL_REGEXP", value: f.regex,
    caseSensitive: false } } };
}

export function ga4Run(reader: Reader, o: OauthOptions) {
  return async (_client: string, a: Ga4Request) => {
    const why = reportWhy(a);
    if (why) return bad(why);
    const id = propertyId(a.property)!;
    const { dims, mets, named } = pick(a);
    const r = await reader.begin().post({ service: "ga4",
      key: `ga4:${id}` }, `${HOSTS.ga4}/properties/${id}:runReport`, {
      dateRanges: [{ startDate: a.startDate, endDate: a.endDate }],
      dimensions: dims.map((name) => ({ name })),
      metrics: mets.map((name) => ({ name })),
      limit: String(a.limit ?? GA4_LIMITS.rowsDefault),
      ...(a.offset ? { offset: String(a.offset) } : {}),
      ...(named?.filter ? { dimensionFilter: filterOf(named.filter) }
        : {}),
      ...(named && mets.includes(named.orderBy) ? { orderBys: [{
        metric: { metricName: named.orderBy }, desc: true }] } : {}),
      returnPropertyQuota: true });
    if (!r.ok) return r;
    const out = report(r.json, a, id, at(o.now()));
    holdIf(reader, `ga4:${id}`, out.quota, o.now());
    return marketingOk({ report: out });
  };
}

/** Stop calling while the hour's balance is under the safety mark. */
export function holdIf(reader: Reader, key: string, q: Ga4Quota,
  now: number): void {
  const left = Math.min(q.tokensHourLeft ?? Infinity,
    q.projectHourLeft ?? Infinity);
  if (Number.isFinite(left)) reader.hold(key, left - SAFETY,
    now + 3600 * 1000);
}

export function quotaOf(j: any): Ga4Quota {
  const q = j?.propertyQuota ?? {};
  const left = (v: any) => num(v?.remaining);
  const [d, h, p] = [left(q.tokensPerDay), left(q.tokensPerHour),
    left(q.tokensPerProjectPerHour)];
  return { ...(d === undefined ? {} : { tokensDayLeft: d }),
    ...(h === undefined ? {} : { tokensHourLeft: h }),
    ...(p === undefined ? {} : { projectHourLeft: p }) };
}

export function rowsOf(j: any): Ga4Row[] {
  const dh = (j?.dimensionHeaders ?? []).map((h: any) =>
    clean(h?.name, 80));
  const mh = (j?.metricHeaders ?? []).map((h: any) => clean(h?.name, 80));
  return (Array.isArray(j?.rows) ? j.rows : []).slice(0, 250000)
    .map((r: any) => ({
      dimensions: Object.fromEntries(dh.map((n: string, i: number) =>
        [n, clean(r?.dimensionValues?.[i]?.value, 500)])),
      metrics: Object.fromEntries(mh.map((n: string, i: number) =>
        [n, Number(r?.metricValues?.[i]?.value)])
        .filter(([, v]: [string, number]) => Number.isFinite(v))) }));
}

export function notes(j: any, n: number): NotRead[] {
  const out: NotRead[] = [];
  const total = num(j?.rowCount);
  if (total !== undefined && total > n) out.push({ what: "later rows",
    why: `the service holds ${total} rows; ${n} were read` });
  if (j?.metadata?.dataLossFromOtherRow) out.push({ what: "small rows",
    why: "the service folded rare values into an (other) row" });
  if (j?.metadata?.subjectToThresholding) out.push({ what: "some "
    + "values", why: "the service withheld values under its privacy "
    + "thresholds" });
  return out;
}

function report(j: any, a: Ga4Request, id: string,
  readAt: string): Ga4Report {
  const rows = rowsOf(j);
  const total = num(j?.rowCount);
  return { property: `properties/${id}`, startDate: a.startDate,
    endDate: a.endDate, rows, quota: quotaOf(j), readAt,
    source: "ga4-data-api", notRead: notes(j, rows.length),
    ...(total === undefined ? {} : { rowCount: total }) };
}

export type Ga4Realtime = { property: string; minutes: number;
  rows: Ga4Row[]; quota: Ga4Quota; readAt: string;
  source: "ga4-data-api"; notRead: NotRead[] };

export function ga4Realtime(reader: Reader, o: OauthOptions) {
  return async (_client: string, a: { property: string;
    dimensions?: string[]; metrics?: string[]; minutes?: number;
    is360?: boolean }) => {
    const id = propertyId(a.property);
    const dims = a.dimensions ?? [], mets = a.metrics ?? ["activeUsers"];
    const span = a.is360 ? 60 : GA4_LIMITS.realtimeMinutes;
    const minutes = a.minutes ?? span;
    if (!id) return bad("the property is a number or properties/number");
    if (dims.some((d) => !(GA4_REALTIME_DIMENSIONS as readonly string[])
      .includes(d)) || !mets.length || mets.some((m) =>
      !(GA4_REALTIME_METRICS as readonly string[]).includes(m))) {
      return bad("a realtime dimension or metric is not on our list");
    }
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > span) {
      return bad(`the minutes are 1 to ${span}`);
    }
    const r = await reader.begin().post({ service: "ga4",
      key: `ga4rt:${id}` }, `${HOSTS.ga4}/properties/${id}:runRealtimeReport`,
    { dimensions: dims.map((name) => ({ name })),
      metrics: mets.map((name) => ({ name })),
      minuteRanges: [{ startMinutesAgo: minutes - 1, endMinutesAgo: 0 }],
      returnPropertyQuota: true });
    if (!r.ok) return r;
    const rows = rowsOf(r.json), quota = quotaOf(r.json);
    holdIf(reader, `ga4rt:${id}`, quota, o.now());
    return marketingOk({ realtime: { property: `properties/${id}`,
      minutes, rows, quota, readAt: at(o.now()),
      source: "ga4-data-api" as const, notRead: notes(r.json,
        rows.length) } satisfies Ga4Realtime });
  };
}

/** GA4 reads, for one client's sign-in. */
export function ga4(o: OauthOptions) {
  const reader = createReader(o);
  return { run: ga4Run(reader, o), realtime: ga4Realtime(reader, o) };
}
