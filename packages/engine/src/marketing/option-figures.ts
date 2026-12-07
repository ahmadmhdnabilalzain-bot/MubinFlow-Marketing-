// The figures of one option for a month, from the cost table: what each
// line costs to make, what a piece of it sells for, the month of each
// line, each category, and the option's total. The month of account
// work is spread over the lines in proportion to each line's own cost,
// so a line's whole cost is its pieces' and its share. A price is the
// whole cost times the multiplier, at the day's rate, up to the next
// whole dirham. The host checks an option against this; the operator's
// table shows its costs and margin; a client reads only the prices.
import type { MarketingCostTable } from "@payroll/contract";
import { marketingMonthlyCount } from "@payroll/contract";
import {
  marketingCeilDirham, marketingPartsTotal, marketingRowCost,
} from "./cost-parts";
import { marketingSpreadByCost } from "./cost-spread";
import { marketingUsdToFils } from "./plan-size";

/** A line of an option's plan, as the recommendation states it. */
export type OptionLine = { kind: string; presents: string;
  lengthSeconds?: number; perWeek: number };

export type OptionInput = {
  table: MarketingCostTable; multiplier: number; rate: bigint;
  lines: readonly OptionLine[];
  /** The work ids of the services sold apart from content. */
  services: readonly string[];
  /** The boosting sum in fils: the client's money, passed on. */
  boostingFils: number;
};

export type LineFigures = {
  /** The cost of the line's month in millionths of a dollar: its
   * pieces and its share of the account work. */
  costMicros: number; shareMicros: number;
  monthlyCount: number; priceEachFils: number; monthFils: number;
};
export type CategoryFigures = { presents: string; lengthSeconds?: number;
  monthlyCount: number; totalFils: number };

export type OptionFigures = {
  lines: LineFigures[]; categories: CategoryFigures[];
  /** Each service's cost for a month and its price in fils. */
  services: { costMicros: number; priceFils: number }[];
  contentFils: number; totalFils: number;
  /** Everything the option costs the agency in a month, in millionths
   * of a dollar, boosting excluded (it is passed on). */
  costMicros: number;
};

type Row = MarketingCostTable["rows"][number];

const unitsOf = (row: Row, l: OptionLine) =>
  row.per === "second" ? (l.lengthSeconds ?? row.defaultLength)
    : row.defaultLength;

/** A price for a cost in millionths: times the multiplier, at the
 * rate, up to the next whole dirham. Null where it is not money. */
function priceOf(micros: number, i: OptionInput): number | null {
  const fils = marketingUsdToFils(micros, i.rate, i.multiplier);
  return fils === null ? null : marketingCeilDirham(fils);
}

function lineFigures(i: OptionInput, row: Row, l: OptionLine, share: number):
  LineFigures | null {
  const n = marketingMonthlyCount(l.perWeek);
  const own = marketingRowCost(row, unitsOf(row, l)) * n;
  const each = priceOf(Math.ceil((own + share) / Math.max(1, n)), i);
  if (each === null) return null;
  return { costMicros: own + share, shareMicros: share, monthlyCount: n,
    priceEachFils: each, monthFils: each * n };
}

function categoriesOf(lines: readonly OptionLine[],
  figs: readonly LineFigures[]): CategoryFigures[] {
  const by = new Map<string, CategoryFigures>();
  lines.forEach((l, j) => {
    const k = `${l.presents}/${l.lengthSeconds ?? 0}`;
    const c = by.get(k) ?? { presents: l.presents, monthlyCount: 0,
      totalFils: 0, ...(l.lengthSeconds ? { lengthSeconds:
        l.lengthSeconds } : {}) };
    c.monthlyCount += figs[j]!.monthlyCount;
    c.totalFils += figs[j]!.monthFils;
    by.set(k, c);
  });
  return [...by.values()];
}

/** The figures of an option, or null where the cost table has no row
 * for a kind or a service, or a price is too large to be money. */
export function marketingOptionFigures(i: OptionInput):
  OptionFigures | null {
  const rows = i.lines.map((l) => i.table.rows.find((r) =>
    r.kind === l.kind));
  if (rows.some((r) => r === undefined)) return null;
  const works = i.services.map((id) => i.table.works?.find((w) =>
    w.id === id));
  if (works.some((w) => w === undefined)) return null;
  const own = i.lines.map((l, j) => marketingRowCost(rows[j]!,
    unitsOf(rows[j]!, l)) * marketingMonthlyCount(l.perWeek));
  const account = i.table.account ? marketingPartsTotal(i.table.account)
    : 0;
  const shares = marketingSpreadByCost(i.lines.length > 0 ? account : 0,
    own.map((cost, j) => ({ id: String(j), cost })));
  const lines = i.lines.map((l, j) => lineFigures(i, rows[j]!, l,
    shares[j]!.share));
  const services = works.map((w) => ({ costMicros: marketingPartsTotal(w!),
    priceFils: priceOf(marketingPartsTotal(w!), i) }));
  if (lines.some((x) => x === null)
    || services.some((s) => s.priceFils === null)) return null;
  const figs = lines as LineFigures[];
  const contentFils = figs.reduce((n, f) => n + f.monthFils, 0);
  const serviceFils = services.reduce((n, s) => n + s.priceFils!, 0);
  return { lines: figs, categories: categoriesOf(i.lines, figs),
    services: services as OptionFigures["services"], contentFils,
    totalFils: contentFils + serviceFils + i.boostingFils,
    costMicros: figs.reduce((n, f) => n + f.costMicros, 0)
      + services.reduce((n, s) => n + s.costMicros, 0) };
}
