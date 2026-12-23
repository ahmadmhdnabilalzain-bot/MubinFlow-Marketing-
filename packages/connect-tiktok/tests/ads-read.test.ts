// Ad spend by day and campaign: rows in the shared shape, a figure not
// given as null, paging and 30-day pieces, refusals in words. The
// stand-in answers; nothing here calls TikTok.
import { describe, expect, it } from "vitest";
import { AdSpendRow } from "@payroll/contract";
import { capabilityRecords, createTikTokAdSpend } from "../src";
import { at, CLIENT, json, rig, scripted, adsSignedIn, signedIn, tokens, user }
  from "./kit";

const PATH = "/open_api/v2.0/report/integrated/get/";
const item = (day: string, over: object = {}, id = "7001") => ({
  dimensions: { campaign_id: id, stat_time_day: `${day} 00:00:00` },
  metrics: { campaign_name: "Eid Sale", spend: "12.50",
    impressions: "1000", clicks: "40", conversion: "3",
    currency: "AED", ...over } });
const ok = (list: object[], total = 1) => json(200, { code: 0,
  message: "OK", data: { list, page_info: { page: 1, page_size: 1000,
    total_number: list.length, total_page: total } } });

async function build(answer: (u: URL) => any) {
  const r = await rig([tokens().h, user()]);
  await signedIn(r);
  await adsSignedIn(r, "123456");
  const s = scripted(at("GET", PATH, (_r, u) => answer(u)));
  const reader = createTikTokAdSpend({ store: r.host.ports.store,
    secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
    clock: r.host.ports.clock, http: s.http, maxPages: 3 });
  return { reader, seen: s.seen };
}
const ask = { advertiserId: "123456", from: "2026-12-01", to: "2026-12-03" };

describe("tiktok ad spend", () => {
  it("gives rows in the shared shape", async () => {
    const { reader, seen } = await build(() => ok([item("2026-12-01"),
      item("2026-12-02")]));
    const a: any = await reader.readAdSpend(CLIENT, ask);
    expect(a.ok).toBe(true);
    expect(a.read.rows).toHaveLength(2);
    a.read.rows.forEach((x: unknown) => AdSpendRow.parse(x));
    expect(a.read.rows[0]).toEqual({ date: "2026-12-01",
      platform: "tiktok", campaignId: "7001", campaignName: "Eid Sale",
      spend: 12.5, currency: "AED", impressions: 1000, clicks: 40,
      conversions: 3 });
    const q = new URL(seen[0]!.url).searchParams;
    expect(JSON.parse(q.get("dimensions")!)).toEqual(["campaign_id",
      "stat_time_day"]);
    expect(seen[0]!.headers["access-token"]).toMatch(/^ads-/);
    expect(seen[0]!.url).not.toContain("act-");
  });
  it("keeps a 19-digit campaign id exact", async () => {
    const raw = '{"code":0,"message":"OK","data":{"list":[{"dimensions":'
      + '{"campaign_id":7043626160646946818,"stat_time_day":'
      + '"2026-12-01 00:00:00"},"metrics":{"campaign_name":"Eid",'
      + '"spend":"1.50","impressions":"10","clicks":"1",'
      + '"conversion":"0","currency":"AED"}}],"page_info":'
      + '{"total_page":1}}}';
    const { reader } = await build(() => json(200, raw));
    const a: any = await reader.readAdSpend(CLIENT, ask);
    expect(a.read.rows[0].campaignId).toBe("7043626160646946818");
  });
  it("a figure TikTok did not give is null, never 0", async () => {
    const { reader } = await build(() => ok([item("2026-12-01",
      { conversion: "-", clicks: undefined })]));
    const a: any = await reader.readAdSpend(CLIENT, ask);
    expect(a.read.rows[0].conversions).toBeNull();
    expect(a.read.rows[0].clicks).toBeNull();
    expect(a.read.rows[0].impressions).toBe(1000);
  });
  it("drops a row with no spend or currency and names it", async () => {
    const { reader } = await build(() => ok([item("2026-12-01",
      { spend: "-" }), item("2026-12-02", { currency: undefined }),
    item("2026-12-03")]));
    const a: any = await reader.readAdSpend(CLIENT, ask);
    expect(a.read.rows.map((x: any) => x.date)).toEqual(["2026-12-03"]);
    expect(a.read.notRead).toHaveLength(2);
  });
  it("walks pages and cuts a long span into 30 days", async () => {
    const { reader, seen } = await build((u) => ok([item("2026-12-01",
      {}, "p" + u.searchParams.get("page"))], 2));
    const a: any = await reader.readAdSpend(CLIENT, { ...ask,
      from: "2026-10-01", to: "2026-12-01" });
    expect(seen.length).toBe(6);
    const spans = seen.map((s) => new URL(s.url).searchParams)
      .map((q) => `${q.get("start_date")}..${q.get("end_date")}`);
    expect(new Set(spans).size).toBe(3);
    expect(a.read.rows).toHaveLength(6);
  });
  it("says so when the token is refused, and waits when throttled",
    async () => {
      let code = 40105;
      const { reader, seen } = await build(() => json(200, { code,
        message: "bad token" }));
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
      code = 40100;
      const b: any = await reader.readAdSpend(CLIENT, ask);
      expect(b.code).toBe("rate-limited");
      const n = seen.length;
      const c: any = await reader.readAdSpend(CLIENT, ask);
      expect(c.code).toBe("rate-limited");
      expect(seen.length).toBe(n);
    });
  it("refuses a bad advertiser or span, and an unlinked client",
    async () => {
      const { reader } = await build(() => ok([]));
      for (const bad of [{ ...ask, advertiserId: "1;drop" },
        { ...ask, from: "2026-12-05" },
        { ...ask, from: "2026-01-01", to: "2026-12-31" }]) {
        const a: any = await reader.readAdSpend(CLIENT, bad);
        expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      }
      const n: any = await reader.readAdSpend("nobody", ask);
      expect(n.code).toBe("not-linked");
    });
});

describe("the stated limit: no campaign is built here (4n)", () => {
  const WRITES = ["createCampaign", "updateCampaign", "createAudience",
    "activate", "setAccountLimit", "boost"];
  it("offers no advertising write, and says so in its records", () => {
    const caps = capabilityRecords();
    for (const op of WRITES) {
      const rows = caps.filter((c) => c.operation === op);
      expect(rows.length, op).toBeGreaterThan(0);
      expect(rows.every((c) => c.offered === false), op).toBe(true);
    }
  });
});
