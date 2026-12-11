// Rivals' running ads through Meta's Ad Library API, read through the
// client's own grant. The API returns commercial ads only where they
// reached the EU or UK, so for the UAE it can return nothing for a
// rival that is running ads: that is said, never read as "no ads".
import { describe, expect, it } from "vitest";
import { CLIENT, healthy, json, link, on, rig } from "./kit";

const q = (u: URL, k: string) => u.searchParams.get(k) ?? "";
const ad = (id: string) => ({ id, page_id: "555", page_name: "Rival Bakery",
  ad_delivery_start_time: "2026-11-20", ad_snapshot_url:
  `https://www.facebook.com/ads/archive/render_ad/?id=${id}`,
  publisher_platforms: ["INSTAGRAM"], languages: ["ar"] });
const lib = (rows: object[]) => on("ads_archive", () =>
  json(200, { data: rows }));
const ask = (r: Awaited<ReturnType<typeof rig>>, params: object) =>
  r.connector.read(CLIENT, { client: CLIENT, platform: "instagram",
    question: "rival-ads", params } as never) as Promise<any>;

describe("rivals' ads through the Ad Library", () => {
  it("reads active ads of named pages for the UAE, one source", async () => {
    const r = rig([...healthy(), lib([ad("1"), ad("2")])]);
    await link(r);
    const a = await ask(r, { pageIds: "555", country: "AE" });
    expect(a.ok).toBe(true);
    const d = a.answer.data;
    expect(d.ads).toHaveLength(2);
    expect(d.source).toMatchObject({ kind: "meta-ad-library" });
    const c = r.seen.at(-1)!;
    const u = new URL(c.url);
    expect(u.pathname).toMatch(/\/ads_archive$/);
    expect(q(u, "search_page_ids")).toBe("555");
    expect(q(u, "ad_reached_countries")).toBe("['AE']");
    expect(q(u, "ad_active_status")).toBe("ACTIVE");
    expect(c.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(c.url).not.toContain(r.token);
  });
  it("says an empty UAE answer is not 'no ads'", async () => {
    const r = rig([...healthy(), lib([])]);
    await link(r);
    const a = await ask(r, { pageIds: "555", country: "AE" });
    expect(a.ok).toBe(true);
    expect(a.answer.data.ads).toEqual([]);
    const why = JSON.stringify(a.answer.data.notRead);
    expect(why).toMatch(/commercial ads/);
    expect(why).toMatch(/EU/);
    expect(a.answer.data.byHand).toMatch(/facebook\.com\/ads\/library/);
  });
  it("refuses more than ten pages and a bad id", async () => {
    const r = rig([...healthy(), lib([])]);
    await link(r);
    const many = Array.from({ length: 11 }, (_, i) => `${100 + i}`);
    expect((await ask(r, { pageIds: many.join(",") })).ok).toBe(false);
    expect((await ask(r, { pageIds: "abc" })).ok).toBe(false);
    expect((await ask(r, {})).ok).toBe(false);
  });
  it("passes Meta's own refusal on, in its words", async () => {
    const r = rig([...healthy(), on("ads_archive", () => json(400,
      { error: { code: 10, message: "Application does not have "
        + "permission" } }))]);
    await link(r);
    const a = await ask(r, { pageIds: "555" });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/Meta said/);
  });
});
