// The relay path against the scripted stand-in: a Google address goes
// to the relay address, no key is read or sent by us, and without a
// relay every adapter behaves as before. No call is made to Google.
import { describe, expect, it } from "vitest";
import { LEAVES, cityById } from "@payroll/marketing-field-library";
import { pageSpeed, placesSource, relayBase, viaRelay, youtubeFigures }
  from "../src";
import { json, rig, scripted } from "./kit";

const RELAY = "https://relay.example.test";
const city = cityById("dubai")!;
const leaf = LEAVES[0]!;
const TODAY = "2026-12-06";
const places = json(200, { places: [{ id: "ChIJ1", displayName:
  { text: "Shop" }, rating: 4.5, userRatingCount: 10,
  businessStatus: "OPERATIONAL", types: ["restaurant"] }] });
const channel = json(200, { items: [{ id: "UC1", snippet: { title: "A" },
  statistics: { subscriberCount: "1200", videoCount: "3" },
  contentDetails: { relatedPlaylists: { uploads: "UU1" } } }] });

describe("the relay address", () => {
  it("keeps the Google host, the path and the query", () => {
    expect(viaRelay(RELAY, "https://youtube.googleapis.com/youtube/v3"
      + "/channels?part=snippet&forHandle=%40a")).toBe(
      `${RELAY}/youtube.googleapis.com/youtube/v3/channels`
      + "?part=snippet&forHandle=%40a");
  });
  it("is unset when the variable is unset, and trims a slash", () => {
    expect(relayBase({})).toBeUndefined();
    expect(relayBase({ MARKETING_GOOGLE_RELAY: "  " })).toBeUndefined();
    expect(relayBase({ MARKETING_GOOGLE_RELAY: `${RELAY}/` }))
      .toBe(RELAY);
  });
  it("refuses a value that is not an https address with no query", () => {
    for (const v of ["relay.example.test", "http://relay.example.test",
      `${RELAY}?x=1`]) {
      expect(() => relayBase({ MARKETING_GOOGLE_RELAY: v })).toThrow(
        "MARKETING_GOOGLE_RELAY");
    }
  });
});

describe("with a relay, Places", () => {
  it("calls the relay with no key of ours and no stored key", async () => {
    const { options } = await rig([]);
    const s = scripted(() => places);
    const src = placesSource({ ...options, relay: RELAY, http: s.http });
    const c = await src.gather(leaf, city, TODAY);
    expect(c.places).toHaveLength(1);
    const r = s.seen[0]!;
    expect(r.url).toBe(`${RELAY}/places.googleapis.com/v1/places:`
      + "searchText");
    expect(Object.keys(r.headers)).not.toContain("x-goog-api-key");
  });
});

describe("with a relay, YouTube", () => {
  it("is offered with no header proof and no stored key", async () => {
    const { options } = await rig([]);
    const s = scripted(() => channel);
    const f = youtubeFigures({ ...options, relay: RELAY, http: s.http,
      now: () => "2026-12-06T09:00:00.000Z" });
    expect(await f.can("proof", "youtube")).toBe(true);
    const a: any = await f.account("proof", { platform: "youtube",
      handle: "acme" });
    expect(a.ok).toBe(true);
    const r = s.seen[0]!;
    expect(r.url.startsWith(`${RELAY}/youtube.googleapis.com/youtube/v3`
      + "/channels?")).toBe(true);
    expect(r.url).toContain("forHandle=%40acme");
    expect(Object.keys(r.headers)).not.toContain("x-goog-api-key");
  });
});

describe("with a relay, PageSpeed", () => {
  it("sends the address through the relay with no key of ours",
    async () => {
      const { options } = await rig([]);
      const s = scripted(() => json(500, { error: { message: "x" } }));
      const p = pageSpeed({ ...options, relay: RELAY, http: s.http,
        now: () => "2026-12-06T09:00:00.000Z" });
      await p.run("proof", { view: "mobile", address: "https://a.test/" });
      const r = s.seen[0]!;
      expect(r.url.startsWith(`${RELAY}/pagespeedonline.googleapis.com/`
        + "pagespeedonline/v5/runPagespeed?")).toBe(true);
      expect(Object.keys(r.headers)).not.toContain("x-goog-api-key");
    });
});

describe("without a relay, as before", () => {
  it("YouTube is not offered without the header proof", async () => {
    const { options } = await rig();
    const f = youtubeFigures({ ...options, now: () => "x" });
    expect(await f.can("proof", "youtube")).toBe(false);
  });
  it("Places sends the key in the header to Google itself", async () => {
    const { options, key } = await rig();
    const s = scripted(() => places);
    await placesSource({ ...options, http: s.http })
      .gather(leaf, city, TODAY);
    expect(s.seen[0]!.url).toBe(
      "https://places.googleapis.com/v1/places:searchText");
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe(key);
  });
  it("Places with no stored key is refused, naming the secret",
    async () => {
      const { options } = await rig([]);
      const s = scripted(() => places);
      const c = await placesSource({ ...options, http: s.http })
        .gather(leaf, city, TODAY);
      expect(c.places).toHaveLength(0);
      expect(s.seen).toHaveLength(0);
    });
});

describe("a refusal from the relay", () => {
  it("says the relay or the proxy refused, not the key", async () => {
    const { options } = await rig([]);
    const s = scripted(() => json(403, { error: { code: 403,
      message: "denied" } }));
    const f = youtubeFigures({ ...options, relay: RELAY, http: s.http,
      now: () => "x" });
    const a: any = await f.account("proof", { platform: "youtube",
      handle: "acme" });
    expect(a.ok).toBe(false);
    expect(a.code).toBe("not-connected");
    expect(a.message).toContain("the relay or the network proxy refused");
    expect(a.message).not.toContain("did not accept the key");
  });
  it("without a relay, the message is unchanged", async () => {
    const { options } = await rig();
    const s = scripted(() => json(403, { error: { code: 403,
      message: "denied" } }));
    const f = youtubeFigures({ ...options, headerRead: { youtube: true },
      http: s.http, now: () => "x" });
    const a: any = await f.account("proof", { platform: "youtube",
      handle: "acme" });
    expect(a.message).toContain("did not accept the key in the secret");
    expect(a.message).not.toContain("relay");
  });
});
