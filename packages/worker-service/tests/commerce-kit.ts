// The catalogue step's stand-ins: a shop's feed, a recorded door and an
// order taken to the client's approval of its budget.
import {
  adsCommerceJobs, CATALOGUES, type CatalogueDoor, type CatalogueRecord,
  type CataloguePlan, type ShopProduct,
} from "../src/ads-commerce";
import { at, C, ORDER, own, rig, START, type Rig } from "./ads-kit";
import type { AdsPlan } from "../src/ads-ports";

export const aed = (amount: string) => ({ amount, currency: "AED" });
export const shop = (id: string,
  o: Partial<ShopProduct> = {}): ShopProduct => ({
  id, handle: `item-${id}`, title: `Item ${id}`, available: true,
  image: { url: `https://shop.example/${id}.jpg` }, from: aed("25.00"),
  ...o });

export const FEED: ShopProduct[] = [shop("p1"), shop("p2"), shop("p3", {
  from: null }), shop("p4", { from: aed("0.00") }), shop("p5", { from: {
  amount: "9.99", currency: "USD" } }), shop("p6", { available: false }),
shop("p7", { image: null }), shop("p1")];

export function world(feed: ShopProduct[] | null = FEED, over: {
  active?: boolean; refuse?: string; r?: Rig } = {}) {
  const r = over.r ?? rig(), built: CataloguePlan[] = [];
  const door: CatalogueDoor = { build: async (_c, _o, plan) => {
    built.push(plan);
    if (over.refuse) return { ok: false, why: over.refuse };
    return { ok: true, campaignId: `${plan.platform}-cat1`, status:
      over.active ? "active" : "paused", dailyAed: plan.dailyAed,
    totalAed: plan.totalAed }; } };
  const port = { products: async () => feed };
  const d = { ports: r.ports, feed: port, door };
  const step = (when: string) => adsCommerceJobs(r.e, d, C, when);
  return { r, built, step, feed: port };
}

/** Paid, linked, creatives and money approved by sign-in, launched. */
export async function approvedOrder(r: Rig) {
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
export const record = (r: Rig) => r.records.get<CatalogueRecord>(CATALOGUES,
  `${C}/${ORDER}`);
