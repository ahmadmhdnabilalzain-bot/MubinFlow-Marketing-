// A recommendation's prices are the cost of the work times the
// operator's multiplier, in AED, and a client reads no model, provider
// or tool. Each piece line carries its price; each service apart from
// content carries its own monthly price; the pieces of a tier, a month
// of them, are its content sum. Where there is no price list
// or no cost table nothing is enforced, as for the sizing.
import {
  marketingCeilDirham, marketingCostFault, marketingFilsToMoney,
  marketingMoneyToFils, marketingPartsTotal, marketingPiecePriceFils,
  marketingRateScaled, marketingUsdToFils,
} from "@payroll/engine/marketing";
import {
  MARKETING_LIFECYCLE, marketingCheckTotals, marketingHiddenNameIn,
  marketingMonthlyCount,
} from "@payroll/contract";
import type { MarketingCostTable } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";

type Piece = { kind: string; presents: string; lengthSeconds?: number;
  perWeek: number; priceEach?: string };
type Service = { service: string; workId: string;
  priceMonthly?: string };
export type PricedTier = { tier: string; monthlyContent: string;
  pricesToFollow?: true;
  plan: Piece[]; services?: Service[] };

const fils = (m: string) => marketingMoneyToFils(m) ?? -1;
const money = (n: number | null) =>
  n === null ? "?" : marketingFilsToMoney(n) ?? "?";

type Table = MarketingCostTable;
type Ctx = { table: Table; today: string; sample: boolean;
  multiplier: number; rate: bigint };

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
  let month = 0;
  for (const x of t.plan) {
    const row = c.table.rows.find((r) => r.kind === x.kind)!;
    const each = marketingPiecePriceFils(row, x.lengthSeconds,
      c.multiplier, c.rate);
    if (each === null || each !== fils(x.priceEach ?? "")) {
      return `the ${t.tier} tier prices a ${x.presents} at AED `
        + `${x.priceEach}; its cost times ${c.multiplier} is AED `
        + money(each);
    }
    month += each * marketingMonthlyCount(x.perWeek);
  }
  if (month !== fils(t.monthlyContent)) {
    return `the ${t.tier} tier's pieces come to AED ${money(month)} a `
      + `month and its content sum is AED ${t.monthlyContent}: the sum `
      + "is the sum of its lines";
  }
  for (const s of t.services ?? []) {
    const w = c.table.works!.find((x) => x.id === s.workId)!;
    const raw = marketingUsdToFils(marketingPartsTotal(w), c.rate,
      c.multiplier);
    const price = raw === null ? null : marketingCeilDirham(raw);
    if (price === null || price !== fils(s.priceMonthly ?? "")) {
      return `the ${t.tier} tier prices ${s.service} at AED `
        + `${s.priceMonthly} a month; its cost times ${c.multiplier} `
        + `is AED ${money(price)}`;
    }
  }
  return totalsOf(t);
}

/** The first figure of a priced tier that is not what its lines make
 * it: each line's month, each category and the option's total. */
function totalsOf(t: PricedTier): string | null {
  const said: string[] = [];
  marketingCheckTotals(t as never, 0, (_at, m) => said.push(m), true);
  return said[0] === undefined ? null : `the ${t.tier} tier: ${said[0]}`;
}

/** The refusal for a tier whose prices are not its cost times the
 * multiplier, or whose content sum is not the sum of its pieces, or
 * that is priced from a cost not yet set; or null. A tier whose cost is
 * not yet set says its prices are to follow, and states none. */
export async function marketingPriceCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, tiers: readonly PricedTier[]):
  Promise<string | null> {
  const p = env.opts.pricing ? await env.opts.pricing() : null;
  const l = await tx.list(env.run.client, "cost-table");
  const table = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => b.version - a.version)[0] : undefined;
  const rate = p ? marketingRateScaled(p.rate) : null;
  const prof = await tx.get(env.run.client, "profile", env.run.client);
  if (!p || !table || rate === null) return null;
  const c: Ctx = { table, today: p.rate.date, rate,
    sample: prof.ok && prof.record.sample === true,
    multiplier: p.multiplier };
  for (const t of tiers) {
    const fault = faultOf(t, c);
    if (fault && t.pricesToFollow !== true) {
      return `the ${t.tier} tier cannot be priced: ${fault}: write the `
        + "plan with its reasons and counts, say its prices are to "
        + "follow and state none";
    }
    if (!fault && t.pricesToFollow === true) {
      return `the ${t.tier} tier can be priced now: state its prices`;
    }
    const why = fault ? null : linesOf(t, c);
    if (why) return why;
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
 * or a tool, or null. */
export function marketingNamesCheck(artifact: string, body: unknown):
  string | null {
  if (!marketingClientDocument(artifact)) return null;
  for (const s of strings(body)) {
    const n = marketingHiddenNameIn(s);
    if (n !== null) {
      return `a client reads this document and it names "${n}": say what `
        + "was made and how many, never a model, a provider or a tool";
    }
  }
  return null;
}
