// A company's own Google listing, for the intake chat (LEDGER 5dq):
// address, phone, hours, rating and review words. Reviewers are not
// named. A scripted stand-in; nothing is called.
import { describe, expect, it } from "vitest";
import { LISTING_MASK, LISTING_REVIEW_MASK, placeListing } from "../src";
import { json, rig, scripted } from "./kit";

const shop = { id: "ChIJx", displayName: { text: "Dune Bakery" },
  formattedAddress: "1 Demo St, Dubai", nationalPhoneNumber: "04 000 0000",
  regularOpeningHours: { weekdayDescriptions: ["Monday: 9 AM - 5 PM"] },
  rating: 4.6, userRatingCount: 80, websiteUri: "https://dune.example/",
  businessStatus: "OPERATIONAL",
  googleMapsUri: "https://maps.google.com/?cid=1",
  reviews: [{ rating: 5, text: { text: "Great bread" },
    publishTime: "2026-11-02T10:00:00Z",
    authorAttribution: { displayName: "A Person" } }] };

describe("the Google listing", () => {
  it("finds a company with its hours, phone and reviews, priced",
    async () => {
      const { options, key } = await rig(["places"]);
      const s = scripted(() => json(200, { places: [shop] }));
      const r: any = await placeListing({ ...options, http: s.http })(
        "Dune Bakery Jumeirah", true);
      expect(r.ok, r.message).toBe(true);
      expect(r.micros).toBe(40_000);
      expect(r.places[0]).toEqual({ id: "ChIJx", name: "Dune Bakery",
        address: "1 Demo St, Dubai", phone: "04 000 0000",
        hours: ["Monday: 9 AM - 5 PM"], rating: 4.6, ratings: 80,
        website: "https://dune.example/", status: "OPERATIONAL",
        mapsAddress: "https://maps.google.com/?cid=1",
        reviews: [{ stars: 5, words: "Great bread", day: "2026-11-02" }] });
      expect(JSON.stringify(r)).not.toContain("A Person");
      const q = s.seen[0]!;
      expect(q.headers["x-goog-fieldmask"]).toBe(LISTING_REVIEW_MASK);
      expect(JSON.parse(q.body!)).toMatchObject({ regionCode: "AE",
        textQuery: "Dune Bakery Jumeirah, United Arab Emirates" });
      expect(q.url).not.toContain(key);
    });

  it("says why it read nothing, and asks nothing for no words",
    async () => {
      const { options } = await rig(["places"]);
      const s = scripted();
      const find = placeListing({ ...options, http: s.http });
      expect(await find("   ")).toMatchObject({ ok: false });
      expect(s.seen).toHaveLength(0);
      expect(await find("Nobody")).toMatchObject({ ok: false,
        micros: 35_000 });
      expect(s.seen[0]!.headers["x-goog-fieldmask"]).toBe(LISTING_MASK);
      expect(LISTING_MASK).not.toContain("reviews");
    });
});
