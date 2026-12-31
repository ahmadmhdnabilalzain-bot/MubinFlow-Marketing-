// Google, read-only: Places as the field library's maps source,
// YouTube public figures, PageSpeed. Keys come only through the
// Secrets port and go out in the X-Goog-Api-Key header.
export { placesSource, toPlace, PLACES_MASK } from "./places";
export type { GooglePlace, PlacesOptions } from "./places";
export { PLACES_TERMS, keepable, TERMS_NOTE } from "./places-terms";
export { placeListing, LISTING_MASK, LISTING_MICROS,
  LISTING_REVIEW_MASK, LISTING_REVIEW_MICROS } from "./listing";
export { youtubeFigures } from "./youtube";
export { pageSpeed, LAB_AUDITS, FIELD_NAMES } from "./pagespeed";
export type { PageSpeedReport, View } from "./pagespeed";
export { createDoor, bound } from "./call";
export type { GoogleOptions } from "./call";
export { fetchHttp, makeFetchHttp } from "./http";
export { RELAY_ENV, relayBase, viaRelay } from "./relay";
export type { Http, HttpRequest, HttpResponse } from "./http";
export type { KeyConfig, KeySlot, Service } from "./keys";
export { HEADER_READ, PLACES_LIMITS, YOUTUBE_LIMITS, PAGESPEED_LIMITS,
  estimatePlaces, estimateYoutube, youtubeKeepUntil, youtubeKeepable }
  from "./limits";

// Read-only OAuth services: Search Console, GA4 Data API, Tag Manager.
export { createReader, notRead } from "./gsc-auth";
export type { OauthOptions, Reader } from "./gsc-auth";
export { searchConsole } from "./gsc-inspect";
export type { Inspection, SitemapRow } from "./gsc-inspect";
export { queryWhy } from "./gsc-query";
export type { GscQuery, GscReport, GscRow } from "./gsc-query";
export { GSC_LIMITS, GSC_FIELDS, GA4_LIMITS, READ_SCOPES }
  from "./gsc-limits";
export { ga4, reportWhy, propertyId } from "./ga4-report";
export type { Ga4Report, Ga4Request, Ga4Realtime } from "./ga4-report";
export { GA4_REPORTS, GA4_DIMENSIONS, GA4_METRICS }
  from "./ga4-standard";
export { gtmRead } from "./gtm-read";

// Google Ads, read only (API v26): see gads-limits.ts.
export { adsRead, rangeWhy } from "./gads-read";
export { googleReadSpend } from "./gads-spend";
export type { AdsRange, AdsTarget } from "./gads-read";
export { createAdsReader, adsNotRead } from "./gads-auth";
export type { AdsOptions, AdsOp } from "./gads-auth";
export { ADS_VERSION, ADS_SEARCH, ADS_SCOPE, ADS_MAX_DAYS, adsBase }
  from "./gads-limits";
export { GAQL } from "./gads-query";
export { figures, byDay } from "./gads-map";
export type { Figures } from "./gads-map";

// Google Ads build plan (a dry run, never sent) and waste report.
export { planWhy, AD_LIMITS } from "./gads-plan";
export type { Plan, PlanAd, PlanAdGroup, PlanKeyword, Match }
  from "./gads-plan";
export { buildPlan, keywordOp } from "./gads-build";
export type { Change, DryRun } from "./gads-build";
export { printDryRun } from "./gads-print";
export { wasteReport, UNWANTED_DEFAULT } from "./gads-waste";
export type { TermRow, WasteContext, WasteReport, Proposal }
  from "./gads-waste";

// The one approved Google Ads writer: create only, paused, capped.
export { findCampaign, type FoundCampaign } from "./gads-find";
export { createAdsWriter, adsNotWrite, mutateWhy, toOps }
  from "./gads-write";
export type { Op, WriteLimit, WriteOptions, Written } from "./gads-write";
// Enabling after an approval, and pausing: the status and no more.
export { createAdsStatus, statusOps } from "./gads-status";
export type { CampaignStatus, StatusAsk } from "./gads-status";
