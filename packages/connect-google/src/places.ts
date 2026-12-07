// The field library's maps source, from Google Places Text Search
// (New). Written from
// https://developers.google.com/maps/documentation/places/web-service/
// text-search, read on 2026-12-06: POST places:searchText, the key in
// X-Goog-Api-Key, the fields asked for in X-Goog-FieldMask, pages of
// at most 20 and at most 60 results. One call a page, never repeated.
import type { City, Leaf, Place, Source } from
  "@payroll/marketing-field-library";
import { createDoor, type GoogleOptions } from "./call";
import { clean, rating, texts, webAddress, whole } from "./clean";
import { PLACES_LIMITS as L } from "./limits";
import { TERMS_NOTE } from "./places-terms";

const PLACES_URL = "https://places.googleapis.com/v1/places:searchText";
/** Enterprise SKU fields: id, name, rating, count, price level,
 * status, website, types. No address, phone, hours or review. */
export const PLACES_MASK = ["places.id", "places.displayName",
  "places.rating", "places.userRatingCount", "places.priceLevel",
  "places.businessStatus", "places.websiteUri", "places.types",
  "nextPageToken"].join(",");

/** A place with what the library has no field for. */
export type GooglePlace = Place & { website: string | null;
  types: string[]; status: string | null };

type Raw = { id?: string; displayName?: { text?: string };
  rating?: number; userRatingCount?: number; priceLevel?: string;
  businessStatus?: string; websiteUri?: string; types?: string[] };

const LEVELS: Record<string, number> = { PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4 };

/** One Raw place as the library's Place, or null with the reason.
 * Every text is bounded; what fails its rule is left out and named in
 * `left` (a place with no usable id or rating is not returned). */
export function toPlace(r: Raw, query: string, today: string,
  left: string[] = []): GooglePlace | string {
  const id = clean(r.id, 200);
  if (!id) return "no id";
  const rate = rating(r.rating);
  if (rate === null) return r.rating === undefined ? "no rating"
    : "a rating out of range";
  const s = clean(r.businessStatus, 40) || null;
  const site = r.websiteUri === undefined ? null
    : webAddress(r.websiteUri);
  if (r.websiteUri !== undefined && site === null) left.push("website");
  const reviews = whole(r.userRatingCount);
  if (r.userRatingCount !== undefined && reviews === null) left.push(
    "review count");
  return { id, name: clean(r.displayName?.text, 200), chain: false,
    operating: s === null || s === "OPERATIONAL", rating: rate,
    reviews, seenIn: ["maps"], licenceChecked: false, followers: null,
    query, readOn: today, website: site,
    priceLevel: LEVELS[clean(r.priceLevel, 40)] ?? null,
    types: texts(r.types, 20, 60), status: s,
    keep: "id-only" };
}

export type PlacesOptions = GoogleOptions & {
  /** Pages of 20 to read, 1 to 3; 1 if unset. */
  pages?: number;
  /** The region code for the response; "AE" if unset. */
  regionCode?: string;
};

/** The maps source for the field library. Never throws: a refusal
 * comes back as a note and no places. */
export function placesSource(o: PlacesOptions): Source {
  const door = createDoor(o);
  const pages = Math.min(Math.max(o.pages ?? 1, 1), L.maxPages);
  return { kind: "maps", gather: async (leaf, city, today) => {
    const d = door.begin();
    const query = textQuery(leaf, city);
    const places: GooglePlace[] = [];
    const notes = [TERMS_NOTE];
    let token: string | undefined;
    for (let i = 0; i < pages; i += 1) {
      const r = await d.post("places", PLACES_URL, body(leaf, query, o,
        token), PLACES_MASK);
      if (!r.ok) { notes.push(`google maps: ${r.message}`); break; }
      const got = r.json.places ?? [];
      const gone: string[] = [];
      const cut: string[] = [];
      for (const raw of (Array.isArray(got) ? got : []) as Raw[]) {
        const p = toPlace(raw ?? {}, query, today, cut);
        if (typeof p === "string") gone.push(p); else places.push(p);
      }
      if (gone.length) notes.push(`google maps: ${gone.length} places `
        + `left out (${[...new Set(gone)].join(", ")})`);
      if (cut.length) notes.push("google maps: left out of some places: "
        + [...new Set(cut)].join(", "));
      token = clean(r.json.nextPageToken, 2000) || undefined;
      if (!token) break;
    }
    return { places, note: notes.join("; ") };
  } };
}

function textQuery(leaf: Leaf, city: City): string {
  return `${leaf.en} in ${city.en}, United Arab Emirates`;
}

function body(leaf: Leaf, query: string, o: PlacesOptions,
  token?: string): object {
  return { textQuery: query, includedType: leaf.mapCategory,
    regionCode: o.regionCode ?? "AE", pageSize: L.pageSize,
    ...(token ? { pageToken: token } : {}) };
}
