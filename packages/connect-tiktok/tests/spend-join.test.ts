// `readSpend` of the connector reads ad spend through the ad reader:
// entries in the port's shape, and a plain refusal for a link without
// ad reporting. The stand-in answers; nothing here calls TikTok.
import { describe, expect, it } from "vitest";
import { at, CLIENT, json, rig, adsSignedIn, signedIn, tokens, user }
  from "./kit";

const PATH = "/open_api/v2.0/report/integrated/get/";
const item = (day: string, spend = "12.50") => ({ dimensions: {
  campaign_id: "7001", stat_time_day: `${day} 00:00:00` }, metrics: {
  campaign_name: "Eid Sale", spend, impressions: "1000", clicks: "40",
  conversion: "3", currency: "AED" } });
const report = (...l: object[]) => at("GET", PATH, () => json(200, {
  code: 0, message: "OK", data: { list: l, page_info: { page: 1,
    total_page: 1 } } }));
const ask = { platform: "tiktok", advertiserId: "123456",
  from: "2026-12-01", to: "2026-12-02" };

async function ready(scope: string[], ...l: object[]) {
  const r = await rig([tokens().h, user(), report(...l)]);
  await signedIn(r);
  await adsSignedIn(r, "123456", scope);
  return r;
}

describe("tiktok readSpend", () => {
  it("gives the port's entries for a link with ad reporting",
    async () => {
      const r = await ready(["4"], item("2026-12-01"),
        item("2026-12-02", "0.5"));
      const a: any = await r.connector.readSpend(CLIENT, ask as never);
      expect(a.ok).toBe(true);
      expect(a.spend).toEqual([{ platform: "tiktok-ads",
        campaign: "7001", day: "2026-12-01",
        reported: { value: "12.5", currency: "AED" } },
      { platform: "tiktok-ads", campaign: "7001", day: "2026-12-02",
        reported: { value: "0.5", currency: "AED" } }]);
    });
  it("accepts the consolidated-report scope on its own", async () => {
    const r = await ready(["44"], item("2026-12-01"));
    const a: any = await r.connector.readSpend(CLIENT, ask as never);
    expect(a.ok).toBe(true);
  });
  it("refuses the old guessed name and other report levels",
    async () => {
      for (const s of ["ad.report", "41", "2"]) {
        const r = await ready([s], item("2026-12-01"));
        const a: any = await r.connector.readSpend(CLIENT,
          ask as never);
        expect(a).toMatchObject({ ok: false, code: "not-permitted" });
      }
    });
  it("refuses in words when the link lacks ad access", async () => {
    const r = await ready(["2"], item("2026-12-01"));
    const a: any = await r.connector.readSpend(CLIENT, ask as never);
    expect(a).toMatchObject({ ok: false, code: "not-permitted" });
    expect(a.message).toBe("this link does not include ad reporting; "
      + "reconnect with ad access");
  });
  it("refuses another platform and an unknown advertiser", async () => {
    const r = await ready(["4"]);
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      platform: "x" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      advertiserId: "abc" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});
