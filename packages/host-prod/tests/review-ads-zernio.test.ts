// Review of the Zernio campaign writer: what it remembers after an
// unanswered create, and what a resume can really switch on. The
// platform's rules here are Zernio's own (openapi-v2.json, read
// 2026-12-23): `status` on create sets all three levels, a status
// change writes only the campaign's switch, and a key still being
// processed answers 409 or 422 `idempotency_conflict`.
import { describe, expect, it } from "vitest";
import type { Req } from "@payroll/marketing-connect-zernio";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";

const C = "demo-bakery";
const FORM = { order: "o1", client: C, goal: "visits",
  emirates: ["dubai"], languages: ["english"], platforms: [],
  savedAt: "2026-12-01T00:00:00Z", package: { tier: null, price: null },
  adBudget: { monthlyAed: 3000, paidTo: "platforms" } } as never;

type Answer = "made" | "silent" | "refused" | "busy";

function world() {
  const creates: Record<string, string>[] = [];
  const script = { create: "made" as Answer };
  const level = { campaign: "", adSet: "", ad: "" };
  const kept = new Map<string, unknown>();
  const job = (result: unknown) => ({ status: 202, body: { id: "j1",
    status: "succeeded", result, errors: [] } });
  const http = async (r: Req) => {
    if (r.method === "GET") return { status: 200,
      body: { data: [], pagination: {} } };
    if (r.url.endsWith("/status-changes")) {
      level.campaign = "ACTIVE";
      return job({ results: [{ updated: 1 }] });
    }
    const body = JSON.parse(r.body!) as Record<string, string>;
    creates.push(body);
    if (script.create === "silent") throw new Error("no answer");
    if (script.create === "refused") return { status: 403, body: {} };
    if (script.create === "busy") return { status: 422,
      body: { error: { code: "idempotency_conflict" } } };
    const of = (own?: string) => own ?? body.status ?? "ACTIVE";
    Object.assign(level, { campaign: of(body.campaignStatus),
      adSet: of(body.adSetStatus), ad: of(body.adStatus) });
    return job({ platformCampaignId: "camp-9" });
  };
  const d: ZernioPortDeps = { key: "test-key", today: () => "2026-12-07",
    wait: async () => undefined, http: http as never,
    records: { get: async (c: string, k: string) => kept.get(`${c}/${k}`),
      put: async (c: string, k: string, v: unknown) => {
        kept.set(`${c}/${k}`, v); } } as never,
    form: async () => FORM,
    account: async () => ({ currency: "AED", timeZone: null }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery",
      site: "https://bakery.example/" }) };
  return { d, creates, script, level };
}

const plan = { platform: "meta" as const, adAccountId: "conn-1",
  accountRef: "zad-1", startDate: "2026-12-08", dailyAed: 100, days: 30,
  totalAed: 3000 };
const ad = (en: string) => [{ id: "cr-meta", platform: "meta" as const,
  text: { en, ar: "خبز طازج كل يوم" },
  media: { kind: "image" as const, file: "a/bread.jpg" } }];
const build = (w: ReturnType<typeof world>, en = "Fresh bread daily") =>
  zernioCampaignPort(w.d, "meta").build(C, "o1", plan, ad(en));

describe("after a create with no clear answer", () => {
  it("a refused re-send does not forget it: new words are never sent "
    + "as a second campaign", async () => {
    const w = world();
    w.script.create = "silent";
    await build(w);
    w.script.create = "refused";
    await build(w);
    w.script.create = "made";
    const after = await build(w, "Warm bread every morning");
    expect(after).toMatchObject({ ok: false, mend: "unknown" });
    expect(w.creates.map((c) => c.body))
      .toEqual(["Fresh bread daily", "Fresh bread daily"]);
  });
  it("a key still being processed is not a refusal", async () => {
    const w = world();
    w.script.create = "busy";
    expect(await build(w)).toMatchObject({ ok: false, mend: "unknown" });
    w.script.create = "made";
    expect(await build(w, "Warm bread every morning"))
      .toMatchObject({ ok: false, mend: "unknown" });
    expect(w.creates).toHaveLength(1);
  });
});

describe("the client's approval resumes the ad", () => {
  it("is made off at the campaign alone, so resuming it runs the ad",
    async () => {
      const w = world(), made = await build(w);
      if (!made.ok) throw new Error(made.why);
      expect(w.level.campaign).toBe("PAUSED");
      // no total is sent, so the daily run has to hold it
      expect(made.built.dailyOnly).toBe(true);
      await zernioCampaignPort(w.d, "meta").start(C, "o1", made.built,
        { plan: "p", totalAed: 3000, by: "o", at: "2026-12-07T09:00:00Z",
          how: "client-signed-in" });
      expect(w.level).toEqual({ campaign: "ACTIVE", adSet: "ACTIVE",
        ad: "ACTIVE" });
    });
});
