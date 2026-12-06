// What the Google Maps Platform terms let be kept of a place, as data.
// Read on 2026-12-06 from
// https://developers.google.com/maps/documentation/places/web-service/policies
// (which cites the Service Specific Terms) and from
// https://cloud.google.com/maps-platform/terms/maps-service-terms
// section 15. No claim is made here that a use is within the terms.
import type { Place } from "@payroll/marketing-field-library";

export const PLACES_TERMS = {
  readOn: "2026-12-06",
  policyAddress: "https://developers.google.com/maps/documentation/"
    + "places/web-service/policies",
  termsAddress: "https://cloud.google.com/maps-platform/terms/"
    + "maps-service-terms",
  /** What the pages say, in their words, shortened. */
  said: [
    "Do not pre-fetch, cache or store Places API content beyond the "
    + "allowed exceptions; do not copy and save business names, "
    + "addresses or user reviews (policy page, data storage).",
    "The place ID is exempt from the caching restrictions and may be "
    + "stored indefinitely (policy page, exceptions).",
    "Latitude and longitude may be cached up to 30 consecutive "
    + "calendar days (terms, 15.3); this adapter reads neither.",
    "Content may be used without a Google Map but not with a "
    + "non-Google map (terms, 15.1 and 15.2).",
    "Shown without a Google Map, the content carries the Google "
    + "logo and its attributions (policy page, attribution).",
  ],
  /** What a record may keep: the place id and the day it was read. */
  mayKeep: ["id", "readOn"] as const,
} as const;

/** What a place read by this source may be stored as. Everything
 * else (name, rating, count, price level, status, website, types) is
 * for this run and for showing with Google's attribution. */
export function keepable(p: Place): { id: string; readOn: string } {
  return { id: p.id, readOn: p.readOn };
}

/** The sentence every gathering carries for the host. */
export const TERMS_NOTE = "Google Maps content is for this run only: "
  + "only place ids may be stored (terms read "
  + `${PLACES_TERMS.readOn}); show it with Google's attribution`;
