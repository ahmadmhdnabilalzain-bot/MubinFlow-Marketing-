// The writers for Snapchat, LinkedIn and Reddit (LEDGER 5dk), over a
// recorded stand-in: made paused, built from the fields Zernio's own
// pages name, and started only on an approval that covers the budget.
import { describe, expect, it } from "vitest";
import type { Req } from "@payroll/marketing-connect-zernio";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";

const C = "demo-bakery";
function world(o: { goal?: string; languages?: string[];
  identity?: string; site?: boolean } = {}) {
  const sent: Req[] = [], got: string[] = [];
  const kept = new Map<string, unknown>();
  const script = { create: 202 };
  const form = { order: "o1", client: C, goal: o.goal ?? "visits",
    emirates: ["dubai"], languages: o.languages ?? ["english"],
    platforms: [], savedAt: "2026-12-01T00:00:00Z",
    package: { tier: null, price: null },
    adBudget: { monthlyAed: 3000, paidTo: "platforms" } } as never;
  const job = (result: unknown) => ({ status: 202, body: { id: "j1",
    status: "succeeded", result, errors: [] } });
  const d: ZernioPortDeps = { key: "test-key", today: () => "2026-12-07",
    wait: async () => undefined,
    records: { get: async (a: string, k: string) => kept.get(`${a}/${k}`),
      put: async (a: string, k: string, v: unknown) => {
        kept.set(`${a}/${k}`, v); } } as never,
    http: async (r) => {
      if (r.method === "GET") {
        got.push(r.url);
        return { status: 200, body: { data: [], pagination: {} } };
      }
      sent.push(r);
      if (r.url.endsWith("/status-changes")) return job({ results: [{
        updated: 1 }] });
      if (script.create === 0) throw new Error("no answer");
      return job({ platformCampaignId: "camp-9",
        platformAdSetId: "set-1" });
    },
    form: async () => form,
    identity: async () => o.identity,
    account: async () => ({ currency: "AED", timeZone: null }),
    shape: async () => ({ width: 1080, height: 1920, bytes: 1 }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery",
      ...(o.site === false ? {} : { site: "https://bakery.example/" }) }) };
  return { d, sent, got, script };
}

const plan = (x: string) => ({ platform: x as never, adAccountId: "conn-1",
  accountRef: "zad-1", startDate: "2026-12-08", dailyAed: 100, days: 30,
  totalAed: 3000 });
const image = { kind: "image", file: "a/bread.jpg" };
const film = { kind: "video", file: "a/oven.mp4" };
const ad = (x: string, media: object = image, en = "Fresh bread daily") =>
  [{ id: `cr-${x}`, platform: x as never, media: media as never,
    text: { en, ar: "خبز طازج كل يوم" } }];
const approval = { plan: "p", totalAed: 3000, by: "o",
  at: "2026-12-07T09:00:00Z", how: "client-signed-in" as const };
const made = async (w: ReturnType<typeof world>, x: string,
  media: object = image, en?: string) => {
  const port = zernioCampaignPort(w.d, x as never);
  return { port, out: await port.build(C, "o1", plan(x),
    ad(x, media, en)) };
};
const bodyOf = (r: Req) => JSON.parse(r.body!);
const PAUSED = { campaignStatus: "PAUSED", adSetStatus: "ACTIVE",
  adStatus: "ACTIVE", budgetAmount: 100, budgetType: "daily",
  countries: ["AE"], accountId: "conn-1" };

describe.each([["snapchat", "snapchat"], ["linkedin", "linkedin"],
  ["reddit", "reddit"]])("%s", (x, platform) => {
  it("is made paused and started only within the approval", async () => {
    const w = world(), { port, out } = await made(w, x);
    expect(out).toMatchObject({ ok: true, built: { status: "paused",
      campaignId: "camp-9", totalAed: 3000, dailyOnly: true } });
    expect(w.sent[0]!.url).toContain("/ad-accounts/zad-1/ads");
    expect(bodyOf(w.sent[0]!)).toMatchObject(PAUSED);
    if (!out.ok) return;
    await expect(port.start(C, "o1", out.built,
      { ...approval, totalAed: 2999 })).rejects.toThrow(/approval/);
    expect(w.sent).toHaveLength(1);
    await port.start(C, "o1", out.built, approval);
    expect(bodyOf(w.sent[1]!)).toMatchObject({ status: "active",
      campaigns: [{ platform, platformCampaignId: "camp-9" }] });
  });
  it("is not sent again past 12 hours, and looks only in the stored "
    + "list", async () => {
    const w = world(), clock = { ms: Date.parse("2026-12-07T09:00:00Z") };
    w.d.ms = () => clock.ms;
    w.script.create = 0;
    expect((await made(w, x)).out).toMatchObject({ mend: "unknown" });
    w.script.create = 202;
    clock.ms += 13 * 36e5;
    expect((await made(w, x)).out).toMatchObject({ mend: "unknown" });
    expect(w.sent).toHaveLength(1);
    expect(w.got.join()).not.toContain("live-campaigns");
  });
});

describe("Snapchat's fields", () => {
  it("puts the words in the headline and the business name over them, "
    + "with the profile the order holds", async () => {
    const w = world({ identity: "0b9e-profile" });
    await made(w, "snapchat", film);
    const b = bodyOf(w.sent[0]!);
    expect(b).toMatchObject({ goal: "traffic", headline: "Fresh bread daily",
      businessName: "Demo Bakery", identityId: "0b9e-profile",
      linkUrl: "https://bakery.example/",
      video: { url: "https://files.example/a/oven.mp4" } });
    expect(b.body).toBeUndefined();
    expect(b.callToAction).toBeUndefined();
  });
  it("sends no profile it does not hold", async () => {
    const w = world();
    await made(w, "snapchat");
    expect(bodyOf(w.sent[0]!).identityId).toBeUndefined();
    expect(bodyOf(w.sent[0]!).imageUrl).toContain("bread.jpg");
  });
  it("holds words over 34 characters and sends nothing", async () => {
    const w = world();
    expect((await made(w, "snapchat", image, "Fresh bread daily from our "
      + "own ovens in Dubai")).out).toMatchObject({ mend: "long" });
    expect(w.sent).toHaveLength(0);
  });
  it("runs one ad for each language in the same ad squad", async () => {
    const w = world({ languages: ["english", "modern-standard-arabic"] });
    expect((await made(w, "snapchat")).out).toMatchObject({ ok: true });
    expect(w.sent.map((r) => bodyOf(r).headline)).toEqual(
      ["Fresh bread daily", "خبز طازج كل يوم"]);
    expect(bodyOf(w.sent[1]!)).toMatchObject({ adSetId: "set-1" });
  });
});

describe("LinkedIn's fields", () => {
  it("sends the headline, the words and the company page it holds",
    async () => {
      const w = world({ identity: "107655573" });
      await made(w, "linkedin", film);
      expect(bodyOf(w.sent[0]!)).toMatchObject({ goal: "traffic",
        headline: "Demo Bakery", body: "Fresh bread daily",
        organizationId: "107655573", callToAction: "SEE_MORE",
        video: { url: "https://files.example/a/oven.mp4" } });
    });
  it("leaves the company page to be inferred when none is held",
    async () => {
      const w = world();
      await made(w, "linkedin");
      expect(bodyOf(w.sent[0]!).organizationId).toBeUndefined();
    });
});

describe("Reddit's fields", () => {
  it("puts the words in the title, with comments off", async () => {
    const w = world({ languages: ["english", "modern-standard-arabic"] });
    await made(w, "reddit");
    const b = bodyOf(w.sent[0]!);
    expect(b).toMatchObject({ headline: "Fresh bread daily "
      + "خبز طازج كل يوم", allowComments: false, callToAction:
      "CONTACT_US", imageUrl: "https://files.example/a/bread.jpg" });
    expect(b.body).toBeUndefined();
  });
  it("makes no film ad (Reddit wants a thumbnail) and no follower ad",
    async () => {
      expect((await made(world(), "reddit", film)).out)
        .toMatchObject({ mend: "media" });
      const w = world({ goal: "followers" });
      expect((await made(w, "reddit")).out).toMatchObject({ mend: "goal" });
      expect(w.sent).toHaveLength(0);
    });
  it("needs a website for its link", async () => {
    expect((await made(world({ site: false }), "reddit")).out)
      .toMatchObject({ mend: "site" });
  });
});
