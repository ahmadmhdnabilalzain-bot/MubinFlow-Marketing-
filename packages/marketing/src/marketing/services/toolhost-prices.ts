// A recommendation's prices are the cost of the work times the
// operator's multiplier, in AED, and a client reads no model, provider
// or tool. Each piece line carries its price; each service apart from
// content carries its own monthly price; the pieces of a tier, a month
// of them, are its content sum. Where there is no price list
// or no cost table nothing is enforced, as for the sizing.
import {
  marketingCostFault, marketingFilsToMoney, marketingMoneyToFils,
  marketingPartsTotal, marketingPiecePriceFils, marketingRateScaled,
  marketingUsdToFils,
} from "@payroll/engine/marketing";
import {
  MARKETING_LIFECYCLE, marketingHiddenNameIn,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";

type Piece = { kind: string; presents: string; lengthSeconds?: number;
  perWeek: number; priceEach: string };
type Service = { service: string; workId: string; priceMonthly: string };
export type PricedTier = { tier: string; monthlyContent: string;
  plan: Piece[]; services?: Service[] };

const fils = (m: string) => marketingMoneyToFils(m) ?? -1;
const money = (n: number | null) =>
  n === null ? "?" : marketingFilsToMoney(n) ?? "?";

/** The refusal for a tier whose prices are not its cost times the
 * multiplier, or whose content sum is not the sum of its pieces, or null. */
export async function marketingPriceCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, tiers: readonly PricedTier[]):
  Promise<string | null> {
  const p = env.opts.pricing ? await env.opts.pricing() : null;
  const l = await tx.list(env.run.client, "cost-table");
  const table = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => b.version - a.version)[0] : undefined;
  const rate = p ? marketingRateScaled(p.rate) : null;
  if (!p || !table || rate === null) return null;
  for (const t of tiers) {
    let week = 0;
    for (const x of t.plan) {
      const row = table.rows.find((r) => r.kind === x.kind);
      if (!row) {
        return `the ${t.tier} tier plans a ${x.presents} and the cost `
          + `table has no row for ${x.kind}: the operator enters it`;
      }
      const f = marketingCostFault(row, p.rate.date);
      if (f) return `the ${t.tier} tier cannot be priced: ${f.message}`;
      const each = marketingPiecePriceFils(row, x.lengthSeconds,
        p.multiplier, rate);
      if (each === null || each !== fils(x.priceEach)) {
        return `the ${t.tier} tier prices a ${x.presents} at AED `
          + `${x.priceEach}; its cost times ${p.multiplier} is AED `
          + money(each);
      }
      week += each * x.perWeek;
    }
    const month = Math.floor(week * 30 / 7);
    if (month !== fils(t.monthlyContent)) {
      return `the ${t.tier} tier's pieces come to AED ${money(month)} a `
        + `month and its content sum is AED ${t.monthlyContent}: the sum `
        + "is the sum of its lines";
    }
    for (const s of t.services ?? []) {
      const w = table.works?.find((x) => x.id === s.workId);
      if (!w || w.service !== s.service) {
        return `the ${t.tier} tier's ${s.service} line names work `
          + `${s.workId} that the cost table does not hold: the operator`
          + " enters its cost";
      }
      const f = marketingCostFault(w, p.rate.date);
      if (f) return `the ${t.tier} tier cannot be priced: ${f.message}`;
      const price = marketingUsdToFils(marketingPartsTotal(w), rate,
        p.multiplier);
      if (price === null || price !== fils(s.priceMonthly)) {
        return `the ${t.tier} tier prices ${s.service} at AED `
          + `${s.priceMonthly} a month; its cost times ${p.multiplier} `
          + `is AED ${money(price)}`;
      }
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
