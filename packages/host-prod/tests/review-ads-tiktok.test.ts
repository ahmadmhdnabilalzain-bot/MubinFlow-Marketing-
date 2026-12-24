// TikTok with both languages (5bf): one ad per language in the same ad
// group, never two texts squeezed into one (docs.zernio.com/v2, `adSetId`).
import { describe, expect, it } from "vitest";
import type { Req } from "@payroll/marketing-connect-zernio";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";

const C = "demo-bakery";
const EN = "Fresh bread daily", AR = "خبز طازج كل يوم";

function world(languages: string[], script: { lose?: boolean } = {}) {
  const sent: { body: any; key: string }[] = [];
  const kept = new Map<string, unknown>();
  let calls = 0;
  const d: ZernioPortDeps = { key: "test-key", today: () => "2026-12-07",
    wait: async () => undefined,
    records: { get: async (c: string, k: string) => kept.get(`${c}/${k}`),
      put: async (c: string, k: string, v: unknown) => {
        kept.set(`${c}/${k}`, v); } } as never,
    http: async (r: Req) => {
      if (r.method === "GET") return { status: 200,
        body: { data: [], pagination: {} } };
      sent.push({ body: JSON.parse(r.body!),
        key: r.headers["idempotency-key"]! });
      if (script.lose && ++calls === 2) throw new Error("no answer");
      return { status: 202, body: { id: "j1", status: "succeeded",
        errors: [], result: { platformCampaignId: "camp-9",
          platformAdSetId: "set-9" } } };
    },
    form: async () => ({ order: "o1", client: C, goal: "visits",
      emirates: ["dubai"], languages, platforms: [] }) as never,
    account: async () => ({ currency: "AED", timeZone: null }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery",
      site: "https://bakery.example/" }) };
  const build = () => zernioCampaignPort(d, "tiktok").build(C, "o1",
    { platform: "tiktok", adAccountId: "conn-1", accountRef: "zad-1",
      startDate: "2026-12-08", dailyAed: 100, days: 30,
      totalAed: 3000 } as never,
    [{ id: "cr-tiktok", platform: "tiktok", text: {
      en: languages.includes("english") ? EN : "",
      ar: languages.length > 1 || languages[0] !== "english" ? AR : "" },
    media: { kind: "video", file: "a/oven.mp4" } as never }]);
  return { sent, build, script };
}
const BOTH = ["english", "modern-standard-arabic"];

describe("a TikTok order in both languages", () => {
  it("runs one ad per language on one campaign and budget", async () => {
    const w = world(BOTH);
    expect(await w.build()).toMatchObject({ ok: true,
      built: { campaignId: "camp-9", totalAed: 3000 } });
    expect(w.sent.map((s) => s.body.body)).toEqual([EN, AR]);
    expect(w.sent[1]!.body.adSetId).toBe("set-9");
    expect(w.sent[1]!.body.budgetAmount).toBeUndefined();
    expect(w.sent[1]!.body.goal).toBeUndefined();
    expect(w.sent[1]!.body.video).toEqual(w.sent[0]!.body.video);
  });
  it("sends one ad where one language is chosen", async () => {
    const w = world(["english"]);
    expect(await w.build()).toMatchObject({ ok: true });
    expect(w.sent.map((s) => s.body.body)).toEqual([EN]);
  });
  it("is not built until the second ad is, and resends it as it was",
    async () => {
      const w = world(BOTH, { lose: true });
      expect(await w.build()).toMatchObject({ ok: false });
      w.script.lose = false;
      // the first is found by name in the account; none is here
      await w.build();
      const arabic = w.sent.filter((s) => s.body.body === AR);
      expect(new Set(arabic.map((s) => s.key)).size).toBe(1);
    });
});
