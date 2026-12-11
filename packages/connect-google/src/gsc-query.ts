// Search Console search analytics by query, page, country and device,
// from https://developers.google.com/webmaster-tools/v1/
// searchanalytics/query (read 2026-12-10): POST .../sites/{site}/
// searchAnalytics/query, rowLimit 1 to 25,000, startRow to page, top
// rows only ("does not guarantee to return all data rows"). Read
// only; one call a page; stand-in answers in the tests.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { clean } from "./clean";
import { createReader, type OauthOptions, type Reader } from
  "./gsc-auth";
import { GSC_FIELDS, GSC_LIMITS, HOSTS } from "./gsc-limits";
import { at, bad, dayOk, num, siteWhy } from "./gsc-site";

export type GscFilter = { dimension: string; operator?: string;
  expression: string };
export type GscQuery = {
  site: string; startDate: string; endDate: string;
  /** One of the four standard views, or `dimensions` for your own. */
  by?: "query" | "page" | "country" | "device";
  dimensions?: string[]; type?: string; filters?: GscFilter[];
  rowLimit?: number; startRow?: number; dataState?: string;
  /** Pages of rows to read, 1 to 10; 1 if unset. */
  pages?: number;
};
export type GscRow = { keys: string[]; clicks: number;
  impressions: number; ctr: number; position?: number };
export type GscReport = { site: string; startDate: string;
  endDate: string; dimensions: string[]; rows: GscRow[];
  aggregation?: string; firstIncompleteDate?: string; readAt: string;
  source: "search-console"; notRead: NotRead[] };

const OK = (l: readonly string[], v: unknown) =>
  typeof v === "string" && l.includes(v);

/** Why a query is refused, or null. */
export function queryWhy(q: GscQuery): string | null {
  const s = siteWhy(q.site);
  if (s) return s;
  if (!dayOk(q.startDate) || !dayOk(q.endDate)
    || q.startDate > q.endDate) return "the dates are YYYY-MM-DD, the "
    + "start not after the end";
  const d = dimsOf(q);
  if (d.some((x) => !OK(GSC_FIELDS.dimensions, x))
    || new Set(d).size !== d.length) return "a dimension is not "
    + "offered or is given twice";
  if (q.type !== undefined && !OK(GSC_FIELDS.types, q.type)) {
    return "the type is not one the page lists";
  }
  if (q.dataState !== undefined
    && !OK(GSC_FIELDS.dataStates, q.dataState)) {
    return "the data state is final, all or hourly_all";
  }
  const f = (q.filters ?? []).find((x) => !OK(GSC_FIELDS.dimensions,
    x.dimension) || x.dimension === "date" || x.dimension === "hour"
    || (x.operator !== undefined && !OK(GSC_FIELDS.operators,
      x.operator)) || typeof x.expression !== "string"
    || x.expression.length > 4096);
  if (f) return "a filter names a dimension, operator or value that "
    + "the page does not list";
  return limitsWhy(q);
}

function limitsWhy(q: GscQuery): string | null {
  const w = (v: unknown, lo: number, hi: number) =>
    v === undefined || (Number.isInteger(v) && (v as number) >= lo
      && (v as number) <= hi);
  if (!w(q.rowLimit, 1, GSC_LIMITS.rowLimitMax)) return "the row limit "
    + `is 1 to ${GSC_LIMITS.rowLimitMax}`;
  if (!w(q.startRow, 0, 1e7)) return "the start row is a whole "
    + "number of zero or more";
  return w(q.pages, 1, 10) ? null : "pages is 1 to 10";
}

const dimsOf = (q: GscQuery) => q.dimensions ?? (q.by ? [q.by] : []);

function body(q: GscQuery, startRow: number, rowLimit: number) {
  return { startDate: q.startDate, endDate: q.endDate,
    dimensions: dimsOf(q), rowLimit, startRow,
    ...(q.type ? { type: q.type } : {}),
    ...(q.dataState ? { dataState: q.dataState } : {}),
    ...(q.filters?.length ? { dimensionFilterGroups: [{ groupType:
      "and", filters: q.filters.map((f) => ({ dimension: f.dimension,
        operator: f.operator ?? "equals",
        expression: f.expression })) }] } : {}) };
}

export function gscQuery(reader: Reader, o: OauthOptions) {
  return async (_client: string, q: GscQuery) => {
    const why = queryWhy(q);
    if (why) return bad(why);
    const op = reader.begin();
    const limit = q.rowLimit ?? GSC_LIMITS.rowLimitDefault;
    const url = `${HOSTS.gsc}/sites/${encodeURIComponent(q.site)}/`
      + "searchAnalytics/query";
    const rows: GscRow[] = [];
    let last: any = {}, more = false;
    for (let p = 0; p < (q.pages ?? 1); p++) {
      const r = await op.post({ service: "gsc", key:
        `gsc-analytics:${q.site}`, window: { perMinute:
          GSC_LIMITS.analyticsPerSiteMinute } }, url,
      body(q, (q.startRow ?? 0) + p * limit, limit));
      if (!r.ok) return r;
      last = r.json;
      const got = Array.isArray(r.json.rows) ? r.json.rows : [];
      rows.push(...got.map(toRow).filter((x: GscRow | null) => x));
      more = got.length >= limit;
      if (!more) break;
    }
    return marketingOk({ report: report(q, rows, last, more,
      at(o.now())) });
  };
}

function toRow(r: any): GscRow | null {
  const [c, i, t] = [num(r?.clicks), num(r?.impressions), num(r?.ctr)];
  if (!Array.isArray(r?.keys) || c === undefined || i === undefined
    || t === undefined) return null;
  const p = num(r.position);
  return { keys: r.keys.slice(0, 10).map((k: unknown) => clean(k, 500)),
    clicks: c, impressions: i, ctr: t, ...(p === undefined ? {}
      : { position: p }) };
}

function report(q: GscQuery, rows: GscRow[], last: any, more: boolean,
  readAt: string): GscReport {
  const notRead: NotRead[] = [];
  if (more) notRead.push({ what: "later rows", why: "the pages read "
    + "were full; more rows may exist, and the service gives top rows "
    + "only, not all" });
  if (!rows.length) notRead.push({ what: "rows", why: "the service "
    + "gave none for this property, range and filter" });
  const first = clean(last?.metadata?.first_incomplete_date, 10);
  const agg = clean(last?.responseAggregationType, 20);
  return { site: q.site, startDate: q.startDate, endDate: q.endDate,
    dimensions: dimsOf(q), rows, readAt, source: "search-console",
    ...(agg ? { aggregation: agg } : {}),
    ...(dayOk(first) ? { firstIncompleteDate: first } : {}), notRead };
}

export const gscReader = (o: OauthOptions) => createReader(o);
