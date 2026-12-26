// A company's own Google listing for the intake chat (LEDGER 5dq): Text Search
// (New) with address, phone and hours, at the Enterprise SKU (Google's pricing
// page, read 2026-12-25: USD 35 for 1,000 searches). Review words raise it to
// Enterprise + Atmosphere, USD 40, so they are asked for only when wanted.
// Google's terms let only the place id be kept: what comes back is for this
// turn, shown as Google's, and reviewers' names are dropped here.
import type { MarketingListedPlace, MarketingListingFinder }
  from "@payroll/marketing/marketing";
import { createDoor, type GoogleOptions } from "./call";
import { clean, rating, texts, webAddress, whole } from "./clean";

const URL_ = "https://places.googleapis.com/v1/places:searchText";
/** Micro-dollars one search could cost, without and with reviews. */
export const LISTING_MICROS = 35_000;
export const LISTING_REVIEW_MICROS = 40_000;
const FIELDS = ["id", "displayName", "formattedAddress",
  "nationalPhoneNumber", "regularOpeningHours", "rating",
  "userRatingCount", "websiteUri", "businessStatus", "googleMapsUri"];
const mask = (fields: string[]) => fields.map((f) => `places.${f}`)
  .join(",");
export const LISTING_MASK = mask(FIELDS);
export const LISTING_REVIEW_MASK = mask([...FIELDS, "reviews"]);

type Raw = Record<string, any>;

function listed(r: Raw): MarketingListedPlace | null {
  const id = clean(r.id, 200);
  if (!id) return null;
  const rows = Array.isArray(r.reviews) ? r.reviews as Raw[] : [];
  const out = { id, name: clean(r.displayName?.text, 200),
    address: clean(r.formattedAddress, 300),
    phone: clean(r.nationalPhoneNumber, 40),
    hours: texts(r.regularOpeningHours?.weekdayDescriptions, 7, 100),
    rating: rating(r.rating), ratings: whole(r.userRatingCount),
    website: r.websiteUri ? webAddress(r.websiteUri) : null,
    status: clean(r.businessStatus, 40),
    mapsAddress: r.googleMapsUri ? webAddress(r.googleMapsUri) : null,
    reviews: rows.slice(0, 5).map((x) => ({ stars: rating(x.rating),
      words: clean(x.text?.text, 1000),
      day: clean(x.publishTime, 10) })) };
  return out;
}

/** The finder; never throws. */
export function placeListing(o: GoogleOptions): MarketingListingFinder {
  const door = createDoor(o);
  return async (query, reviews) => {
    const micros = reviews ? LISTING_REVIEW_MICROS : LISTING_MICROS;
    const q = clean(query, 200);
    if (!q) return { ok: false, message: "no name to search for" };
    const r = await door.begin().post("places", URL_, {
      textQuery: `${q}, United Arab Emirates`, regionCode: "AE",
      pageSize: 3 }, reviews ? LISTING_REVIEW_MASK : LISTING_MASK);
    if (!r.ok) {
      return { ok: false, message: `google maps: ${r.message}`,
        micros };
    }
    const got = Array.isArray(r.json.places) ? r.json.places as Raw[] : [];
    return { ok: true, micros,
      places: got.map(listed).filter((p) => p !== null) };
  };
}
