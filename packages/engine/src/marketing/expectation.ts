import type {
  MarketingCapability,
  MarketingContentKind,
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingRate,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  marketingFilsToMoney,
  marketingIsMultiplier,
  marketingMoneyToFils,
  marketingRateScaled,
  marketingUsdToFils,
} from "./plan-size";

/** Why an expectation could not be worked out. */
export const MARKETING_EXPECTATION_CODES = [
  "bad-budget", "bad-multiplier", "bad-rate", "bad-units",
] as const;
export type MarketingExpectationCode =
  (typeof MARKETING_EXPECTATION_CODES)[number];

/** What the client chose: ticked kinds, or the experts' plan. */
export type MarketingContentChoice =
  | { mode: "ticked"; kinds: readonly MarketingContentKind[] }
  | { mode: "experts" };

/** What an expectation is worked out from. */
export type MarketingExpectationInput = {
  budget: string;
  multiplier: number;
  rate: MarketingRate;
  choice: MarketingContentChoice;
  mix: MarketingDefaultMix;
  costTable: MarketingCostTable;
  capabilities: readonly MarketingCapability[];
  unitsEach?: Partial<Record<MarketingContentKind, number>>;
};

/** One kind in an expectation: costs and prices are for one piece. */
export type MarketingExpectedKind = {
  kind: MarketingContentKind;
  count: number;
  lengthEachSeconds?: number;
  estimatedCost: MarketingUsdMicros;
  price: string;
  totalPrice: string;
};

type Row = MarketingCostTable["rows"][number];
type Cand = {
  kind: MarketingContentKind; weight: number; row: Row; units: number;
  pieceFils: number; cost: number;
};
type Left = { kind: MarketingContentKind; reason: string };

const UNIT_SECONDS: Partial<Record<Row["per"], number>> =
  { second: 1, minute: 60 };

function kindsOf(i: MarketingExpectationInput): MarketingContentKind[] {
  const list = i.choice.mode === "ticked"
    ? i.choice.kinds : i.mix.weights.map((w) => w.kind);
  return [...new Set(list)];
}

function carried(caps: readonly MarketingCapability[]) {
  const out = new Set<MarketingContentKind>();
  for (const c of caps) if (c.offered && c.contentKind) out.add(c.contentKind);
  return out;
}

function candidates(i: MarketingExpectationInput, rate: bigint) {
  const can = carried(i.capabilities);
  const cands: Cand[] = [];
  const left: Left[] = [];
  for (const kind of kindsOf(i)) {
    const weight = i.mix.weights.find((w) => w.kind === kind)?.weight;
    const row = i.costTable.rows.find((r) => r.kind === kind);
    const units = i.unitsEach?.[kind] ?? 1;
    const cost = (row?.typicalCost ?? 0) * units;
    const pieceFils = marketingUsdToFils(cost, rate, i.multiplier);
    const why = !can.has(kind) ? "No linked platform can carry it."
      : weight === undefined ? "The default mix gives it no share."
      : !row || pieceFils === 0 ? "The cost table gives it no cost."
      : null;
    if (why || !row || weight === undefined) {
      left.push({ kind, reason: why ?? "It cannot be priced." });
    } else cands.push({ kind, weight, row, units, pieceFils, cost });
  }
  return { cands, left };
}

function expected(c: Cand, count: number): MarketingExpectedKind {
  const secs = UNIT_SECONDS[c.row.per];
  return {
    kind: c.kind, count,
    ...(secs ? { lengthEachSeconds: c.units * secs } : {}),
    estimatedCost: c.cost,
    price: marketingFilsToMoney(c.pieceFils),
    totalPrice: marketingFilsToMoney(c.pieceFils * count),
  };
}

function allocate(cands: Cand[], budget: number) {
  const total = cands.reduce((a, c) => a + c.weight, 0);
  const counts = cands.map((c) =>
    Math.floor(Math.floor(budget * c.weight / total) / c.pieceFils));
  let free = budget - cands.reduce(
    (a, c, i) => a + c.pieceFils * counts[i]!, 0);
  const left: Left[] = [];
  cands.forEach((c, i) => {
    if (counts[i]! > 0) return;
    if (c.pieceFils <= free) { counts[i] = 1; free -= c.pieceFils; }
    else left.push({ kind: c.kind, reason: c.pieceFils > budget
      ? "One piece costs more than the whole budget."
      : "One piece costs more than its share, and the rest of the " +
        "budget cannot pay for it." });
  });
  return { counts, free, left };
}

/** What a month is expected to hold: an estimate, always the same. */
export function marketingExpectation(i: MarketingExpectationInput):
  | { ok: true; perKind: MarketingExpectedKind[]; left: string;
    leftFils: number; leftOut: Left[] }
  | MarketingRefusal<MarketingExpectationCode> {
  const budget = marketingMoneyToFils(i.budget);
  const rate = marketingRateScaled(i.rate);
  if (budget === null) {
    return marketingRefuse("bad-budget", "The budget is not an amount.");
  }
  if (!marketingIsMultiplier(i.multiplier)) {
    return marketingRefuse("bad-multiplier",
      "The multiplier must be a whole number of at least one.");
  }
  if (rate === null) {
    return marketingRefuse("bad-rate",
      "The exchange rate must be a decimal above zero.");
  }
  const units = Object.values(i.unitsEach ?? {});
  if (!units.every((u) => Number.isSafeInteger(u) && u >= 1)) {
    return marketingRefuse("bad-units",
      "Each length must be a whole number of at least one.");
  }
  const { cands, left } = candidates(i, rate);
  const a = cands.length > 0
    ? allocate(cands, budget) : { counts: [], free: budget, left: [] };
  const perKind = cands.flatMap((c, k) =>
    a.counts[k]! > 0 ? [expected(c, a.counts[k]!)] : []);
  return { ok: true, perKind, left: marketingFilsToMoney(a.free),
    leftFils: a.free, leftOut: [...left, ...a.left] };
}
