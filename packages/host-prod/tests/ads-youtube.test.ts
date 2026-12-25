// The YouTube ad is made as the service's own page takes it
// (docs.zernio.com/v2/ads/create-ad-account-youtube-ad): one create,
// paused, on the client's account, ending on the plan's last day.
import { describe, expect, it } from "vitest";
import { adsConnectIn, adsPlatformOf, type Req }
  from "@payroll/marketing-connect-zernio";
import { ZERNIO_WRITERS, zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";
import { ZERNIO_PLATFORM } from "../src/ads-run-door";

const C = "demo-bakery";
const form = (accounts: object, languages = ["english"]) => ({
  order: "o1", client: C, goal: "visits", emirates: ["dubai"],
  languages, platforms: [], accounts,
  savedAt: "2026-12-01T00:00:00Z", package: { tier: null, price: null },
  adBudget: { monthlyAed: 3000, paidTo: "platforms" } });
const ACCOUNTS = {
  "youtube-film": "https://youtu.be/dQw4w9WgXcQ",
  "youtube-site": "https://bakery.example/menu" };
const plan = { platform: "youtube" as const, accountRef: "1234567890",
  adAccountId: "acc-1", startDate: "2026-12-07", days: 30,
  dailyAed: 19, totalAed: 570,
  bid: { aed: 1.5, why: "visits for a bakery, small daily budget" } };
const creative = (en: string, ar = "") => [{ id: "c1",
  platform: "youtube", text: { en, ar },
  media: { kind: "image", file: "a/logo.png" },
  film: ACCOUNTS["youtube-film"] }];

function world(o: { accounts?: object; languages?: string[] } = {}) {
  const sent: Req[] = [];
  const kept = new Map<string, unknown>();
  const d: ZernioPortDeps = { key: "test-key", today: () => "2026-12-07",
    wait: async () => undefined, ms: () => 0,
    records: { get: async (c: string, k: string) => kept.get(`${c}/${k}`),
      put: async (c: string, k: string, v: unknown) => {
        kept.set(`${c}/${k}`, v); } } as never,
    http: async (r) => {
      if (r.method === "GET") return { status: 200, body: { data: [],
        pagination: { hasMore: false } } };
      sent.push(r);
      return { status: 202, body: { id: "j1", status: "succeeded",
        result: { platformCampaignId: "camp-9" }, errors: [] } };
    },
    form: async () => form(o.accounts ?? ACCOUNTS,
      o.languages) as never,
    account: async () => ({ currency: "AED", timeZone: "Asia/Dubai" }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery" }) };
  const port = zernioCampaignPort(d, "youtube");
  const build = (cs = creative("Fresh bread daily"), p = plan) =>
    port.build(C, "o1", p, cs as never);
  return { sent, build };
}

describe("the YouTube writer", () => {
  it("is one of the writers, on the client's Google account", () => {
    expect(ZERNIO_WRITERS).toContain("youtube");
    expect(ZERNIO_PLATFORM.youtube).toBe("google");
    expect(adsConnectIn({ platform: "youtube", profileId: "p",
      redirectUrl: "https://app.example/r" }).platform).toBe("googleads");
    expect(adsPlatformOf({ platform: "googleads", ads: true } as never))
      .toBe("google");
  });
  it("sends the body the page names, once, and reports it paused",
    async () => {
      const w = world();
      const a = await w.build();
      expect(a).toMatchObject({ ok: true, built: {
        campaignId: "camp-9", status: "paused", dailyAed: 19 } });
      expect(w.sent).toHaveLength(1);
      expect(w.sent[0]!.url)
        .toMatch(/\/v2\/ad-accounts\/1234567890\/youtube-ads$/);
      const body = JSON.parse(w.sent[0]!.body!) as Record<string, unknown>;
      const { name, ...rest } = body;
      expect(name).toContain("o1");
      expect(rest).toEqual({ youtubeVideoId: "dQw4w9WgXcQ",
        linkUrl: "https://bakery.example/menu",
        businessName: "Demo Bakery",
        logoUrl: "https://files.example/a/logo.png",
        headlines: ["Demo Bakery"],
        longHeadlines: ["Fresh bread daily"],
        descriptions: ["Fresh bread daily"],
        budgetAmount: 19, bidStrategy: "LOWEST_COST_WITH_BID_CAP",
        bidAmount: 1.5, countries: ["AE"], languages: ["en"],
        startDate: "2026-12-07T00:00:00+04:00",
        endDate: "2027-01-05T23:59:59+04:00" });
      // a second run carries the same key: the service makes one
      await w.build();
      const keys = w.sent.map((r) => r.headers!["idempotency-key"]);
      expect(new Set(keys).size).toBe(1);
    });
  it("carries both languages in the one ad", async () => {
    const w = world({ languages: ["english", "emirati-arabic"] });
    await w.build(creative("Fresh bread", "خبز طازج"));
    const body = JSON.parse(w.sent[0]!.body!) as Record<string, unknown>;
    expect(body.descriptions).toEqual(["Fresh bread", "خبز طازج"]);
    expect(body.languages).toEqual(["en", "ar"]);
  });
  it("sends the film the client approved, not a later form's", async () => {
    const w = world({ accounts: { ...ACCOUNTS,
      "youtube-film": "https://youtu.be/AAAAAAAAAAA" } });
    await w.build();
    expect(JSON.parse(w.sent[0]!.body!).youtubeVideoId).toBe("dQw4w9WgXcQ");
  });
  it("makes nothing without the specialist's click cap", async () => {
    const w = world();
    const { bid: _bid, ...none } = plan;
    expect(await w.build(creative("Fresh bread"), none as never))
      .toMatchObject({ ok: false, why: expect.stringContaining(
        "click") });
    expect(w.sent).toEqual([]);
  });
  it("sends nothing without a film, or with words over 90", async () => {
    const bare = world();
    const [c] = creative("Fresh bread");
    expect(await bare.build([{ ...c!, film: "" }]))
      .toMatchObject({ ok: false, mend: "media" });
    const long = world();
    expect(await long.build(creative("a".repeat(91))))
      .toMatchObject({ ok: false, mend: "long" });
    expect([...bare.sent, ...long.sent]).toEqual([]);
  });
});
