// After a create with no clear answer, the account is searched for the
// campaign by our own name before anything is sent again.
import { describe, expect, it } from "vitest";
import type { Req } from "@payroll/marketing-connect-zernio";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";

const C = "demo-bakery";
const FORM = { order: "o1", client: C, goal: "visits",
  emirates: ["dubai"], languages: ["english"], platforms: [],
  savedAt: "2026-12-01T00:00:00Z", package: { tier: null, price: null },
  adBudget: { monthlyAed: 3000, paidTo: "platforms" } } as never;
const HOUR = 36e5;

type Found = "made" | "none" | "down" | "live" | "half";

function world() {
  const creates: Req[] = [], searches: Req[] = [];
  const script = { create: 0, found: "none" as Found };
  const clock = { ms: Date.parse("2026-12-07T09:00:00Z") };
  const kept = new Map<string, unknown>();
  let name = "";
  const row = (status: string) => ({ platformCampaignId: "camp-7",
    campaignName: name, status, platformCampaignStatus: status });
  const list = (r: Req) => {
    searches.push(r);
    if (script.found === "down") return { status: 503, body: {} };
    const data = script.found === "none" ? [] : [row(
      script.found === "live" ? "ACTIVE" : "PAUSED")];
    return { status: 200, body: { data: [{ ...row("ACTIVE"),
      platformCampaignId: "other", campaignName: "Their own" }, ...data],
    pagination: { nextCursor: null, hasMore: script.found === "half" } } };
  };
  const d: ZernioPortDeps = { key: "test-key", today: () => "2026-12-07",
    wait: async () => undefined, ms: () => clock.ms,
    records: { get: async (c: string, k: string) => kept.get(`${c}/${k}`),
      put: async (c: string, k: string, v: unknown) => {
        kept.set(`${c}/${k}`, v); } } as never,
    http: async (r) => {
      if (r.method === "GET") return list(r);
      creates.push(r);
      name = (JSON.parse(r.body!) as { name: string }).name;
      if (script.create === 0) throw new Error("no answer");
      return { status: 202, body: { id: "j1", status: "succeeded",
        result: { platformCampaignId: "camp-9" }, errors: [] } };
    },
    form: async () => FORM,
    account: async () => ({ currency: "AED", timeZone: null }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery",
      site: "https://bakery.example/" }) };
  return { d, creates, searches, script, clock };
}

const media = { meta: { kind: "image", file: "a/bread.jpg" },
  tiktok: { kind: "video", file: "a/oven.mp4" }, x: undefined,
  snapchat: { kind: "image", file: "a/bread.jpg" },
  linkedin: { kind: "image", file: "a/bread.jpg" },
  reddit: { kind: "image", file: "a/bread.jpg" } };

function builder(w: ReturnType<typeof world>, x: keyof typeof media,
  goOn?: true) {
  return () => zernioCampaignPort(w.d, x).build(C, "o1", {
    ...(goOn ? { goOn } : {}),
    platform: x, adAccountId: "conn-1", accountRef: "zad-1",
    startDate: "2026-12-08", dailyAed: 100, days: 30, totalAed: 3000 },
  [{ id: `cr-${x}`, platform: x, text: { en: "Fresh bread daily",
    ar: "خبز طازج كل يوم" }, ...(media[x]
    ? { media: media[x] as never } : {}) }]);
}

describe.each(["meta", "tiktok", "x", "snapchat", "linkedin",
  "reddit"] as const)(
  "%s after no clear answer", (x) => {
    it("takes the campaign it finds and sends no second", async () => {
      const w = world(), build = builder(w, x);
      await build();
      w.script.create = 202;
      w.script.found = "made";
      w.clock.ms += 20 * HOUR;
      expect(await build()).toMatchObject({ ok: true,
        built: { campaignId: "camp-7", status: "paused" } });
      expect(w.creates).toHaveLength(1);
      expect(w.searches[0]!.url).toContain("/ad-accounts/zad-1/");
    });

    it("holds when the search has no clear answer", async () => {
      for (const found of ["down", "half", "live"] as const) {
        const w = world(), build = builder(w, x);
        await build();
        w.script.create = 202;
        w.script.found = found;
        expect(await build(), found).toMatchObject({ ok: false,
          mend: "unknown", why: expect.stringContaining(
            "MubinFlow - Marketing o1") });
        expect(w.creates, found).toHaveLength(1);
      }
    });
  });

it("searches before it sends again within the key's life", async () => {
  const w = world(), build = builder(w, "meta");
  await build();
  w.script.create = 202;
  expect(await build()).toMatchObject({ ok: true });
  expect(w.searches).toHaveLength(1);
  expect(w.creates).toHaveLength(2);
});

it.each(["x", "snapchat", "linkedin", "reddit"] as const)(
  "%s: an empty stored list sends again only on goOn", async (x) => {
    const w = world(), build = builder(w, x);
    await build();
    w.script.create = 202;
    expect(await build()).toMatchObject({ ok: false, mend: "unknown" });
    expect(w.creates).toHaveLength(1);
    w.clock.ms += 20 * HOUR;
    expect(await builder(w, x, true)()).toMatchObject({ ok: true });
    expect(w.creates).toHaveLength(2);
  });

it("an ad inside a campaign is sent again only on goOn", async () => {
  const w = world(), build = builder(w, "tiktok");
  w.script.create = 202;
  w.d.form = async () => ({ ...FORM as object,
    languages: ["english", "emirati-arabic"] }) as never;
  let ads = 0;
  const http = w.d.http;
  w.d.http = async (r) => {
    if (r.method === "POST" && String(r.body).includes("adSetId")
      && ++ads === 1) throw new Error("no answer");
    const out = await http(r);
    return r.method === "POST" ? { status: 202, body: { id: "j1",
      status: "succeeded", errors: [], result: { platformCampaignId:
        "camp-9", platformAdSetId: "set-1" } } } : out;
  };
  expect(await build()).toMatchObject({ ok: false, mend: "unknown" });
  expect(await build()).toMatchObject({ ok: false, mend: "unknown" });
  expect(ads).toBe(1);
  expect(await builder(w, "tiktok", true)()).toMatchObject({ ok: true });
  expect(ads).toBe(2);
});
