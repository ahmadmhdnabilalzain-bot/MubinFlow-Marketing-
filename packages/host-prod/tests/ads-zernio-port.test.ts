// The writer for Meta, TikTok and X, over scripted answers:
// made paused in the client's account, started only on their approval,
// a refusal freeing the corrected words, an unclear send staying locked.
import { describe, expect, it } from "vitest";
import { AnswerLost, StartRefused }
  from "@payroll/marketing-worker-service";
import type { Req } from "@payroll/marketing-connect-zernio";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";

const C = "demo-bakery";
const FORM = { order: "o1", client: C, goal: "visits",
  emirates: ["dubai"], languages: ["english"], platforms: [],
  savedAt: "2026-12-01T00:00:00Z", package: { tier: null, price: null },
  adBudget: { monthlyAed: 3000, paidTo: "platforms" } } as never;

function world(o: { currency?: string; zone?: string | null;
  site?: boolean; today?: string } = {}) {
  const sent: Req[] = [];
  const script = { create: 202, result: "succeeded" };
  const kept = new Map<string, unknown>();
  const job = (result: unknown) => ({ status: 202, body: { id: "j1",
    status: script.result, result, errors: [] } });
  const d: ZernioPortDeps = { key: "test-key", today: () => o.today
    ?? "2026-12-07", wait: async () => undefined,
    records: { get: async (c: string, k: string) => kept.get(`${c}/${k}`),
      put: async (c: string, k: string, v: unknown) => {
        kept.set(`${c}/${k}`, v); } } as never,
    http: async (r) => {
      // the search after an unclear create: the account holds none
      if (r.method === "GET" && r.url.includes("campaigns")) return {
        status: 200, body: { data: [], pagination: {} } };
      sent.push(r);
      if (r.url.endsWith("/status-changes")) return job({ results: [{
        updated: 1 }] });
      if (script.create === 0) throw new Error("no answer");
      if (script.create >= 400) return { status: script.create, body: {} };
      return job({ platformCampaignId: "camp-9" });
    },
    form: async () => FORM,
    account: async () => ({ currency: o.currency ?? "AED",
      timeZone: o.zone ?? null }),
    address: async (_c, f) => `https://files.example/${f}`,
    business: async () => ({ name: "Demo Bakery",
      ...(o.site === false ? {} : { site: "https://bakery.example/" }) }) };
  return { d, sent, script };
}

const plan = (platform: string) => ({ platform: platform as never,
  adAccountId: "conn-1", accountRef: "zad-1", startDate: "2026-12-08",
  dailyAed: 100, days: 30, totalAed: 3000 });
const ad = (platform: string, media?: object) => [{ id: `cr-${platform}`,
  platform: platform as never, text: { en: "Fresh bread daily",
    ar: "خبز طازج كل يوم" }, ...(media ? { media: media as never } : {}) }];
const image = { kind: "image", file: "a/bread.jpg" };
const film = { kind: "video", file: "a/oven.mp4" };
const approval = { plan: "p", totalAed: 3000, by: "o",
  at: "2026-12-07T09:00:00Z", how: "client-signed-in" as const };

describe.each([["meta", image], ["tiktok", film], ["x", undefined]])(
  "%s", (x, media) => {
  it("is made paused in the client's account and resumed only on the "
    + "approval", async () => {
    const w = world(), port = zernioCampaignPort(w.d, x as never);
    const made = await port.build(C, "o1", plan(x), ad(x, media));
    expect(made).toMatchObject({ ok: true, built: { status: "paused",
      campaignId: "camp-9" } });
    const body = JSON.parse(w.sent[0]!.body!);
    expect(w.sent[0]!.url).toContain("/ad-accounts/zad-1/ads");
    expect(body).toMatchObject({ accountId: "conn-1", campaignStatus: "PAUSED",
      adSetStatus: "ACTIVE", adStatus: "ACTIVE",
      budgetAmount: 100, countries: ["AE"],
      endDate: "2027-01-06T23:59:59+04:00" });
    expect(body.body).toContain("Fresh bread daily");
    if (!made.ok) return;
    await expect(port.start(C, "o1", made.built,
      { ...approval, totalAed: 1 })).rejects.toThrow(/approval/);
    expect(w.sent).toHaveLength(1);
    await port.start(C, "o1", made.built, approval);
    expect(JSON.parse(w.sent[1]!.body!).status).toBe("active");
  });
});

describe("what is refused", () => {
  const build = (w: ReturnType<typeof world>, media: object = image,
    x = "meta") => zernioCampaignPort(w.d, x as never)
    .build(C, "o1", plan(x), ad(x, media));
  it("names what the client can mend and sends nothing", async () => {
    for (const [o, mend] of [[{ currency: "USD" }, "currency"],
      [{ zone: "Europe/London" }, "timezone"],
      [{ site: false }, "site"]] as const) {
      const w = world(o);
      expect(await build(w)).toMatchObject({ ok: false, mend });
      expect(w.sent).toHaveLength(0);
    }
    const w = world();
    expect(await build(w, image, "tiktok")).toMatchObject({ ok: false,
      why: expect.stringContaining("film") });
  });
  it("never asks for a Learn more button on Meta", async () => {
    const w = world();
    await zernioCampaignPort(w.d, "meta")
      .build(C, "o1", plan("meta"), ad("meta", image));
    expect(JSON.parse(w.sent[0]!.body!).callToAction).toBe("CONTACT_US");
  });
  it("takes a corrected body after a clean refusal", async () => {
    const w = world();
    w.script.create = 422;
    expect(await build(w)).toMatchObject({ ok: false, mend: "refused" });
    w.script.create = 202;
    expect(await build(w, { kind: "image", file: "a/new.jpg" }))
      .toMatchObject({ ok: true });
  });
  it("stays on the same body after no answer", async () => {
    const w = world();
    w.script.create = 0;
    expect(await build(w)).toMatchObject({ ok: false, mend: "unknown" });
    w.script.create = 202;
    expect(await build(w, { kind: "image", file: "a/new.jpg" }))
      .toMatchObject({ ok: false, mend: "unknown" });
    expect(w.sent).toHaveLength(1);
    expect(await build(w)).toMatchObject({ ok: true });
    expect(w.sent[1]!.headers["idempotency-key"])
      .toBe(w.sent[0]!.headers["idempotency-key"]);
  });
  it("does not start after the last day", async () => {
    const w = world();
    const port = zernioCampaignPort(w.d, "meta");
    const made = await port.build(C, "o1", plan("meta"), ad("meta", image));
    if (!made.ok) throw new Error(made.why);
    w.d.today = () => "2027-03-01";
    await expect(port.start(C, "o1", made.built, approval))
      .rejects.toThrow(StartRefused);
  });
  it("does not build days that are over", async () => {
    const w = world({ today: "2027-03-01" });
    expect(await build(w)).toMatchObject({ ok: false, mend: "ended" });
    expect(w.sent).toEqual([]);
  });
});

describe("the goal asked", () => {
  it.each(["sales", "bookings"])("is never turned into "
    + "another: %s", async (goal) => {
    const w = world();
    w.d.form = async () => ({ ...(FORM as object), goal }) as never;
    expect(await zernioCampaignPort(w.d, "tiktok").build(C, "o1",
      plan("tiktok"), ad("tiktok", film))).toMatchObject({ ok: false,
      mend: "goal" });
    expect(w.sent).toHaveLength(0);
  });
});

describe("a send that has to be tried again", () => {
  const changing = () => {
    const w = world();
    let n = 0;
    w.d.address = async (_c, f) => `https://files.example/${n += 1}/${f}`;
    return w;
  };
  const build = (w: ReturnType<typeof world>) => zernioCampaignPort(w.d,
    "meta").build(C, "o1", plan("meta"), ad("meta", image));
  it("is not locked out by a 429", async () => {
    const w = changing();
    w.script.create = 429;
    expect(await build(w)).toMatchObject({ ok: false, retry: true });
    w.script.create = 202;
    expect(await build(w)).toMatchObject({ ok: true });
  });
  it("is the same body though the file's address changes", async () => {
    const w = changing();
    w.script.create = 0;
    await build(w);
    w.script.create = 202;
    expect(await build(w)).toMatchObject({ ok: true });
    expect(String(w.sent[1]!.body)).toBe(String(w.sent[0]!.body));
  });
});

describe("an unclear create and the platform's memory of keys", () => {
  const HOUR = 36e5;
  const timed = () => {
    const w = world();
    const clock = { ms: Date.parse("2026-12-07T09:00:00Z") };
    w.d.ms = () => clock.ms;
    return { ...w, clock };
  };
  const build = (w: ReturnType<typeof world>) => zernioCampaignPort(w.d,
    "meta").build(C, "o1", plan("meta"), ad("meta", image));
  it("is not sent again once the key may be forgotten", async () => {
    const w = timed();
    w.script.create = 0;
    await build(w);
    w.script.create = 202;
    w.clock.ms += 13 * HOUR;
    const late = await build(w);
    expect(late).toMatchObject({ ok: false, mend: "unknown" });
    expect(late).toMatchObject({ why: expect.stringContaining(
      "MubinFlow - Marketing o1 meta") });
    expect(w.sent).toHaveLength(1);
  });
  it("keeps its first day of sending through a later 429", async () => {
    const w = timed();
    w.script.create = 0;
    await build(w);
    w.script.create = 429;
    w.clock.ms += 11 * HOUR;
    await build(w);
    w.script.create = 202;
    w.clock.ms += 2 * HOUR;
    expect(await build(w)).toMatchObject({ ok: false, mend: "unknown" });
    expect(w.sent).toHaveLength(2);
  });
  it("takes a 409 as unclear: corrected words are not sent", async () => {
    const w = world();
    w.script.create = 409;
    expect(await build(w)).toMatchObject({ ok: false, mend: "unknown" });
    w.script.create = 202;
    expect(await zernioCampaignPort(w.d, "meta").build(C, "o1",
      plan("meta"), ad("meta", { kind: "image", file: "a/new.jpg" })))
      .toMatchObject({ ok: false, mend: "unknown" });
    expect(w.sent).toHaveLength(1);
  });
  it("is told apart from a refused start", async () => {
    const w = world();
    const port = zernioCampaignPort(w.d, "meta");
    const made = await port.build(C, "o1", plan("meta"), ad("meta", image));
    if (!made.ok) throw new Error(made.why);
    w.d.http = async () => { throw new Error("no answer"); };
    await expect(port.start(C, "o1", made.built, approval))
      .rejects.toThrow(AnswerLost);
    w.d.http = async () => ({ status: 422, body: {} });
    await expect(port.start(C, "o1", made.built, approval))
      .rejects.not.toThrow(AnswerLost);
  });
});

describe("another client's ads form", () => {
  it("builds nothing", async () => {
    const w = world();
    w.d.form = async () => ({ ...(FORM as object), client: "other" }) as never;
    expect(await zernioCampaignPort(w.d, "meta").build(C, "o1",
      plan("meta"), ad("meta", image))).toMatchObject({ ok: false,
      why: "no ads form on the order" });
    expect(w.sent).toEqual([]);
  });
});

describe("only the approved bytes are sent", () => {
  const asked = (w: ReturnType<typeof world>, has: string) => {
    w.d.address = async (_c, f, print) => print === undefined
      || print === has ? `https://files.example/${f}` : undefined;
  };
  const one = (print: string) => [{ ...ad("meta", image)[0]!, print }];

  it("sends nothing when the file is not the approved one", async () => {
    const w = world();
    asked(w, "b");
    const made = await zernioCampaignPort(w.d, "meta")
      .build(C, "o1", plan("meta"), one("a"));
    expect(made).toMatchObject({ ok: false, mend: "media" });
    expect(w.sent).toEqual([]);
  });

  it("makes a new campaign when it is made again", async () => {
    const w = world();
    asked(w, "a");
    const port = zernioCampaignPort(w.d, "meta");
    await port.build(C, "o1", plan("meta"), one("a"));
    await port.build(C, "o1", { ...plan("meta"), remake: 1 }, one("a"));
    expect(w.sent).toHaveLength(2);
    const names = w.sent.map((s) => JSON.parse(s.body!).name);
    expect(names[0]).not.toBe(names[1]);
  });
});
