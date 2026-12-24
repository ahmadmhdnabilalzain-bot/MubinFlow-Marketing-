import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingFixture, marketingMemoryHost,
} from "@payroll/marketing/marketing";
import {
  marketingPeriodKey, type MarketingPlanPeriod,
} from "@payroll/contract";
import {
  createFlow, type DaysTable, handleCallback, loadTexts, scriptedPay,
  scriptedProof, storeBook, storeStudyFee, storeTiers, tierLinesFrom,
  type PriceTable, type Supplier,
} from "../src";

const here = path.dirname(fileURLToPath(import.meta.url));
export const supplier: Supplier = { issuer: "operator-own",
  tradeName: "Example Agency LLC", address: "Dubai, United Arab Emirates",
  contact: "billing@example.test", placeholder: true };

export const standard = tierLinesFrom({
  tier: "standard", boostingForPeriod: "400.00",
  plan: [
    { platform: "instagram", kind: "image", presents: "picture-post",
      perWeek: 3, priceEach: "8.03" },
    { platform: "instagram", kind: "short-video", presents: "reel",
      lengthSeconds: 15, perWeek: 2, priceEach: "75.47" }],
  services: [{ service: "search", workId: "search-month",
    name: "SEO, GEO, AEO, AIO and SXO", priceForPeriod: "1500.00" }] })!;
export const BOOSTING_FILS = 40_000;
/** The period a client chooses: 45 days from a day it picked. */
export const PERIOD = { start: "2026-12-20", days: 45 };
export const PERIOD_KEY = "2026-12-20-45d";
/** The key of an order's period. */
export const keyOf = (o: { period: MarketingPlanPeriod }) =>
  marketingPeriodKey(o.period);

const DAYS: DaysTable = Object.fromEntries(["website", "logo-identity",
  "organic-social", "search-optimisation", "paid-social"].map((s) =>
  [s, { scriptApproval: 2, firstPost: 5 }]));

export function world(opts: { fee?: string; strict?: boolean;
  /** LEDGER 4re: what a job order's payment waits on. */
  brief?: { confirmed: boolean }; prices?: PriceTable;
  /** Working days; by default every service has them set. */
  days?: DaysTable;
  paymentsOn?: boolean;
  /** LEDGER 5ca: a practice client, and who hears of an unset price. */
  practice?: boolean; unpriced?: (client: string) => void } = {}) {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const t = Date.parse("2026-12-07T09:00:00Z");
  const now = () => new Date(t);
  const proof = scriptedProof(() => t);
  const pay = scriptedPay();
  const brief = { confirmed: opts.brief?.confirmed ?? false };
  const book = storeBook(host.ports.store, host.capabilities.billing);
  const texts = loadTexts(path.join(here, "..", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: pay.port,
    supplier, texts, now,
    tiers: storeTiers(host.ports.store, now),
    studyFee: storeStudyFee(host.ports.store, supplier.issuer),
    ...(opts.strict ? { strictJobs: true } : {}),
    // a job order is paid for only on a confirmed brief and a price
    briefConfirmed: async () => brief.confirmed,
    ...(opts.prices ? { prices: opts.prices } : {}),
    days: opts.days ?? DAYS,
    ...(opts.practice ? { practice: async () => true } : {}),
    ...(opts.unpriced
      ? { unpriced: async (c: string) => opts.unpriced!(c) } : {}),
    ...(opts.paymentsOn === undefined ? {}
      : { paymentsOn: () => opts.paymentsOn! }) });
  /** Sets the study fee the operator's record holds (none: unset). */
  const setFee = async (fee: string) => {
    const rec = marketingFixture("operator-settings-record");
    const r = await host.ports.store.create(supplier.issuer,
      "operator-settings", { ...rec, settings: {
        ...(rec.settings as object), studyFee: fee } });
    if (!r.ok) throw new Error(r.message);
  };
  return { flow, book, proof, pay, texts, supplier, now, host, setFee, brief,
    ready: opts.fee ? setFee(opts.fee) : Promise.resolve() };
}

/** A new client signed up and holding an order for its period. */
export async function signedUp(w: ReturnType<typeof world>,
  service?: string) {
  const s = await w.flow.start("Owner@Example.test");
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const c = await w.flow.complete({
    mobile: "0500000001",
    email: "owner@example.test", proof: s.proof,
    business: "Rimal Cafe", terms: w.texts.terms.version,
    privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  await giveRecommendation(w, c.client);
  const o = await w.flow.choose(c.client, "standard", PERIOD, service);
  if (!o.ok) throw new Error(o.message);
  return { client: c.client, order: o.order };
}

const expand = (v: unknown): unknown => Array.isArray(v) ? v.map(expand)
  : v && typeof v === "object"
    ? ("$lines" in v ? (v as { $lines: string[] }).$lines.join(" ")
      : Object.fromEntries(Object.entries(v).map(([k, x]) =>
        [k, expand(x)])))
    : v;

/** Stores the contract's agency recommendation for a client, as its
 * own: the tier rows an order is made from. */
export async function giveRecommendation(w: ReturnType<typeof world>,
  client: string, edit?: (body: any) => void) {
  const f = expand(JSON.parse(readFileSync(path.join(here, "..", "..",
    "contract", "tests", "fixtures", "marketing",
    "agency-recommendation.json"), "utf8"))) as
    { envelope: object; body: object };
  edit?.(f.body);
  const r = await w.host.ports.store.create(client, "document", { client,
    envelope: { ...f.envelope, client }, body: f.body });
  if (!r.ok) throw new Error(r.message);
}

/** Pays an order the way the product does (LEDGER 4qx): a session
 * from the provider, then its signed event to the call-back. */
export async function payByEvent(w: ReturnType<typeof world>,
  client: string, id: string) {
  const r = await w.flow.pay(client, id, { success: "/ok", cancel: "/no" });
  if (!r.ok) throw new Error(r.message);
  const p = (await w.book.order(client, id))!;
  const c = w.pay.call({ id: `evt-${id}`, kind: "paid",
    session: p.session!, client, period: p.id,
    amount: p.grossFils - p.creditFils, currency: "AED" });
  const done = await handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now }, c.body, c.signature);
  if (!done.ok) throw new Error(done.code);
}

/** Review helper: every price of the standard tier set to nothing. */
export const zeroPriced = (body: any) => {
  for (const t of body.tiers) {
    t.boostingForPeriod = "0.00";
    for (const p of t.plan ?? []) p.priceEach = "0.00";
    for (const s of t.services ?? []) s.priceForPeriod = "0.00";
  }
};
