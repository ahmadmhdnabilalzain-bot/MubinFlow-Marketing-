// The ads management order on the production host (LEDGER 4un, 5di,
// 4ry, 4uo): its machine and watch are joined once; the accounts,
// preview, run and reply doors are attached; no platform is reached
// without a writer; an order with no form record is a named hold; no
// reply is made without a confirmed brief; the client's acts carry the
// sign-in's own client. Recorded stand-ins only: no real ad account.
import { signShown } from
  "../../worker-service/tests/ads-sign-kit";
import { describe, expect, it } from "vitest";
import {
  ADS_ORDERS, memoryRecords, openAdsOrder, queuedMessages,
} from "@payroll/marketing-worker-service";
import { adMark } from "@payroll/marketing-worker-service";
import { actOver, viewOver } from "../src/ads-doors";
import {
  actAds, adsDoorsOf, allOrderWatch, machinesOf, metaInputsOf, wiringOf,
} from "../src";
import { adsFormStore } from "../src/ads-form";
import { adsAccountsPort } from "../src/ads-accounts";
import { adsMachine } from "../src/order-machines";
import { pgRecords } from "../src/kv";
import { agreedYes } from "./ads-agreed";
import { freshDb, host } from "./kit";

const CLIENT = "demo-bakery", ORDER = "o1";
const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
const INBOUND = { id: "m1", platform: "meta" as const, kind: "comment" as
  const, from: "Sam", text: "Thank you, lovely bread", at: "2026-12-20" };

async function rig() {
  const h = await host(await freshDb());
  const records = pgRecords(h.db, h.time.iso);
  return { h, records, ads: await adsDoorsOf(h) };
}

describe("the ads doors are joined once", () => {
  it("one machine, one watch, one step for one host", async () => {
    const { h, ads } = await rig();
    expect(await adsDoorsOf(h)).toBe(ads);
    const w = await wiringOf(h, {});
    const again = await wiringOf(h, {});
    expect(w.watches).toEqual([ads.watch]);
    expect(again.watches).toEqual([ads.watch]);
    expect(w.steps).toEqual([ads.step]);
    expect(w.jobs?.adsOrders).toBe(ads.ports);
    expect(w.campaigns?.id).toBe("ads");
    const ids = (await machinesOf(h, w, "t")).map((m) => m.id);
    expect(ids[0]).toBe("ads");
    expect(ids.filter((x) => x === "ads")).toHaveLength(1);
    expect(allOrderWatch(h, w)).toBeDefined();
  });
  it("the doors are attached; a platform has no writer until joined",
    async () => {
      const { ads } = await rig();
      const p = ads.ports;
      expect(typeof p.preview.show).toBe("function");
      expect(typeof p.replies.draft).toBe("function");
      expect(typeof p.run.pause).toBe("function");
      expect(Object.keys(p.writers)).toEqual([]);
      await expect(p.accounts.connectUrl(CLIENT, ORDER, "meta"))
        .rejects.toThrow(/accounts:/);
      await expect(p.run.totals(CLIENT, ORDER, "meta", "2026-11-01",
        "2026-11-30")).rejects.toThrow(/no figures door/);
    });
  it("a Meta connector given by the host becomes the Meta writer",
    async () => {
      const h = await host(await freshDb());
      const ads = await adsDoorsOf(h, { meta: { inputs: async () => ({
        ok: false, why: "x" }) } as never });
      expect(Object.keys(ads.ports.writers)).toEqual(["meta"]);
    });
});

describe("an order without its form record", () => {
  it("is a named hold: opened, told once, nothing planned", async () => {
    const { h, records, ads } = await rig();
    const m = adsMachine(ads.ports, ads.env);
    const r = await m.paid({ client: CLIENT, order: ORDER, at: h.time.iso(),
      event: { id: "e1", amountFils: 1 } });
    expect(r.ok).toBe(true);
    const hold = await records.get<{ why: string }>("ads-hold",
      `${CLIENT}/${ORDER}`);
    expect(hold?.why).toBe("no ads form on the order");
    expect(await records.get("ads-order", `${CLIENT}/${ORDER}`))
      .toBeUndefined();
    expect((await queuedMessages(records, CLIENT)).map((x) => x.key))
      .toEqual([`ads/${ORDER}/no-form`]);
  });
  it("nothing starts before payment: the order list is empty", async () => {
    const { ads } = await rig();
    expect(await ads.ports.order.orders(CLIENT)).toEqual([]);
  });
  it("reads the form, the rules and the period once it exists",
    async () => {
      const { h, ads } = await rig();
      await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, FIELDS);
      await agreedYes(h, ORDER, 3000);
      await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
        at: h.time.iso(),
        event: { id: "evt-ads-1", amountFils: 90000 } }, false);
      expect(await ads.ports.order.orders(CLIENT)).toEqual([ORDER]);
      const c = await ads.ports.order.config(CLIENT, ORDER);
      expect(c.form?.adBudget.monthlyAed).toBe(3000);
      expect(c.regulated).toBe(true);
      expect(c.periodDays).toBe(30);
      const other = await ads.ports.order.config("another", ORDER);
      expect(other.form).toBeUndefined();
    });
});

describe("the replies without a confirmed brief", () => {
  it("holds every message, a thank-you too, and sends nothing",
    async () => {
      const { ads } = await rig();
      const d = await ads.ports.replies.draft(CLIENT, ORDER, INBOUND);
      expect(d.hold).toBe("no-brief");
      expect(await ads.ports.replies.send(CLIENT, ORDER, INBOUND,
        "Thank you")).toMatchObject({ ok: false });
    });
});

describe("the client's acts", () => {
  it("are written under the signed-in client, never another's",
    async () => {
      const { h, records, ads } = await rig();
      await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
        at: h.time.iso(),
        event: { id: "evt-ads-1", amountFils: 90000 } }, false);
      const seat = { client: CLIENT, name: "Noor" };
      const text = { en: "Fresh", ar: "طازج" };
      await records.put("ads-order", `${CLIENT}/${ORDER}`, { seenActs: [],
        built: {}, creatives: { "cr-meta": { rounds: 0, status: "shown",
          creative: { id: "cr-meta", platform: "meta", text } } } });
      await signShown(records, CLIENT, ORDER,
        { id: "cr-meta", platform: "meta", text });
      const a = { kind: "approve-creative" as const, creative: "cr-meta",
        shown: adMark({ id: "cr-meta", platform: "meta", text }, 0) };
      expect(await actAds(h, seat, ORDER, a)).toEqual({ ok: true });
      expect(await actAds(h, seat, ORDER, a)).toEqual({ ok: true });
      const acts = await ads.ports.preview.acts(CLIENT, ORDER);
      expect(acts).toHaveLength(1);
      expect(acts[0]).toMatchObject({ signedInAs: CLIENT, by: "Noor" });
      const other = await actAds(h, { client: "another", name: "X" },
        ORDER, a);
      expect(other).toEqual({ ok: false, why: "no such order" });
      expect(await records.get("ads-act", `another/${ORDER}`))
        .toBeUndefined();
      expect(await records.get(ADS_ORDERS, `${CLIENT}/${ORDER}`))
        .toBeDefined();
    });
});

describe("the Meta build's inputs", () => {
  const p = { platform: "meta" as const, adAccountId: "act_1",
    dailyAed: 50, days: 6, totalAed: 300 };
  const cr = { id: "cr-meta", platform: "meta" as const,
    text: { en: "Fresh", ar: "طازج" } };
  it("a creative with no Facebook post is a named hold", async () => {
    const { h, records, ads } = await rig();
    await openAdsOrder(ads.env(), { client: CLIENT, order: ORDER,
      at: h.time.iso(), event: { id: "evt-1" } }, false);
    await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER, FIELDS);
    const inputs = metaInputsOf(h);
    const none = await inputs(CLIENT, ORDER, p, [cr]);
    expect(none).toMatchObject({ ok: false });
    await records.put("ads-posts", `${CLIENT}/${ORDER}`,
      { "cr-meta": "1001_501" });
    // an instant form's ad is made from a stored picture: none is a hold
    expect(await inputs(CLIENT, ORDER, p, [cr])).toMatchObject({
      ok: false, why: expect.stringContaining("stored picture") });
    await records.put("ads-images", `${CLIENT}/${ORDER}`,
      { "cr-meta": "a".repeat(32) });
    const ok = await inputs(CLIENT, ORDER, p, [cr]);
    expect(ok).toMatchObject({ ok: true, objective: "leads",
      placements: ["feed"], posts: { "cr-meta": "1001_501" } });
    expect(await inputs("another", ORDER, p, [cr])).toMatchObject({
      ok: false });
  });
});

describe("the return from the ads connect marks the account", () => {
  const FORM = { ...FIELDS, platforms: [{ platform: "reddit",
    adAccount: null }] } as never;
  // v2 names each ads connection by its own platform (`redditads`,
  // `tiktokads`...), so the account is an ads account from the start; a
  // plain-named one (`reddit`, a posting account) is one only once
  // the return marks it
  const rows = [{ accountId: "tt1", platform: "reddit", username: "bake",
    profileId: "prof-1", ads: false },
  { accountId: "pa1", platform: "redditads", username: "bake",
    profileId: "prof-1", ads: false }];
  const port = () => {
    const marks = new Map<string, string[]>();
    return adsAccountsPort({ zernio: { connect: async () => "u",
      accounts: async () => rows }, form: async () => ({ ...(FORM as
      object), client: CLIENT, order: ORDER }) as never,
    profileOf: async () => "prof-1", redirectUrl: () => "r",
    marks: { get: async (p) => marks.get(p) ?? [],
      add: async (p, a) => { marks.set(p, [...(marks.get(p) ?? []), a]); } },
    ordersOf: async (c) => c === CLIENT ? [ORDER] : [] });
  };
  it("a posting account is no ads account; the ads connection is one",
    async () => {
      const a = port();
      // the posting account is no ads account; the ads connection is
      const only = [{ platform: "reddit", accountId: "pa1",
        username: "bake", owned: true }];
      expect(await a.linked(CLIENT, ORDER)).toEqual(only);
      expect(await a.returned(CLIENT, { profileId: "prof-1",
        accountId: "tt1" }, async () => true)).toBe(true);
      // marked by the return, the plain-named one still names no ads
      // platform of v2, so nothing is added
      expect(await a.linked(CLIENT, ORDER)).toEqual(only);
    });
  it("is refused for a profile that is not the client's own", async () => {
    const a = port();
    const before = await a.linked(CLIENT, ORDER);
    expect(await a.returned(CLIENT, { profileId: "prof-9",
      accountId: "tt1" }, async () => true)).toBe(false);
    expect(await a.returned("another", { profileId: "prof-1",
      accountId: "tt1" }, async () => true)).toBe(false);
    expect(await a.linked(CLIENT, ORDER)).toEqual(before);
  });
  it("marks nothing for an order that is not paid (5dq)", async () => {
    const a = port();
    expect(await a.returned(CLIENT, { profileId: "prof-1",
      accountId: "tt1" }, async () => false)).toBe(false);
  });
});

describe("the page's door over any records (the screens' walk)", () => {
  it("shows the plan and writes the client's act under the client; "
    + "another client's order is no order", async () => {
    const records = memoryRecords();
    const at = "2026-12-21T06:00:00.000Z";
    const seat = { client: CLIENT, name: "Noor" };
    const text = { en: "Fresh", ar: "طازج" };
    const a = { kind: "approve-creative" as const, creative: "cr-meta",
      shown: adMark({ id: "cr-meta", platform: "meta", text }, 1) };
    expect(await actOver(records, at, seat, ORDER, a))
      .toEqual({ ok: false, why: "no such order" });
    await records.put(ADS_ORDERS, `${CLIENT}/${ORDER}`,
      { paid: true, paidAt: at });
    await records.put("ads-order", `${CLIENT}/${ORDER}`, { seenActs: [],
      built: {}, creatives: { "cr-meta": { rounds: 1, status: "shown",
        creative: { id: "cr-meta", platform: "meta", text } } } });
    await signShown(records, CLIENT, ORDER,
      { id: "cr-meta", platform: "meta", text });
    expect(await actOver(records, at, seat, ORDER, a)).toEqual({ ok: true });
    expect(await actOver(records, at, { client: "another", name: "X" },
      ORDER, a)).toEqual({ ok: false, why: "no such order" });
    const rows = await records.list<{ signedInAs: string; by: string }>(
      "ads-act-row");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.value).toMatchObject({ signedInAs: CLIENT, by: "Noor" });
    expect(await viewOver(records, CLIENT, ORDER, `${ORDER}-plan1`))
      .toBeNull();
    await records.put("ads-order", `${CLIENT}/${ORDER}`, { plan: {
      id: `${ORDER}-plan1`, totalAed: 3000, startDate: "2026-12-22",
      platforms: [] }, seenActs: ["x"], creatives: { "cr-meta": {
      rounds: 1,
      status: "shown", creative: { id: "cr-meta", platform: "meta",
        text: { en: "Fresh", ar: "طازج" } } } } });
    expect(await viewOver(records, CLIENT, ORDER, `${ORDER}-plan1`))
      .toMatchObject({ moneyAsked: false, moneyApproved: false,
        creatives: [{ id: "cr-meta", left: 1, status: "shown" }] });
    expect(await viewOver(records, CLIENT, ORDER, "another-plan"))
      .toBeNull();
  });
});

describe("5bf: the client is told about Arabic in adverts", () => {
  it("keeps the choice and that they were told with the order",
    async () => {
      const h = await host(await freshDb());
      const forms = adsFormStore(h.db, h.time.iso);
      const r = await forms.save(CLIENT, "o-told", FIELDS);
      expect(r.ok && r.record.toldArabicLawAt).toBeTruthy();
      await h.close();
    });
});
