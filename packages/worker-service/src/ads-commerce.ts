// The ads order's catalogue step (LEDGER 4un, 4fq, 4ro): a client shop's
// own products become a catalogue ad plan, built PAUSED, as a share of
// the budget the client approved and never above it. A product the
// shop gives no price for is left out, and so is one that is not in
// dirhams, sold out or without a picture: nothing is invented. The
// shop is read through a port shaped like the Shopify connector's
// product answer; the platform's catalogue writer is a port too (the
// proofs use a recorded door, 4uo). The plan holds no price of ours:
// the client's budget is paid to the platforms alone, and the shop's
// own prices are checked here, never stored.
import { delayMatter, delayed, delayPassed } from "./delay-lines";
import { queueClientMessage } from "./client-messages";
import { changeMark } from "./stops";
import { CATALOGUES, clearRow, MAX_TRIES, rests, teamRow }
  from "./ads-commerce-rest";
export { CATALOGUES, MAX_TRIES };
import { adsLine } from "./ads-lines";
import {
  COLL, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import type {
  AdsPlatform, AdsPlatformPlan, AdsPlan, AdsPorts,
} from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";


/** What the client hears: plain, both languages, the budget their own. */
export const catalogueReady = (n: number, out: number, total: number,
  all: number) => {
  const left = adsLine("ads-commerce.left", { out });
  const x = { n, total, all };
  return adsLine("ads-commerce.ready", { ...x, left: out > 0 ? left.en : "" },
    { ...x, left: out > 0 ? left.ar : "" });
};
/** The platforms that run a catalogue of products as ads. */
export const CATALOGUE_PLATFORMS: AdsPlatform[] = ["meta", "tiktok",
  "google", "snapchat"];
/** The share of a platform's approved allowance the catalogue takes, in
 * basis points; the rest stays with the platform's other ads. */
export const SHARE_BP = 5000;

export type ShopMoney = { amount: string; currency: string };
/** What the catalogue needs of a shop product: the shape of the Shopify
 * connector's product answer, nothing more. */
export type ShopProduct = { id: string; handle: string; title: string;
  available: boolean; image: { url: string; alt?: string } | null;
  from: ShopMoney | null;
  variants?: { available: boolean; price: ShopMoney | null }[] };
export interface ShopFeedPort {
  /** The client's shop products in the UAE market; null when no shop is
   * linked to the order. */
  products(client: string, order: string): Promise<ShopProduct[] | null>;
}

export type LeftWhy = "no-price" | "not-aed" | "sold-out" | "no-picture"
  | "no-title";
export type Left = { id: string; why: LeftWhy };
export type CatalogueItem = { id: string; handle: string; title: string;
  picture: string };
/** Always paused; its budget lies inside one platform's approved row. */
export type CataloguePlan = { id: string; planId: string;
  platform: AdsPlatform; adAccountId: string; status: "paused";
  dailyAed: number; days: number; totalAed: number; startDate: string;
  items: CatalogueItem[] };
export type CatalogueAnswer = { ok: true; campaignId: string;
  status: string; dailyAed: number; totalAed: number }
  | { ok: false; why: string };
export interface CatalogueDoor {
  /** Builds the catalogue campaign paused, or refuses with a reason. */
  build(client: string, order: string, plan: CataloguePlan):
  Promise<CatalogueAnswer>;
}

export type CatalogueRecord = { planId: string;
  built: Partial<Record<AdsPlatform, { campaignId: string; dailyAed: number;
    totalAed: number; items: number; rowLeft: { dailyAed: number;
      totalAed: number } }>>;
  left: Left[]; held: Record<string, string>; failures: number;
  /** What stood when it stopped: a change of it tries again. */
  mark?: string; stoppedAt?: string };

const GOOD = /^\d{1,9}(\.\d{1,3})?$/;
const priced = (m: ShopMoney | null | undefined): m is ShopMoney =>
  !!m && GOOD.test(m.amount.trim()) && Number(m.amount) > 0;

/** The prices the client set for a product: its variants' (those still
 * on sale), or its lowest price when the shop lists no variant. */
function pricesOf(p: ShopProduct): (ShopMoney | null)[] {
  const vs = (p.variants ?? []).filter((v) => v.available);
  return vs.length > 0 ? vs.map((v) => v.price) : [p.from];
}
const onSale = (p: ShopProduct) => p.available
  && (p.variants === undefined || p.variants.length === 0
    || p.variants.some((v) => v.available));

/** Why a product stays out, or null when it goes in. */
export function whyLeft(p: ShopProduct): LeftWhy | null {
  if (!p.title.trim()) return "no-title";
  const prices = pricesOf(p);
  if (prices.some((m) => !priced(m))) return "no-price";
  if (prices.some((m) => m!.currency !== "AED")) return "not-aed";
  if (!onSale(p)) return "sold-out";
  if (!p.image?.url) return "no-picture";
  return null;
}

export function screen(products: ShopProduct[]) {
  const items: CatalogueItem[] = [], left: Left[] = [];
  const seen = new Set<string>();
  for (const p of products) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    const why = whyLeft(p);
    if (why) left.push({ id: p.id, why });
    else items.push({ id: p.id, handle: p.handle,
      title: p.title.trim(), picture: p.image!.url });
  }
  return { items, left };
}

/** The catalogue's allowance inside one approved row: a share of its
 * total and of its day, whole dirhams, the total never above the share.
 * Null when the share is too small to run a day. */
export function share(row: AdsPlatformPlan, bp = SHARE_BP) {
  const cap = Math.floor(row.totalAed * bp / 10_000);
  const dailyAed = Math.min(cap, Math.max(1, Math.floor(row.dailyAed * bp
    / 10_000)));
  const days = Math.min(row.days, Math.floor(cap / Math.max(1, dailyAed)));
  if (cap < 1 || days < 1) return null;
  return { dailyAed, days, totalAed: dailyAed * days };
}

/** The catalogue plan of one row; the row keeps what is left of it. */
export function cataloguePlan(plan: AdsPlan, row: AdsPlatformPlan,
  items: CatalogueItem[], bp = SHARE_BP): CataloguePlan | null {
  const s = share(row, bp);
  if (!s || items.length === 0 || !row.adAccountId) return null;
  return { id: `${plan.id}-cat-${row.platform}`, planId: plan.id,
    platform: row.platform, adAccountId: row.adAccountId,
    status: "paused", startDate: plan.startDate, ...s, items };
}

/** The plan the client approved, or why there is none yet. */
function approved(s: AdsState | undefined): AdsPlan | string {
  if (!s?.plan) return "the plan is not made yet";
  const m = s.money;
  if (!m || m.plan !== s.plan.id || m.totalAed !== s.plan.totalAed
    || m.how !== "client-signed-in") return "the budget is not approved yet";
  return s.plan;
}

export type CommerceDeps = { ports: AdsPorts; feed: ShopFeedPort;
  door: CatalogueDoor; bp?: number };

async function buildRow(d: CommerceDeps, client: string,
  order: string, plan: AdsPlan, row: AdsPlatformPlan,
  items: CatalogueItem[], rec: CatalogueRecord) {
  const cp = cataloguePlan(plan, row, items, d.bp);
  if (!cp) { rec.held[row.platform] = "no room or no account for it";
    return false; }
  const a = await d.door.build(client, order, cp);
  if (!a.ok) { rec.held[row.platform] = a.why; return true; }
  if (a.status !== "paused" || a.totalAed > cp.totalAed
    || a.dailyAed > cp.dailyAed) throw new Error(`the ${row.platform} `
    + "catalogue was not built paused within its share");
  delete rec.held[row.platform];
  rec.built[row.platform] = { campaignId: a.campaignId, dailyAed:
    a.dailyAed, totalAed: a.totalAed, items: items.length,
    rowLeft: { dailyAed: row.dailyAed - a.dailyAed,
      totalAed: row.totalAed - a.totalAed } };
  return false;
}

async function told(e: JobEnv, client: string, order: string,
  plan: AdsPlan, rec: CatalogueRecord, at: string) {
  const built = Object.values(rec.built);
  if (built.length === 0) return;
  const n = Math.max(...built.map((b) => b!.items));
  const total = built.reduce((t, b) => t + b!.totalAed, 0);
  const out = rec.left.length;
  await queueClientMessage(e, { client, key: `ads/${order}/commerce/`
    + plan.id, kind: "stage", at,
  ...catalogueReady(n, out, total, plan.totalAed) });
}

async function commerce(e: JobEnv, d: CommerceDeps, client: string,
  order: string, plan: AdsPlan, at: string): Promise<CatalogueRecord> {
  const key = `${client}/${order}`;
  const rec = await recordOf(e, key, plan);
  const shop = await d.feed.products(client, order);
  if (shop === null) { rec.held.shop = "no shop is linked"; return rec; }
  delete rec.held.shop;
  const { items, left } = screen(shop);
  rec.left = left;
  if (items.length === 0) rec.held.products = "no product can go in";
  else delete rec.held.products;
  const rows = plan.platforms.filter((r) => !rec.built[r.platform]
    && CATALOGUE_PLATFORMS.includes(r.platform));
  let refused = false;
  for (const row of items.length === 0 ? [] : rows) {
    refused = await buildRow(d, client, order, plan, row, items, rec)
      || refused;
    await e.records.put(CATALOGUES, key, rec);
  }
  delete rec.held.error;
  if (!refused && rec.failures) {
    await delayPassed(e, client,
      delayMatter(`ads-commerce:${order}`, plan.id), at);
  }
  rec.failures = refused ? rec.failures + 1 : 0;
  await told(e, client, order, plan, rec, at);
  return rec;
}

async function recordOf(e: JobEnv, key: string,
  plan: AdsPlan): Promise<CatalogueRecord> {
  const was = await e.records.get<CatalogueRecord>(CATALOGUES, key);
  return was?.planId === plan.id ? was : { planId: plan.id, built: {},
    left: [], held: {}, failures: 0 };
}

/** After the last fair try the client is told in plain words. */
async function stop(e: JobEnv, client: string, order: string,
  rec: CatalogueRecord, at: string) {
  rec.mark = await changeMark(e, client);
  rec.stoppedAt = at;
  await delayed(e, client, {
    matter: delayMatter(`ads-commerce:${order}`, rec.planId), at,
    person: true, first: adsLine("ads-order.held"),
    key: `ads/${order}/commerce/${rec.planId}/stopped` });
}

const jobOf = (order: string, slot: string, state: JobRan["state"]):
JobRan => ({ job: `ads-commerce:${order}`, slot, state });

/** One order's catalogue step: nothing before payment, nothing before
 * the client's own approval of the plan, nothing without a shop. */
async function one(e: JobEnv, d: CommerceDeps, client: string,
  order: string, at: string): Promise<JobRan | null> {
  const key = `${client}/${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  const cfg = await d.ports.order.config(client, order);
  if (!rec || rec.closed || cfg.closed) return null;
  if (!cfg.form || cfg.form.emirates.length === 0) {
    return jobOf(order, "no form", "held");
  }
  const plan = approved(await e.records.get<AdsState>(COLL, key));
  if (typeof plan === "string") return jobOf(order, plan, "held");
  const was = await recordOf(e, key, plan);
  if (await rests(e, client, order, was, at)) return gaveUp(order, was);
  let out: CatalogueRecord;
  try { out = await commerce(e, d, client, order, plan, at); }
  catch (x) {
    out = await recordOf(e, key, plan);
    out.failures += 1;
    out.held.error = String((x as Error).message);
  }
  if (out.failures >= MAX_TRIES) await stop(e, client, order, out, at);
  await e.records.put(CATALOGUES, key, out);
  if (out.failures >= MAX_TRIES) {
    await teamRow(e, client, order, out);
    return gaveUp(order, out);
  }
  if (out.failures === 0) await clearRow(e, client, order);
  if (out.held.error) {
    return { ...jobOf(order, "error", "retrying"), why: out.held.error };
  }
  const open = Object.keys(out.held);
  return jobOf(order, open.length ? open.join(",") : "catalogue",
    open.length ? "held" : "done");
}

const gaveUp = (order: string, rec: CatalogueRecord): JobRan => ({
  ...jobOf(order, "error", "gave-up"),
  why: Object.values(rec.held).join("; ") });

/** Takes each paid ads order of a client through its catalogue step. */
export async function adsCommerceJobs(e: JobEnv, d: CommerceDeps,
  client: string, at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await d.ports.order.orders(client)) {
    const ran = await one(e, d, client, order, at);
    if (ran) out.push(ran);
  }
  return out;
}
