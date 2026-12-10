// Google Ads API facts, as data, each read on 2026-12-10 (the day the
// pages were read; the API is versioned and a version is sunset about
// a year after release, so the number is one place and is checked).
//  - Versions: https://developers.google.com/google-ads/api/docs/
//    sunset-dates : v26 is "Latest" (released 2026-10-14), sunset
//    November 2027; "If you are new to the Google Ads API, start with
//    v26"; v23 sunsets February 2027.
//  - Search: https://developers.google.com/google-ads/api/rest/common/
//    search : POST /v26/customers/{id}/googleAds:search with a
//    "query" body, fixed pages of 10,000 rows, "nextPageToken" back,
//    the same query plus "pageToken" fetches the next page.
//  - Headers: https://developers.google.com/google-ads/api/rest/auth :
//    Authorization: Bearer, developer-token on every call,
//    login-customer-id (digits, no hyphens) when a manager signs in to
//    a client; scope https://www.googleapis.com/auth/adwords;
//    GET /v26/customers:listAccessibleCustomers.
// The scope adwords can also change an account. Nothing here sends
// anything but the two read calls below (see gads-auth.ts).
import type { Cited } from "./limits";

export const ADS_SCOPE = "https://www.googleapis.com/auth/adwords";
export const ADS_HOST = "https://googleads.googleapis.com";

export const ADS_VERSION: Cited & { version: string; released: string;
  sunset: string } = {
  address: "https://developers.google.com/google-ads/api/docs/"
    + "sunset-dates",
  readOn: "2026-12-10",
  version: "v26",
  released: "2026-10-14",
  /** The page says "November 2027"; a tentative month. */
  sunset: "2027-11",
};

export const ADS_SEARCH: Cited & { pageRows: number } = {
  address: "https://developers.google.com/google-ads/api/rest/common/"
    + "search",
  readOn: "2026-12-10",
  pageRows: 10000,
};

export const ADS_HEADERS_ADDRESS = "https://developers.google.com/"
  + "google-ads/api/rest/auth";

/** The base of every call. */
export const adsBase = (version = ADS_VERSION.version) =>
  `${ADS_HOST}/${version}`;

/** The oldest version allowed to be asked for, and the newest. */
export const ADS_VERSIONS_OK = /^v(2[3-9]|[3-9]\d)$/;

/** The longest span of days one report may ask for. */
export const ADS_MAX_DAYS = 400;
