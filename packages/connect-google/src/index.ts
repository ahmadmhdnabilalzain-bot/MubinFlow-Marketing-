// Google, read-only: Places as the field library's maps source,
// YouTube public figures, PageSpeed. Keys come only through the
// Secrets port and go out in the X-Goog-Api-Key header.
export { placesSource, toPlace, PLACES_MASK } from "./places";
export type { GooglePlace, PlacesOptions } from "./places";
export { PLACES_TERMS, keepable, TERMS_NOTE } from "./places-terms";
export { youtubeFigures } from "./youtube";
export { pageSpeed, LAB_AUDITS, FIELD_NAMES } from "./pagespeed";
export type { PageSpeedReport, View } from "./pagespeed";
export { createDoor, bound } from "./call";
export type { GoogleOptions } from "./call";
export { fetchHttp, makeFetchHttp } from "./http";
export type { Http, HttpRequest, HttpResponse } from "./http";
export type { KeyConfig, KeySlot, Service } from "./keys";
export { HEADER_READ, PLACES_LIMITS, YOUTUBE_LIMITS, PAGESPEED_LIMITS,
  estimatePlaces } from "./limits";
export type {
  MarketingPublicAccount, MarketingPublicFigures, MarketingPublicPost,
  NotRead, PublicCode,
} from "./shape";
