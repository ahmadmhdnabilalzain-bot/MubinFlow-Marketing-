// The catalogue step of the ads order (LEDGER 4un, 4fq, 4ro): a shop's
// products become a catalogue ad plan, built paused, inside the budget
// the client approved; a product with no price from the client, or not
// in dirhams, is left out; nothing is built before the approval. The
// shop and the catalogue door are recorded stand-ins (4uo): no network.
import { describe, expect, it } from "vitest";
import {
  adsCommerceJobs, cataloguePlan, screen, share, whyLeft, CATALOGUES,
  type CatalogueDoor, type CatalogueRecord, type CataloguePlan,
  type ShopProduct,
} from "../src/ads-commerce";
import { at, C, FORM, ORDER, own, rig, START, type Rig } from "./ads-kit";
import type { AdsPlan } from "../src/ads-ports";

const aed = (amount: string) => ({ amount, currency: "AED" });
const shop = (id: string, o: Partial<ShopProduct> = {}): ShopProduct => ({
  id, handle: `item-${id}`, title: `Item ${id}`, available: true,
  image: { url: `https://shop.example/${id}.jpg` }, from: aed("25.00"),
  ...o });

const FEED: ShopProduct[] = [shop("p1"), shop("p2"), shop("p3", {
  from: null }), shop("p4", { from: aed("0.00") }), shop("p5", { from: {
  amount: "9.99", currency: "USD" } }), shop("p6", { available: false }),
shop("p7", { image: null }), shop("p1")];

function world(feed: ShopProduct[] | null = FEED, over: {
  active?: boolean; refuse?: string; r?: Rig } = {}) {
  const r = over.r ?? rig(), built: CataloguePlan[] = [];
  const door: CatalogueDoor = { build: async (_c, _o, plan) => {
    built.push(plan);
    if (over.refuse) return { ok: false, why: over.refuse };
    return { ok: true, campaignId: `${plan.platform}-cat1`, status:
      over.active ? "active" : "paused", dailyAed: plan.dailyAed,
    totalAed: plan.totalAed }; } };
  const d = { ports: r.ports, feed: { products: async () => feed }, door };
  const step = (when: string) => adsCommerceJobs(r.e, d, C, when);
  return { r, built, step };
}

/** Paid, linked, creatives and money approved by sign-in, launched. */
async function approvedOrder(r: Rig) {
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: AdsPlan }>("ads-order",
    `${C}/${ORDER}`))!;
  r.act({ kind: "approve-money", plan: s.plan.id, at: at(2),
    totalAed: s.plan.totalAed });
  await r.tick(at(3));
  return s.plan;
}
const record = (r: Rig) => r.records.get<CatalogueRecord>(CATALOGUES,
  `${C}/${ORDER}`);

describe("a product the client's shop gives no usable price", () => {
  it("is left out, with the reason, and nothing is invented", () => {
    const { items, left } = screen(FEED);
    expect(items.map((i) => i.id)).toEqual(["p1", "p2"]);
    expect(left).toEqual([{ id: "p3", why: "no-price" },
      { id: "p4", why: "no-price" }, { id: "p5", why: "not-aed" },
      { id: "p6", why: "sold-out" }, { id: "p7", why: "no-picture" }]);
  });
  it("is left out when any variant on sale has no price", () => {
    const v = (price: ReturnType<typeof aed> | null) => ({
      available: true, price });
    expect(whyLeft(shop("a", { variants: [v(aed("5")), v(null)] })))
      .toBe("no-price");
    expect(whyLeft(shop("a", { variants: [v(aed("5")), v(aed("7.5"))] })))
      .toBeNull();
    expect(whyLeft(shop("a", { from: aed("abc") }))).toBe("no-price");
    expect(whyLeft(shop("a", { title: "  " }))).toBe("no-title");
  });
  it("is left out when it is not in dirhams (UAE only)", () => {
    expect(whyLeft(shop("a", { from: { amount: "12", currency: "EUR" } })))
      .toBe("not-aed");
  });
  it("keeps no price in the plan it makes", () => {
    const plan: AdsPlan = { id: "o1-plan1", monthlyAed: 3001, totalAed: 3001,
      startDate: "2026-12-02", platforms: [{ platform: "meta", adAccountId:
        "act_1", dailyAed: 50, days: 30, totalAed: 1501 }] };
    const cp = cataloguePlan(plan, plan.platforms[0]!,
      screen(FEED).items)!;
    expect(JSON.stringify(cp)).not.toMatch(/amount|price|currency/);
    expect(cp.status).toBe("paused");
  });
});

describe("the catalogue budget lies inside the approved row", () => {
  it("never exceeds a row's total or day, for any odd amount", () => {
    for (const total of [1, 2, 3, 7, 99, 1501, 3001, 9999]) {
      for (const daily of [1, 3, 33, 50, 333]) {
        const row = { platform: "meta" as const, adAccountId: "a",
          dailyAed: daily, days: 30, totalAed: total };
        const s = share(row);
        if (!s) continue;
        expect(s.totalAed).toBeLessThanOrEqual(Math.floor(total / 2));
        expect(s.dailyAed).toBeLessThanOrEqual(Math.max(1, daily));
        expect(Number.isInteger(s.totalAed)).toBe(true);
        expect(s.days).toBeLessThanOrEqual(30);
      }
    }
    expect(share({ platform: "meta", adAccountId: "a", dailyAed: 1, days: 1,
      totalAed: 1 })).toBeNull();
  });
  it("makes no plan without an account, a product or room", () => {
    const row = { platform: "meta" as const, adAccountId: "", dailyAed: 50,
      days: 30, totalAed: 1500 };
    const plan: AdsPlan = { id: "p", monthlyAed: 1500, totalAed: 1500,
      startDate: "2026-12-02", platforms: [row] };
    const items = screen(FEED).items;
    expect(cataloguePlan(plan, row, items)).toBeNull();
    expect(cataloguePlan(plan, { ...row, adAccountId: "a" }, [])).toBeNull();
  });
});

describe("the catalogue step of a paid, approved order", () => {
  it("builds one paused catalogue for each platform, in the budget",
    async () => {
      const w = world();
      const plan = await approvedOrder(w.r);
      const ran = await w.step(at(4));
      expect(ran).toEqual([{ job: `ads-commerce:${ORDER}`, slot:
        "catalogue", state: "done" }]);
      expect(w.built.map((b) => b.platform)).toEqual(["meta", "tiktok"]);
      for (const b of w.built) {
        expect(b.status).toBe("paused");
        expect(b.items.map((i) => i.id)).toEqual(["p1", "p2"]);
        const row = plan.platforms.find((x) => x.platform === b.platform)!;
        expect(b.totalAed).toBeLessThanOrEqual(row.totalAed);
        expect(b.dailyAed).toBeLessThanOrEqual(row.dailyAed);
      }
      const all = w.built.reduce((t, b) => t + b.totalAed, 0);
      expect(all).toBeLessThanOrEqual(plan.totalAed);
      expect(plan.totalAed).toBeLessThanOrEqual(FORM.adBudget.monthlyAed);
      const rec = (await record(w.r))!;
      expect(rec.left.map((l) => l.why)).toEqual(["no-price", "no-price",
        "not-aed", "sold-out", "no-picture"]);
      expect(rec.built.meta!.rowLeft.totalAed).toBe(6000 - 3000);
    });
  it("is idempotent: a second pass builds and tells nothing more",
    async () => {
      const w = world();
      await approvedOrder(w.r);
      await w.step(at(4)); await w.step(at(5));
      expect(w.built).toHaveLength(2);
      const mine = (await w.r.msgs()).filter((m) =>
        m.en.includes("catalogue"));
      expect(mine).toHaveLength(1);
    });
  it("tells the client in both languages, plainly, no fee named",
    async () => {
      const w = world();
      await approvedOrder(w.r);
      await w.step(at(4));
      const m = (await w.r.msgs()).find((x) => x.en.includes("catalogue"))!;
      expect(m.en).toContain("2 products");
      expect(m.en).toContain("5 left out");
      expect(m.en).toContain("paused");
      expect(m.ar).toContain("متوقف");
      expect(m.ar).toMatch(/[\u0600-\u06ff]/);
      expect(m.en + m.ar).not.toMatch(/fee|commission|رسوم/i);
    });
  it("builds nothing before the client approves the money", async () => {
    const w = world();
    await w.r.pay();
    w.r.st.linked = [own("meta"), own("tiktok")];
    await w.r.tick(START);
    w.r.act({ kind: "approve-creative", creative: "cr-meta" });
    w.r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await w.r.tick(at(1));
    expect(await w.step(at(2))).toEqual([{ job: `ads-commerce:${ORDER}`,
      slot: "the budget is not approved yet", state: "held" }]);
    expect(w.built).toEqual([]);
  });
  it("builds nothing before the order is paid, or when closed",
    async () => {
      const w = world();
      expect(await w.step(START)).toEqual([]);
      await approvedOrder(w.r);
      const rec = await w.r.records.get<object>("ads-order-config",
        `${C}/${ORDER}`);
      await w.r.records.put("ads-order-config", `${C}/${ORDER}`,
        { ...rec, closed: true });
      expect(await w.step(at(4))).toEqual([]);
      expect(w.built).toEqual([]);
    });
  it("holds with a name when no shop is linked, then builds", async () => {
    const w = world(null);
    await approvedOrder(w.r);
    expect((await w.step(at(4)))[0]).toMatchObject({ slot: "shop",
      state: "held" });
    expect(w.built).toEqual([]);
  });
  it("holds when no product can go in", async () => {
    const w = world([shop("x", { from: null })]);
    await approvedOrder(w.r);
    expect((await w.step(at(4)))[0]).toMatchObject({ slot: "products",
      state: "held" });
    expect(w.built).toEqual([]);
  });
  it("refuses a door that builds it active, and gives up after 3",
    async () => {
      const w = world(FEED, { active: true });
      await approvedOrder(w.r);
      expect((await w.step(at(4)))[0]!.state).toBe("retrying");
      expect((await w.step(at(5)))[0]!.state).toBe("retrying");
      expect((await w.step(at(6)))[0]!.state).toBe("gave-up");
      expect((await record(w.r))!.built).toEqual({});
    });
  it("names a door's refusal as a hold and builds no second",
    async () => {
      const w = world(FEED, { refuse: "above the account's limit" });
      await approvedOrder(w.r);
      expect((await w.step(at(4)))[0]).toMatchObject({ state: "held" });
      const rec = (await record(w.r))!;
      expect(rec.held.meta).toBe("above the account's limit");
      expect(rec.built).toEqual({});
    });
  it("leaves out platforms that run no catalogue", async () => {
    const form = { ...FORM, platforms: [{ platform: "meta" as const,
      adAccount: "act_1" }, { platform: "linkedin" as const,
      adAccount: null }] };
    const r = rig({ form, writes: ["meta", "linkedin"] });
    const w = world(FEED, { r });
    r.st.linked = [own("meta"), own("linkedin")];
    await r.pay(); await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-linkedin" });
    await r.tick(at(1));
    const s = (await r.records.get<{ plan: AdsPlan }>("ads-order",
      `${C}/${ORDER}`))!;
    r.act({ kind: "approve-money", plan: s.plan.id, at: at(2),
      totalAed: s.plan.totalAed });
    await r.tick(at(3));
    await w.step(at(4));
    expect(w.built.map((b) => b.platform)).toEqual(["meta"]);
  });
  it("holds an order with no form, named", async () => {
    const r = rig({ form: undefined }), w = world(FEED, { r });
    await r.pay();
    expect((await w.step(START))[0]).toMatchObject({ slot: "no form",
      state: "held" });
  });
});
