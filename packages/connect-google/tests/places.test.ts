import { describe, expect, it } from "vitest";
import { LEAVES, cityById } from "@payroll/marketing-field-library";
import { PLACES_MASK, estimatePlaces, keepable, placesSource,
  PLACES_TERMS } from "../src";
import { json, rig, scripted } from "./kit";

const city = cityById("dubai")!;
const leaf = LEAVES[0]!;
const TODAY = "2026-12-06";

const page = (n: number, token?: string) => json(200, { places:
  Array.from({ length: n }, (_, i) => ({ id: `ChIJ${token ?? "a"}${i}`,
    displayName: { text: `Shop ${i}` }, rating: 4.5, userRatingCount: 10,
    priceLevel: "PRICE_LEVEL_MODERATE", businessStatus: "OPERATIONAL",
    websiteUri: "https://example.test/", types: ["restaurant"] })),
  ...(token ? {} : { nextPageToken: "T2" }) });

describe("places source", () => {
  it("asks once with the key in the header only", async () => {
    const { options, key } = await rig();
    const s = scripted((r) => r.url.includes("searchText")
      ? page(3, "x") : undefined);
    const src = placesSource({ ...options, http: s.http });
    const c = await src.gather(leaf, city, TODAY);
    expect(c.places).toHaveLength(3);
    const r = s.seen[0]!;
    expect(r.method).toBe("POST");
    expect(r.headers["x-goog-api-key"]).toBe(key);
    expect(r.headers["x-goog-fieldmask"]).toBe(PLACES_MASK);
    expect(r.url).not.toContain(key);
    expect(r.url).toBe("https://places.googleapis.com/v1/places:searchText");
    expect(JSON.stringify(c)).not.toContain(key);
    expect(JSON.parse(r.body!)).toMatchObject({ includedType:
      leaf.mapCategory, regionCode: "AE", pageSize: 20 });
  });
  it("maps price, status, count and website; drops no-rating", async () => {
    const { options } = await rig();
    const s = scripted(() => json(200, { places: [
      { id: "A", displayName: { text: "A" }, rating: 4.1,
        priceLevel: "PRICE_LEVEL_VERY_EXPENSIVE", types: ["cafe"],
        businessStatus: "CLOSED_PERMANENTLY", websiteUri: "https://a.test" },
      { id: "B", displayName: { text: "B" }, rating: 3.9 },
      { id: "C", displayName: { text: "C" } }] }));
    const c: any = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(c.places.map((p: any) => p.id)).toEqual(["A", "B"]);
    expect(c.places[0]).toMatchObject({ operating: false, priceLevel: 4,
      reviews: null, website: "https://a.test/", types: ["cafe"],
      status: "CLOSED_PERMANENTLY", seenIn: ["maps"], readOn: TODAY });
    expect(c.places[1]).toMatchObject({ operating: true,
      priceLevel: null, website: null });
    expect(c.note).toContain("1 places left out (no rating)");
  });
  it("reads up to the pages asked, 3 at most", async () => {
    const { options } = await rig();
    const s = scripted((r) => r.body?.includes("pageToken")
      ? page(2, "p2") : page(2));
    const c = await placesSource({ ...options, http: s.http, pages: 9 })
      .gather(leaf, city, TODAY);
    expect(s.seen.length).toBeLessThanOrEqual(3);
    expect(s.seen[1]!.body).toContain('"pageToken":"T2"');
    expect(c.places.length).toBe(4);
  });
  it("refuses with no key, naming only the secret", async () => {
    const { options } = await rig([]);
    const s = scripted();
    const c = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(c.places).toEqual([]);
    expect(c.note).toContain('the secret "google-places-key" is missing');
    expect(s.seen).toHaveLength(0);
  });
  it("keeps the provider's words for a refusal, scrubbed", async () => {
    const { options, key } = await rig();
    const s = scripted(() => json(400, { error: { code: 400,
      status: "INVALID_ARGUMENT", message: `bad type ${key}` } }));
    const c = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(c.note).toContain("INVALID_ARGUMENT: bad type [key]");
    expect(c.note).not.toContain(key);
  });
  it("says when to come back on a rate limit", async () => {
    const { options } = await rig();
    const s = scripted(() => json(429, { error: { status:
      "RESOURCE_EXHAUSTED", message: "slow" } }, { "retry-after": "30" }));
    const c = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(c.note).toContain("come back after 30");
  });
  it("a refused key says which secret", async () => {
    const { options } = await rig();
    const s = scripted(() => json(403, { error: { status:
      "PERMISSION_DENIED", message: "no" } }));
    const c = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(c.note).toContain('did not accept the key in the secret '
      + '"google-places-key"');
  });
  it("keeps only the place id and the day", async () => {
    const { options } = await rig();
    const s = scripted(() => page(1, "k"));
    const c: any = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(keepable(c.places[0])).toEqual({ id: c.places[0].id,
      readOn: TODAY });
    expect(c.note).toContain("only place ids may be stored");
    expect(PLACES_TERMS.mayKeep).toEqual(["id", "readOn"]);
  });
  it("an estimate refuses on an old table", () => {
    expect(estimatePlaces(2, TODAY)).toMatchObject({ ok: true,
      usd: 0.07 });
    expect(estimatePlaces(2, "2027-03-01")).toMatchObject({ ok: false });
  });
});

describe("the key never goes in an address", () => {
  it("refuses an address that holds it", async () => {
    const { createDoor } = await import("../src");
    const { options, key } = await rig();
    const s = scripted();
    const door = createDoor({ ...options, http: s.http });
    const r: any = await door.begin().get("places",
      `https://places.googleapis.com/v1/x?key=${key}`);
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.message).not.toContain(key);
    expect(s.seen).toHaveLength(0);
  });
});
