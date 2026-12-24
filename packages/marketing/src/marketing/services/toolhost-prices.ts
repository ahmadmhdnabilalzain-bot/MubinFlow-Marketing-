// A recommendation's prices are the owner's (4ml), never the cost of
// the work times a number: a service apart from content is priced from
// the owner's fixed table, a piece line from the owner's price of that
// kind, and where the owner has set none the tier is refused with "no
// price: the owner sets it". A client reads no model, provider or
// tool. Each piece line carries its price; each service apart from
// content carries its own monthly price; the pieces of a tier, a month
// of them, are its content sum. Every tier states its prices (4bo): a
// tier that cannot be priced is refused, never shown with prices to
// follow. Where there is no price list or no cost table nothing is
// enforced, as for the sizing.
import {
  MARKETING_NO_PRICE_TEXT, marketingCostFault, marketingFilsToMoney,
  marketingFixedPriceFils, marketingMoneyToFils, marketingPriceHeld,
} from "@payroll/engine/marketing";
import {
  MARKETING_LIFECYCLE, marketingClientWordIn,
} from "@payroll/contract";
import type { MarketingContentKind, MarketingCostTable }
  from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";

type Piece = { kind: string; presents: string; lengthSeconds?: number;
  perWeek: number; priceEach?: string };
type Service = { service: string; workId: string;
  priceForPeriod?: string };
export type PricedTier = { tier: string; contentForPeriod: string;
  plan: Piece[]; services?: Service[] };

/** The services apart from content that the fixed table prices by the
 * month (4ho). Any other has no price. */
const SERVICE_ITEM: Record<string, string> = { search: "seo-geo" };

const fils = (m: string) => marketingMoneyToFils(m) ?? -1;
const money = (n: number | null) =>
  n === null ? "?" : marketingFilsToMoney(n) ?? "?";

type Table = MarketingCostTable;
type Ctx = { table: Table; today: string; sample: boolean;
  owner: Partial<Record<MarketingContentKind, number>> };

/** The first part of a cost that cannot price this tier, or null. */
function faultOf(t: PricedTier, c: Ctx): string | null {
  for (const x of t.plan) {
    const row = c.table.rows.find((r) => r.kind === x.kind);
    if (!row) return `the cost table has no row for ${x.kind}`;
    const f = marketingCostFault(row, c.today, c.sample);
    if (f) return f.message;
  }
  for (const s of t.services ?? []) {
    const w = c.table.works?.find((x) => x.id === s.workId);
    if (!w || w.service !== s.service) {
      return `the cost table holds no work ${s.workId} for ${s.service}`;
    }
    const f = marketingCostFault(w, c.today, c.sample);
    if (f) return f.message;
  }
  return null;
}

function linesOf(t: PricedTier, c: Ctx): string | null {
  let week = 0;
  for (const x of t.plan) {
    const each = c.owner[x.kind as MarketingContentKind];
    if (each === undefined) {
      return `the ${t.tier} tier prices a ${x.presents} at AED `
        + `${x.priceEach}: ${x.kind} has ${MARKETING_NO_PRICE_TEXT}`;
    }
    if (each !== fils(x.priceEach ?? "")) {
      return `the ${t.tier} tier prices a ${x.presents} at AED `
        + `${x.priceEach}; the owner's price is AED ${money(each)}`;
    }
    week += each * x.perWeek;
  }
  const month = Math.floor(week * 30 / 7);
  if (month !== fils(t.contentForPeriod)) {
    return `the ${t.tier} tier's pieces come to AED ${money(month)} a `
      + `month and its content sum is AED ${t.contentForPeriod}: the sum `
      + "is the sum of its lines";
  }
  for (const s of t.services ?? []) {
    // the words for a held price are always allowed
    if (s.priceForPeriod === "price not set yet") continue;
    const item = SERVICE_ITEM[s.service];
    const fixed = item === undefined ? null : marketingFixedPriceFils(item);
    if (!fixed?.ok) {
      return `the ${t.tier} tier prices ${s.service} at AED `
        + `${s.priceForPeriod}: ${s.service} has ${MARKETING_NO_PRICE_TEXT}`;
    }
    if (fixed.fils !== fils(s.priceForPeriod ?? "")) {
      return `the ${t.tier} tier prices ${s.service} at AED `
        + `${s.priceForPeriod} a month; the owner's price is AED `
        + money(fixed.fils);
    }
  }
  return null;
}

/** The refusal for a tier that prices a held service (4ro), or null. */
function heldIn(tiers: readonly PricedTier[]): string | null {
  for (const t of tiers) {
    for (const s of t.services ?? []) {
      // the words for a held price are always allowed
      if (s.priceForPeriod === "price not set yet") continue;
      if (marketingPriceHeld(SERVICE_ITEM[s.service] ?? "")) {
        return `the ${t.tier} tier prices ${s.service}: its price is `
          + 'held; write "price not set yet"';
      }
    }
  }
  return null;
}

/** The refusal for a tier whose prices are not the owner's, or whose
 * content sum is not the sum of its pieces, or that is priced from a
 * cost not yet set; or null. No tier is shown without its prices
 * (4bo). */
export async function marketingPriceCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, tiers: readonly PricedTier[]):
  Promise<string | null> {
  const p = env.opts.pricing ? await env.opts.pricing() : null;
  const l = await tx.list(env.run.client, "cost-table");
  const table = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => b.version - a.version)[0] : undefined;
  const prof = await tx.get(env.run.client, "profile", env.run.client);
  const sample = prof.ok && prof.record.sample === true;
  const held = sample ? null : heldIn(tiers);
  if (held) return held;
  if (!p || !table) return null;
  const c: Ctx = { table, today: p.rate.date, sample,
    owner: p.ownerPriceFils ?? {} };
  for (const t of tiers) {
    const fault = faultOf(t, c);
    if (fault) {
      return `the ${t.tier} tier cannot be priced: ${fault}: a tier is `
        + "shown with its total price and is not written until it can "
        + "be priced";
    }
    const why = linesOf(t, c);
    if (why) return why;
  }
  return null;
}

export type SoldItem = { item: string; count: number; price: string };

/** The refusal for a cost model that prices an item at anything but
 * the owner's fixed price times its count, or that sells an item with
 * no price (4ml): a price is never worked out from cost. */
export function marketingCostModelPriceCheck(items: readonly SoldItem[]):
  string | null {
  for (const x of items) {
    const fixed = marketingFixedPriceFils(x.item);
    if (!fixed.ok) return `the cost model sells ${x.item}: ${fixed.message}`;
    if (fils(x.price) !== fixed.fils * x.count) {
      return `the cost model prices ${x.item} at AED ${x.price}; the `
        + `owner's price is AED ${money(fixed.fils * x.count)} for `
        + `${x.count}: a price is never the cost times a number`;
    }
  }
  return null;
}

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") {
    Object.values(v).forEach((x) => strings(x, out));
  }
  return out;
};

/** The documents a client reads: those that wait for a client's
 * approval, always or unless a standing one covers them. */
export const marketingClientDocument = (artifact: string): boolean => {
  const e = (MARKETING_LIFECYCLE as Record<string,
    { clientApproval?: string }>)[artifact];
  return e?.clientApproval === "always"
    || e?.clientApproval === "unless-standing";
};

/** The refusal for a client document that names a model, a provider
 * or a tool, or says how the work was made, or null. */
export function marketingNamesCheck(artifact: string, body: unknown):
  string | null {
  if (!marketingClientDocument(artifact)) return null;
  for (const s of strings(body)) {
    const n = marketingClientWordIn(s);
    if (n !== null) {
      return `a client reads this document and it says "${n}": say what `
        + "was made and how many, never a model, a provider, a tool, "
        + "how many agents worked, what it cost the agency or the time "
        + "the machines took";
    }
  }
  return null;
}
