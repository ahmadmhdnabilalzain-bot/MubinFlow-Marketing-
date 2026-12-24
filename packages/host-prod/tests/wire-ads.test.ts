// W-WIRE-ADS (host side, LEDGER 4un, 4us, 4uo): a paid order never gets
// canned ads; the form carries a Meta destination, is filled before the
// till, and rides on a renewal; one Zernio profile for a client; the
// crisis hold and the ads jobs are joined. Recorded doors only: no real
// ad account, no model, nobody is contacted.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "@payroll/marketing-worker-service";
import {
  adsDoorsOf, adsFormStore, liftAds, metaInputsOf, wiringOf,
} from "../src";
import { keptProfile } from "../src/ads-accounts";
import { adsMaker, creativesFrom } from "../src/ads-maker";
import { pgRecords } from "../src/kv";
import { hostServices } from "../src";
import { chainJudge, chainWriter } from "./ads-chain-standins";
import { CLIENT, freshDb, host } from "./kit";
import { signBrief } from "./social-world";

const ORDER = "o1";
const FORM = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"],
  languages: ["english", "modern-standard-arabic"],
  monthlyAdBudgetAed: 3000, tier: null,
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
const PLAN = { id: "p1", monthlyAed: 3000, totalAed: 3000,
  startDate: "2026-12-21", platforms: [{ platform: "meta" as const,
    adAccountId: "act_1", dailyAed: 100, days: 30, totalAed: 3000 }] };
const ANSWER = JSON.stringify({ ads: [{ platform: "meta",
  en: "Fresh bread, baked at dawn in Dubai",
  ar: "خبز طازج يُخبز كل فجر في دبي" }] });

/** A client with an ads order, its signed brief, and the order's job. */
async function world() {
  const h = await host(await freshDb());
  const s = await hostServices(h).signup();
  const store = h.ports.store, at = new Date().toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never, CLIENT);
  const choose = async (start: string) => {
    const c = await s.flow.choose(CLIENT, "standard", { start, days: 30 },
      "paid-social");
    if (!c.ok) throw new Error(c.message);
    return c;
  };
  return { h, s, choose, forms: adsFormStore(h.db, h.time.iso) };
}

describe("the form's Meta destination", () => {
  it("is asked for at the form for the goals that need one", async () => {
    const { forms } = await world();
    const { destination: _d, ...bare } = FORM;
    for (const goal of ["enquiries", "bookings", "sales", "installs"]) {
      const r = await forms.save(CLIENT, ORDER, { ...bare, goal });
      expect(r, goal).toMatchObject({ ok: false, code: "invalid" });
      expect((r as { why: string }).why).toContain("destination");
    }
    expect(await forms.save(CLIENT, ORDER, { ...bare, goal: "awareness" }))
      .toMatchObject({ ok: true });
    // a goal asking for a pixel is not answered by an instant form
    expect(await forms.save(CLIENT, ORDER, { ...FORM, goal: "sales" }))
      .toMatchObject({ ok: false });
    const nometa = { ...bare, platforms: [{ platform: "tiktok",
      adAccount: null }] };
    expect(await forms.save(CLIENT, "o2", nometa)).toMatchObject({
      ok: true });
  });

  const cr = { id: "cr-meta", platform: "meta" as const,
    text: { en: "Fresh", ar: "طازج" } };
  const p = { platform: "meta" as const, adAccountId: "act_1", dailyAed: 50,
    days: 6, totalAed: 300 };
  async function inputsFor(fields: unknown) {
    const { h, forms } = await world();
    const ads = await adsDoorsOf(h);
    const { openAdsOrder } = await import(
      "@payroll/marketing-worker-service");
    await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
      at: h.time.iso(), event: { id: "evt-1" } }, false);
    expect(await forms.save(CLIENT, ORDER, fields)).toMatchObject({
      ok: true });
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put("ads-posts", `${CLIENT}/${ORDER}`,
      { "cr-meta": "1001_501" });
    return { rec, run: () => metaInputsOf(h)(CLIENT, ORDER, p, [cr]) };
  }

  it("goes to Meta as a pixel for sales", async () => {
    const t = await inputsFor({ ...FORM, goal: "sales", destination: {
      kind: "pixel", pixelId: "700800900", event: "PURCHASE" } });
    expect(await t.run()).toMatchObject({ ok: true, destination: {
      kind: "website-sales", pixelId: "700800900", event: "PURCHASE" } });
  });
  it("goes to Meta as a store page for installs", async () => {
    const t = await inputsFor({ ...FORM, goal: "installs", destination: {
      kind: "app", appId: "600700800", store: "google",
      storeUrl: "https://play.google.com/store/apps/details?id=a.b" } });
    expect(await t.run()).toMatchObject({ ok: true, destination: {
      kind: "app", appId: "600700800", store: "google" } });
  });
  it("goes as an instant form, made from a stored picture", async () => {
    const t = await inputsFor(FORM);
    expect(await t.run()).toMatchObject({ ok: false,
      why: expect.stringContaining("stored picture") });
    await t.rec.put("ads-images", `${CLIENT}/${ORDER}`,
      { "cr-meta": "c".repeat(32) });
    expect(await t.run()).toMatchObject({ ok: true, destination: {
      kind: "instant-form", pageId: "100200300", form: { id: "400500600" },
      copy: { "cr-meta": { imageHash: "c".repeat(32) } } } });
  });
  it("is left out for a goal made from the client's own posts",
    async () => {
      const t = await inputsFor({ ...FORM, goal: "awareness" });
      const r = await t.run();
      expect(r).toMatchObject({ ok: true });
      expect("destination" in r).toBe(false);
    });
});

describe("WLA-06 and WLA-05: the form at the till, and on a renewal", () => {
  it("refuses an unfilled ads order with a line that says what to fill",
    async () => {
      const w = await world();
      const c = await w.choose("2026-12-21");
      const r = await w.s.flow.payState(CLIENT, c.order.id);
      expect(r).toMatchObject({ ok: false, code: "form-not-filled" });
      expect((r as { message: string }).message).toMatch(
        /form.*platforms.*goal.*budget/i);
      expect(await w.forms.save(CLIENT, c.order.id, FORM)).toMatchObject({
        ok: true });
      const after = await w.s.flow.payState(CLIENT, c.order.id);
      expect(after).not.toMatchObject({ code: "form-not-filled" });
    });
  it("leaves a content order alone", async () => {
    const w = await world();
    const c = await w.s.flow.choose(CLIENT, "standard", { start:
      "2026-12-21", days: 30 }, "organic-social");
    if (!c.ok) throw new Error(c.message);
    expect(await w.s.flow.payState(CLIENT, c.order.id)).not.toMatchObject({
      code: "form-not-filled" });
  });
  it("begins a renewal with the earlier order's form", async () => {
    const w = await world();
    const first = await w.choose("2026-12-21");
    await w.forms.save(CLIENT, first.order.id, FORM);
    const next = await w.choose("2027-01-20");
    expect(next.order.id).not.toBe(first.order.id);
    const carried = await w.forms.read(next.order.id);
    expect(carried).toMatchObject({ client: CLIENT, goal: "enquiries",
      adBudget: { monthlyAed: 3000 }, destination: { kind: "instant-form" } });
    expect(await w.s.flow.payState(CLIENT, next.order.id)).not
      .toMatchObject({ code: "form-not-filled" });
  });
  it("carries nothing when there was no earlier form", async () => {
    const w = await world();
    await w.choose("2026-12-21");
    const next = await w.choose("2027-01-20");
    expect(await w.forms.read(next.order.id)).toBeUndefined();
  });
});

describe("WLA-01: the creative maker of a paid order", () => {
  it("never sends canned text: with no model door the order is held",
    async () => {
      const w = await world();
      const c = await w.choose("2026-12-21");
      await w.forms.save(CLIENT, c.order.id, FORM);
      const ads = await adsDoorsOf(w.h, { ask: null, read: null });
      await expect(ads.ports.preview.show(CLIENT, c.order.id, PLAN))
        .rejects.toThrow(/no creative maker/);
      const rec = pgRecords(w.h.db, w.h.time.iso);
      expect(await rec.list("ads-shown")).toEqual([]);
      const said = (await queuedMessages(rec, CLIENT)).map((m) => m.en)
        .join(" ");
      expect(said).not.toContain("Fresh and made for you");
    });
  it("holds, naming why, when there is no signed brief", async () => {
    const w = await world();
    const c = await w.choose("2026-12-21");
    await w.forms.save(CLIENT, c.order.id, FORM);
    const ads = await adsDoorsOf(w.h, { read: null,
      ask: async () => ANSWER });
    await expect(ads.ports.preview.show(CLIENT, c.order.id, PLAN))
      .rejects.toThrow(/no confirmed brief/);
  });
  it("writes the ads from the signed brief and the form, then the readers "
    + "look at them before the client sees the preview", async () => {
    const w = await world();
    const c = await w.choose("2026-12-21");
    await w.forms.save(CLIENT, c.order.id, FORM);
    await signBrief(w.h, c.job!);
    const seen: string[] = [];
    const ads = await adsDoorsOf(w.h, {
      ask: chainWriter(async (a) => { seen.push(a.task); return ANSWER; }),
      judge: chainJudge(),
      read: async (a) => JSON.stringify(/promise/.test(a.task)
        ? { verdict: "clear", why: "no claim" }
        : { verdict: "clear", why: "plain" }) });
    const shown = await ads.ports.preview.show(CLIENT, c.order.id, PLAN);
    expect(shown.creatives).toEqual([{ id: "cr-meta", platform: "meta",
      text: { en: "Fresh bread, baked at dawn in Dubai",
        ar: "خبز طازج يُخبز كل فجر في دبي" } }]);
    expect(seen[0]).toMatch(/Business: .*\nSector: /);
    expect(seen[0]).toContain("Goal of the ads: enquiries");
    const rec = pgRecords(w.h.db, w.h.time.iso);
    const advice = await rec.get<{ creatives: { id: string;
      held: boolean }[] }>("ads-preflight", `${CLIENT}/${c.order.id}/p1`);
    expect(advice?.creatives).toMatchObject([{ id: "cr-meta",
      held: false }]);
    const keys = (await queuedMessages(rec, CLIENT)).map((m) => m.key);
    expect(keys).toContain(`ads-preview/${c.order.id}/p1/advice`);
    expect(keys).toContain(`ads-preview/${c.order.id}/p1/shown`);
  });
  it("runs the order in each chosen language and no other (5bf)",
    async () => {
      const en = "Fresh bread, baked at dawn in Dubai";
      const ar = "خبز طازج يُخبز كل فجر في دبي";
      const runs = [[["english"], { en, ar: "" }],
        [["modern-standard-arabic"], { en: "", ar }],
        [["english", "modern-standard-arabic"], { en, ar }]] as const;
      for (const [languages, text] of runs) {
        const w = await world();
        const c = await w.choose("2026-12-21");
        await w.forms.save(CLIENT, c.order.id, { ...FORM, languages });
        await signBrief(w.h, c.job!);
        const answer = JSON.stringify({ ads: [{ platform: "meta",
          ...text }] });
        const ads = await adsDoorsOf(w.h, { judge: chainJudge(),
          ask: chainWriter(async () => answer),
          read: async () => '{"verdict":"clear","why":"plain"}' });
        const shown = await ads.ports.preview.show(CLIENT, c.order.id,
          PLAN);
        expect(shown.creatives.map((x) => x.text)).toEqual([text]);
        if (process.env["PROOF"]) console.log("PROOF",
          JSON.stringify({ languages, shown: shown.creatives[0]!.text }));
        await w.h.close();
      }
    }, 120_000);
  it("holds an ad the readers stop, last and named, never silently clear",
    async () => {
      const w = await world();
      const c = await w.choose("2026-12-21");
      await w.forms.save(CLIENT, c.order.id, FORM);
      await signBrief(w.h, c.job!);
      const ads = await adsDoorsOf(w.h, { judge: chainJudge(),
        ask: chainWriter(async () => ANSWER),
        read: async (a) => JSON.stringify(/promise results/.test(a.task)
          ? { verdict: "stop", why: "a claim" }
          : { verdict: "clear", why: "plain" }) });
      await ads.ports.preview.show(CLIENT, c.order.id, PLAN);
      const advice = await pgRecords(w.h.db, w.h.time.iso).get<{
        creatives: { held: boolean }[] }>("ads-preflight",
        `${CLIENT}/${c.order.id}/p1`);
      expect(advice?.creatives[0]!.held).toBe(true);
    });
  // the chain wire itself (5cm): loose, these two fail
  it("planted: an ad any bakery could run never leaves", async () => {
    const w = await world();
    const c = await w.choose("2026-12-21");
    await w.forms.save(CLIENT, c.order.id, FORM);
    await signBrief(w.h, c.job!);
    const ads = await adsDoorsOf(w.h, { judge: chainJudge(true),
      ask: chainWriter(async () => ANSWER), read: null });
    await expect(ads.ports.preview.show(CLIENT, c.order.id, PLAN))
      .rejects.toThrow(/any business of the trade/);
    const rec = pgRecords(w.h.db, w.h.time.iso);
    expect(await rec.list("ads-shown")).toEqual([]);
    expect(await rec.list("ads-chain")).toEqual([]);
  });
  it("planted: with no judge of its chain no ad is written", async () => {
    const w = await world();
    const c = await w.choose("2026-12-21");
    await w.forms.save(CLIENT, c.order.id, FORM);
    await signBrief(w.h, c.job!);
    const ads = await adsDoorsOf(w.h, { ask: async () => ANSWER,
      read: null });
    await expect(ads.ports.preview.show(CLIENT, c.order.id, PLAN))
      .rejects.toThrow(/no ad without a judge/);
  });
  it("takes only the ads asked for, in the languages chosen", () => {
    const read = (text: string, ...l: ("en" | "ar")[]) =>
      creativesFrom(text, PLAN, [], l);
    const one = (en: string, ar: string) => JSON.stringify({ ads: [{
      platform: "meta", en, ar }] });
    expect(read(ANSWER, "en", "ar")).toMatchObject({ ok: true });
    expect(read(one("Fresh bread", ""), "en")).toMatchObject({ ok: true });
    expect(read(one("", "خبز طازج"), "ar")).toMatchObject({ ok: true });
    expect(read(ANSWER, "en")).toMatchObject({ ok: false,
      why: expect.stringContaining("did not choose Arabic") });
    expect(read(ANSWER, "ar")).toMatchObject({ ok: false,
      why: expect.stringContaining("did not choose English") });
    expect(read("not json", "en")).toMatchObject({ ok: false });
    expect(read(one("Fresh", "fresh"), "en", "ar")).toMatchObject({
      ok: false, why: expect.stringContaining("meta") });
    expect(read(JSON.stringify({ ads: [] }), "en"))
      .toMatchObject({ ok: false });
  });
  it("is the maker the machine calls, whatever the door answers",
    async () => {
      const maker = adsMaker({ ask: async () => "{}",
        brief: async () => ({ business: "B", sector: "s", goals: "g",
          tone: "t" }), form: async () => undefined });
      await expect(maker(CLIENT, ORDER, PLAN)).rejects.toThrow(/no ads form/);
    });
  it("tells the ad writer who buys and why the client is stronger",
    async () => {
      const seen: string[] = [];
      const positioning = { buyer: { who: "Drivers", decides: "The owner",
        wants: "No surprises", source: "client: x" }, today: [], cost: [],
      difference: [{ say: "Photos before any work", source: "client: x" }],
      proof: [], notYet: [] };
      const maker = adsMaker({ ask: async (q) => { seen.push(q.task);
        return ANSWER; }, form: async () =>
        ({ ...FORM, client: CLIENT }) as never,
      brief: async () => ({ business: "B", sector: "s", goals: "g",
        tone: "t", positioning }) });
      await maker(CLIENT, ORDER, PLAN);
      expect(seen[0]).toContain("Photos before any work");
      expect(seen[0]).toContain("only lists features");
    });
});

describe("one Zernio profile for a client", () => {
  it("is made once, and its id kept for every order", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    const made: string[] = [];
    const z = { createProfile: async (i: { externalId: string }) => {
      made.push(i.externalId); return `prof-${made.length}`; } };
    const of = keptProfile(rec, z);
    expect(await of(CLIENT, "o1")).toBe("prof-1");
    expect(await of(CLIENT, "o2")).toBe("prof-1");
    expect(await keptProfile(rec, z)(CLIENT, "o3")).toBe("prof-1");
    expect(made).toEqual([CLIENT]);
    expect(await of("another", "o1")).toBe("prof-2");
  });
  it("keeps the first id when two processes make one at once", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    let n = 0;
    const z = { createProfile: async () => {
      await new Promise((r) => setTimeout(r, 5)); return `p-${++n}`; } };
    const [a, b] = await Promise.all([keptProfile(rec, z)(CLIENT),
      keptProfile(rec, z)(CLIENT)]);
    expect(a).toBe(b);
    expect(await keptProfile(rec, z)(CLIENT)).toBe(a);
  });
});

describe("the ads jobs and the crisis hold on the host", () => {
  it("joins the order's doors and the crisis watch for the runner",
    async () => {
      const h = await host(await freshDb());
      const ads = await adsDoorsOf(h);
      expect(ads.jobs.adsOrders).toBe(ads.ports);
      expect(typeof ads.jobs.adsCrisis?.lifts).toBe("function");
      expect(ads.jobs.adsListen).toBeUndefined();
      const w = await wiringOf(h, {});
      expect(w.jobs).toMatchObject({ adsOrders: ads.ports,
        adsCrisis: ads.jobs.adsCrisis });
    });
  it("holds replies and new spend while an alarm is open", async () => {
    const h = await host(await freshDb());
    const ads = await adsDoorsOf(h);
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put("ads-crisis", `${CLIENT}/${ORDER}`, { alarms: [{
      key: "k", level: 1, subject: "post", raisedAt: "2026-12-20T09:00:00Z",
      routeToAccountManager: false }], paused: {}, pending: [], lifted: {},
    seenLifts: [], log: [], held: [] });
    const gate = await ads.ports.maySpend(CLIENT, ORDER, "launch");
    expect(gate.ok).toBe(false);
  });
  it("takes a lift only under the signed-in client's own order",
    async () => {
      const h = await host(await freshDb());
      const ads = await adsDoorsOf(h);
      const { openAdsOrder } = await import(
        "@payroll/marketing-worker-service");
      await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
        at: h.time.iso(), event: { id: "evt-1" } }, false);
      expect(await liftAds(h, { client: "another", name: "X" }, ORDER, "k"))
        .toEqual({ ok: false, why: "no such order" });
      expect(await liftAds(h, { client: CLIENT, name: "Noor" }, ORDER, "k"))
        .toEqual({ ok: true });
      const lifts = await ads.jobs.adsCrisis!.lifts(CLIENT, ORDER);
      expect(lifts).toMatchObject([{ signedInAs: CLIENT, alarm: "k",
        by: "Noor" }]);
    });
});
