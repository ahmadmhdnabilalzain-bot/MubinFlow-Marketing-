// The arithmetic of an option's totals, which the client reads: each
// line's month, each category's count and total, the content sum and
// the option's total for the month. It is checked from the figures the
// option states, with no rate: the prices themselves are checked by
// the host against the cost table.

/** What of a tier the arithmetic reads. */
type Line = { presents: string; lengthSeconds?: number | undefined;
  perWeek: number; priceEach?: string | undefined;
  monthlyCount?: number | undefined; monthTotal?: string | undefined };
type Cat = { presents: string; lengthSeconds?: number | undefined;
  monthlyCount: number; total: string };
export type MarketingTotalsTier = { monthlyContent: string;
  monthlyBoosting: string; totalMonthly?: string | undefined;
  pricesToFollow?: true | undefined; plan: Line[];
  services: { priceMonthly?: string | undefined }[];
  categories?: Cat[] | undefined };

/** Days a month holds when a weekly count is stated for a month. */
const MONTH_DAYS = 30;
const WEEK_DAYS = 7;

const fils = (m: string) => Number(m.replace(".", ""));
const money = (n: number) => `${Math.floor(n / 100)}.${
  String(n % 100).padStart(2, "0")}`;

/** Pieces of a weekly count in a month: whole pieces only. */
export const marketingMonthlyCount = (perWeek: number): number =>
  Math.floor(perWeek * MONTH_DAYS / WEEK_DAYS);

type Bad = (path: (string | number)[], message: string) => void;

function linesOf(t: MarketingTotalsTier, i: number, bad: Bad): number {
  let sum = 0;
  t.plan.forEach((p, j) => {
    const at = ["tiers", i, "plan", j];
    const count = marketingMonthlyCount(p.perWeek);
    if (p.monthlyCount !== count) {
      bad([...at, "monthlyCount"], `${p.perWeek} a week is ${count} `
        + "pieces in a month");
    }
    const total = fils(p.priceEach ?? "0.00") * count;
    if (p.monthTotal === undefined || fils(p.monthTotal) !== total) {
      bad([...at, "monthTotal"], `the month of a line is its count `
        + `times its price: ${money(total)}`);
    }
    sum += total;
  });
  return sum;
}

function categoriesOf(t: MarketingTotalsTier, i: number, bad: Bad) {
  const key = (x: { presents: string;
    lengthSeconds?: number | undefined }) =>
    `${x.presents}/${x.lengthSeconds ?? 0}`;
  const want = new Map<string, { n: number; total: number;
    presents: string; lengthSeconds?: number }>();
  for (const p of t.plan) {
    const w = want.get(key(p)) ?? { n: 0, total: 0, presents: p.presents,
      ...(p.lengthSeconds ? { lengthSeconds: p.lengthSeconds } : {}) };
    const count = marketingMonthlyCount(p.perWeek);
    w.n += count; w.total += fils(p.priceEach ?? "0.00") * count;
    want.set(key(p), w);
  }
  const have = t.categories ?? [];
  const same = have.length === want.size && have.every((c) => {
    const w = want.get(key(c));
    return w !== undefined && w.n === c.monthlyCount
      && w.total === fils(c.total);
  });
  if (!same) {
    bad(["tiers", i, "categories"], "state each category once, with "
      + "its pieces in a month and its total: "
      + [...want.values()].map((w) => `${w.n} ${w.presents}${
        w.lengthSeconds ? ` of ${w.lengthSeconds} seconds` : ""} = ${
        money(w.total)}`).join("; "));
  }
}

/** Pushes a refusal for each figure of a priced option that is not what
 * its lines make it; a tier whose prices are to follow carries none.
 * An option that states none of them passes unless `required`: the
 * host requires them where a cost table prices the client. */
export function marketingCheckTotals(t: MarketingTotalsTier, i: number,
  bad: Bad, required = false): void {
  const stated = t.totalMonthly !== undefined || t.categories !== undefined;
  if (t.pricesToFollow === true) {
    if (stated) bad(["tiers", i, "totalMonthly"],
      "a tier whose prices are to follow states no total");
    return;
  }
  const any = stated || t.plan.some((p) => p.monthlyCount !== undefined
    || p.monthTotal !== undefined);
  if (!any && !required) return;
  const content = linesOf(t, i, bad);
  if (fils(t.monthlyContent) !== content) {
    bad(["tiers", i, "monthlyContent"], "the content sum is the sum of "
      + `the months of its lines: ${money(content)}`);
  }
  categoriesOf(t, i, bad);
  const services = t.services.reduce((n, x) =>
    n + fils(x.priceMonthly ?? "0.00"), 0);
  const total = fils(t.monthlyContent) + services
    + fils(t.monthlyBoosting);
  if (t.totalMonthly === undefined || fils(t.totalMonthly) !== total) {
    bad(["tiers", i, "totalMonthly"], "the option's total for the month "
      + "is its content sum, each service and the boosting sum: "
      + money(total));
  }
}
