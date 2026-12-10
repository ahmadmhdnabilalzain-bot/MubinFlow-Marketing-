// What the Search Console, GA4 and Tag Manager pages said, as data.
// Each figure carries the address it was read at and the day (read
// 2026-12-10). Only these read-only scopes are ever asked for.
import type { Cited } from "./limits";

export type ReadService = "gsc" | "ga4" | "gtm";

export const READ_SCOPES: Record<ReadService, string> = {
  gsc: "https://www.googleapis.com/auth/webmasters.readonly",
  ga4: "https://www.googleapis.com/auth/analytics.readonly",
  gtm: "https://www.googleapis.com/auth/tagmanager.readonly",
};

export const TOKEN_ADDRESS = "https://oauth2.googleapis.com/token";

/** Search Console API usage limits (calls a minute / a day). */
export const GSC_LIMITS: Cited & { analyticsPerSiteMinute: number;
  inspectPerSiteMinute: number; inspectPerSiteDay: number;
  otherPerUserMinute: number; waitAfterLoadSeconds: number;
  rowLimitMax: number; rowLimitDefault: number } = {
  address: "https://developers.google.com/webmaster-tools/limits",
  readOn: "2026-12-10",
  analyticsPerSiteMinute: 1200,
  inspectPerSiteMinute: 600,
  inspectPerSiteDay: 2000,
  otherPerUserMinute: 200,
  /** The page says: exceeded, wait 15 minutes and try again. */
  waitAfterLoadSeconds: 900,
  /** Valid range 1 to 25,000; the default is 1,000. */
  rowLimitMax: 25000,
  rowLimitDefault: 1000,
};

/** The values searchAnalytics.query accepts, from its page. */
export const GSC_FIELDS = {
  address: "https://developers.google.com/webmaster-tools/v1/"
    + "searchanalytics/query",
  readOn: "2026-12-10",
  dimensions: ["country", "device", "page", "query", "searchAppearance",
    "date", "hour"],
  types: ["discover", "googleNews", "news", "image", "video", "web",
    "webMultimodal"],
  operators: ["contains", "equals", "notContains", "notEquals",
    "includingRegex", "excludingRegex"],
  devices: ["DESKTOP", "MOBILE", "TABLET"],
  dataStates: ["final", "all", "hourly_all"],
} as const;

/** GA4 Data API quotas for a standard property. */
export const GA4_LIMITS: Cited & { tokensDay: number;
  tokensHour: number; concurrent: number; rowsMax: number;
  rowsDefault: number; realtimeMinutes: number;
  realtimeRanges: number; batchReports: number } = {
  address: "https://developers.google.com/analytics/devguides/"
    + "reporting/data/v1/quotas",
  readOn: "2026-12-10",
  tokensDay: 200000,
  tokensHour: 40000,
  concurrent: 10,
  /** runRealtimeReport page: 250,000 rows a request; 10,000 default. */
  rowsMax: 250000,
  rowsDefault: 10000,
  /** Realtime reaches back 30 minutes (60 for a 360 property). */
  realtimeMinutes: 30,
  realtimeRanges: 2,
  batchReports: 5,
};

export const GA4_REALTIME_ADDRESS = "https://developers.google.com/"
  + "analytics/devguides/reporting/data/v1/rest/v1beta/properties/"
  + "runRealtimeReport";

export const GTM_ADDRESS = "https://developers.google.com/tag-platform/"
  + "tag-manager/api/reference/rest/v2/"
  + "accounts.containers.workspaces.tags/list";

export const URL_INSPECTION_ADDRESS = "https://developers.google.com/"
  + "webmaster-tools/v1/urlInspection.index/inspect";

/** Where each read goes. Nothing else is ever called. */
export const HOSTS = {
  gsc: "https://www.googleapis.com/webmasters/v3",
  inspect: "https://searchconsole.googleapis.com/v1",
  ga4: "https://analyticsdata.googleapis.com/v1beta",
  gtm: "https://tagmanager.googleapis.com/tagmanager/v2",
} as const;
