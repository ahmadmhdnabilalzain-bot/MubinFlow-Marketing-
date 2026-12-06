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
  "bad-budget", "bad-multiplier", "bad-rate", "bad-units", "bad-cost",
  "bad-weight", "too-large",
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
  const weight = (k: MarketingContentKind) =>
    i.mix.weights.find((w) => w.kind === k)?.weight ?? 0;
  return [...new Set(list)].sort((a, b) =>
    weight(b) - weight(a) || (a < b ? -1 : a > b ? 1 : 0));
}

function carried(caps: readonly MarketingCapability[]) {
  const out = new Set<MarketingContentKind>();
  for (const c of caps) if (c.offered && c.contentKind) out.add(c.contentKind);
  return out;
}

const whole = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

function whyOut(kind: MarketingContentKind, can: Set<MarketingContentKind>,
  weight: number | undefined, row: Row | undefined, cost: number,
  fils: number | null): string | null {
  if (!can.has(kind)) return "No linked platform can carry it.";
  if (weight === undefined) return "The default mix gives it no share.";
  if (!row || cost === 0) return "The cost table gives it no cost.";
  if (fils === 0) return "Its price rounds to nothing.";
  return null;
}

function candidates(i: MarketingExpectationInput, rate: bigint) {
  const can = carried(i.capabilities);
  const cands: Cand[] = [];
  const left: Left[] = [];
  for (const kind of kindsOf(i)) {
    const weight = i.mix.weights.find((w) => w.kind === kind)?.weight;
    const row = i.costTable.rows.find((r) => r.kind === kind);
    const units = i.unitsEach?.[kind] ?? row?.defaultLength ?? 1;
    const cost = (row?.typicalCost ?? 0) * units;
    if (!Number.isSafeInteger(cost)) return null;
    const pieceFils = marketingUsdToFils(cost, rate, i.multiplier);
    if (pieceFils === null) return null;
    const why = whyOut(kind, can, weight, row, cost, pieceFils);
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
    price: marketingFilsToMoney(c.pieceFils)!,
    totalPrice: marketingFilsToMoney(c.pieceFils * count)!,
  };
}

function allocate(cands: Cand[], budget: number) {
  const total = BigInt(cands.reduce((a, c) => a + c.weight, 0));
  const counts = cands.map((c) => Math.floor(
    Number(BigInt(budget) * BigInt(c.weight) / total) / c.pieceFils));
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

function badInput(i: MarketingExpectationInput):
  MarketingRefusal<MarketingExpectationCode> | null {
  const lengths = [...Object.values(i.unitsEach ?? {}),
    ...i.costTable.rows.map((r) => r.defaultLength)];
  if (!lengths.every((u) => whole(u) && u >= 1)) {
    return marketingRefuse("bad-units",
      "Each length must be a whole number of at least one.");
  }
  if (!i.costTable.rows.every((r) => whole(r.typicalCost))) {
    return marketingRefuse("bad-cost",
      "Each typical cost must be a whole number of millionths.");
  }
  const ws = i.mix.weights.map((w) => w.weight);
  if (!ws.every((w) => whole(w) && w >= 1)) {
    return marketingRefuse("bad-weight",
      "Each weight must be a whole number of at least one.");
  }
  if (!Number.isSafeInteger(ws.reduce((a, w) => a + w, 0))) {
    return marketingRefuse("too-large", "The weights are too large.");
  }
  return null;
}

/** What a month is expected to hold: an estimate, always the same, and
 * not dependent on the order of the caller's lists. */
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
  const bad = badInput(i);
  if (bad) return bad;
  const c = candidates(i, rate);
  if (!c) return marketingRefuse("too-large",
    "A price is too large to be money.");
  const a = c.cands.length > 0
    ? allocate(c.cands, budget) : { counts: [], free: budget, left: [] };
  const perKind = c.cands.flatMap((k, n) =>
    a.counts[n]! > 0 ? [expected(k, a.counts[n]!)] : []);
  const order = kindsOf(i);
  const leftOut = [...c.left, ...a.left].sort((x, y) =>
    order.indexOf(x.kind) - order.indexOf(y.kind));
  return { ok: true, perKind, left: marketingFilsToMoney(a.free)!,
    leftFils: a.free, leftOut };
}
