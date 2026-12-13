// A recommendation's prices are the cost of the work times the
// operator's multiplier, in AED, and a client reads no model, provider
// or tool. Each piece line carries its price; each service apart from
// content carries its own monthly price; the pieces of a tier, a month
// of them, are its content sum. Where there is no price list
// or no cost table nothing is enforced, as for the sizing.
import {
  marketingCostFault, marketingFilsToMoney, marketingMoneyToFils,
  marketingOptionFigures, marketingRateScaled, type OptionFigures,
} from "@payroll/engine/marketing";
import {
  MARKETING_LIFECYCLE, marketingCheckTotals, marketingHiddenNameIn,
  marketingProcessFieldIn, marketingProcessFigureIn,
  marketingMonthlyCount,
} from "@payroll/contract";
import type { MarketingCostTable } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";

type Piece = { platform?: string; kind: string; presents: string;
  lengthSeconds?: number; perWeek: number; priceEach?: string };
type Service = { service: string; workId: string;
  priceMonthly?: string };
export type PricedTier = { tier: string; monthlyContent: string;
  monthlyBoosting?: string; pricesToFollow?: true;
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
  const acc = c.table.account && t.plan.length > 0
    ? marketingCostFault(c.table.account, c.today, c.sample) : null;
  return acc ? acc.message : null;
}

/** What the product makes of a tier, said in plain words so that an
 * agent can state it right the next time: each line's price and month,
 * the content sum, each category and the option's total. */
function rightFigures(t: PricedTier, f: OptionFigures): string {
  const lines = t.plan.map((x, j) => `${x.perWeek} a week of ${x.presents}`
    + `${x.lengthSeconds ? ` of ${x.lengthSeconds} seconds` : ""}: `
    + `priceEach ${money(f.lines[j]!.priceEachFils)}, monthlyCount `
    + `${f.lines[j]!.monthlyCount}, monthTotal ${
      money(f.lines[j]!.monthFils)}`);
  const svc = (t.services ?? []).map((x, j) => `${x.service} priceMonthly `
    + money(f.services[j]!.priceFils));
  return `the figures are: ${[...lines, ...svc].join("; ")}; content sum `
    + `${money(f.contentFils)}; total for the month ${money(f.totalFils)}`;
}

function linesOf(t: PricedTier, c: Ctx): string | null {
  const f = marketingOptionFigures({ table: c.table,
    multiplier: c.multiplier, rate: c.rate, lines: t.plan,
    services: (t.services ?? []).map((s) => s.workId),
    boostingFils: Math.max(0, fils(t.monthlyBoosting ?? "0.00")) });
  if (f === null) return `the ${t.tier} tier cannot be priced`;
  for (const [j, x] of t.plan.entries()) {
    if (f.lines[j]!.priceEachFils !== fils(x.priceEach ?? "")) {
      return `the ${t.tier} tier prices a ${x.presents} at AED `
        + `${x.priceEach}; its whole cost times ${c.multiplier} is AED `
        + `${money(f.lines[j]!.priceEachFils)}: ${rightFigures(t, f)}`;
    }
  }
  if (f.contentFils !== fils(t.monthlyContent)) {
    return `the ${t.tier} tier's pieces come to AED ${money(f.contentFils)}`
      + ` a month and its content sum is AED ${t.monthlyContent}: the sum `
      + `is the sum of its lines: ${rightFigures(t, f)}`;
  }
  for (const [j, s] of (t.services ?? []).entries()) {
    if (f.services[j]!.priceFils !== fils(s.priceMonthly ?? "")) {
      return `the ${t.tier} tier prices ${s.service} at AED `
        + `${s.priceMonthly} a month; its cost times ${c.multiplier} `
        + `is AED ${money(f.services[j]!.priceFils)}`;
    }
  }
  return totalsOf(t, f);
}

/** The first figure of a priced tier that is not what its lines make
 * it: each line's month, each category and the option's total. */
function totalsOf(t: PricedTier, f: OptionFigures): string | null {
  const said: string[] = [];
  marketingCheckTotals(t as never, 0, (_at, m) => said.push(m), true);
  return said[0] === undefined ? null
    : `the ${t.tier} tier: ${said[0]}: ${rightFigures(t, f)}`;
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
  const field = marketingProcessFieldIn(body);
  if (field !== null) {
    return `a client reads this document and its field "${field}" carries`
      + " a figure of how the work was made: those are the operator's "
      + "figures (the rule on how the work was made)";
  }
  for (const s of strings(body)) {
    const n = marketingHiddenNameIn(s);
    if (n !== null) {
      return `a client reads this document and it names "${n}": say what `
        + "was made, never a model, a provider or a tool";
    }
    const made = marketingProcessFigureIn(s);
    if (made !== null) {
      return `a client reads this document and it states ${made}: say `
        + "what was made, never how many agents or runs made it, what it "
        + "cost the agency or the time the machines took";
    }
  }
  return null;
}
