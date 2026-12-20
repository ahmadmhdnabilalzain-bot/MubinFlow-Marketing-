import type {
  MarketingCapability,
  MarketingContentKind,
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingCostFault, marketingPartsTotal } from "./cost-parts";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingMoneyToFils,
} from "./plan-size";
import { MARKETING_NO_PRICE_TEXT } from "./proposal-price";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../org/client-arabic/groups/marketing-expectation.json";
const arIn = marketingArabicIn("marketing-expectation", arGroup);

/** Why an expectation could not be worked out. */
export const MARKETING_EXPECTATION_CODES = [
  "bad-budget", "bad-units", "bad-cost",
  "bad-weight", "too-large", "bad-span", "cost-missing", "cost-stale",
  "cost-unset",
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
  /** The owner's price of one piece of each kind, in whole fils. A
   * kind with none has no price and is left out (4ml): a price is
   * never worked out from cost. */
  ownerPriceFils?: Partial<Record<MarketingContentKind, number>>;
  choice: MarketingContentChoice;
  mix: MarketingDefaultMix;
  costTable: MarketingCostTable;
  /** The day the figures of the cost table are judged stale against. */
  today: string;
  /** A made-up client: demonstration figures may price it. */
  sample?: boolean;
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
  fils: number | undefined): string | null {
  if (!can.has(kind)) return "No linked platform can carry it.";
  if (weight === undefined) return "The default mix gives it no share.";
  if (!row || cost === 0) return "The cost table gives it no cost.";
  if (fils === undefined) return `It has ${MARKETING_NO_PRICE_TEXT}.`;
  if (fils === 0) return "Its price is nothing.";
  return null;
}

function candidates(i: MarketingExpectationInput) {
  const can = carried(i.capabilities);
  const cands: Cand[] = [];
  const left: Left[] = [];
  for (const kind of kindsOf(i)) {
    const weight = i.mix.weights.find((w) => w.kind === kind)?.weight;
    const row = i.costTable.rows.find((r) => r.kind === kind);
    const units = i.unitsEach?.[kind] ?? row?.defaultLength ?? 1;
    const cost = (row ? marketingPartsTotal(row) : 0) * units;
    if (!Number.isSafeInteger(cost)) return null;
    const pieceFils = i.ownerPriceFils?.[kind];
    const why = whyOut(kind, can, weight, row, cost, pieceFils);
    if (why || !row || weight === undefined || pieceFils === undefined) {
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
  if (!i.costTable.rows.every((r) => r.parts.every((p) =>
    p.micros === null || whole(p.micros)))) {
    return marketingRefuse("bad-cost",
      "Each part of a cost must be a whole number of millionths.");
  }
  const owner = Object.values(i.ownerPriceFils ?? {});
  if (!owner.every(whole)) {
    return marketingRefuse("bad-cost",
      "An owner's price must be a whole number of fils.");
  }
  if (owner.some((n) => n > MARKETING_MAX_FILS)) {
    return marketingRefuse("too-large", "An owner's price is too large.");
  }
  for (const k of kindsOf(i)) {
    const row = i.costTable.rows.find((r) => r.kind === k);
    const fault = row ? marketingCostFault(row, i.today, i.sample) : null;
    if (fault) return marketingRefuse(fault.code, fault.message);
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

/** What a period is expected to hold: an estimate, always the same, and
 * not dependent on the order of the caller's lists. */
export function marketingExpectation(i: MarketingExpectationInput):
  | { ok: true; perKind: MarketingExpectedKind[]; left: string;
    leftFils: number; leftOut: Left[] }
  | MarketingRefusal<MarketingExpectationCode> {
  const budget = marketingMoneyToFils(i.budget);
  if (budget === null) {
    return marketingRefuse("bad-budget", "The budget is not an amount.");
  }
  const bad = badInput(i);
  if (bad) return bad;
  const c = candidates(i);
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

/** What the set-up page says about the expectation (`LEDGER.md` 4h):
 * it is an estimate, and the plan the client approves is final. */
export const MARKETING_EXPECTATION_TEXT = {
  en: "Tick the kinds of content and enter the content budget to see "
    + "what your period is expected to hold: how many pieces of each kind "
    + "and, for video and voice, how long each is. This is an "
    + "estimate. The plan you approve states the final numbers.",
  ar:
    arIn("k001",
      "Tick the kinds of content and enter the content budget to see "
      + "what your period is expected to hold: how many pieces of each "
      + "kind and, for video and voice, how long each is. This is an "
      + "estimate. The plan you approve states the final numbers."),
} as const;

/** One plain line for each kind of an expectation. */
export function marketingExpectationLines(
  perKind: readonly MarketingExpectedKind[]): string[] {
  return perKind.map((k) => `${k.count} x ${k.kind}`
    + (k.lengthEachSeconds === undefined ? ""
      : `, ${k.lengthEachSeconds} seconds each`));
}

/** Days a week holds when sizing a plan: the one reference length
 * (LEDGER 4nr: the client's own days are the length that counts). */
export const MARKETING_WEEK_DAYS = 7;

/** A budget stated for a span of days, and what else the sizing needs. */
export type MarketingSizingInput = MarketingExpectationInput & {
  /** The days the stated budget is for: 7 for one week. */
  spanDays: number;
};

type Sized = Extract<ReturnType<typeof marketingExpectation>, { ok: true }>;

/** What a plan of one length is expected to hold, with its reasons. */
export type MarketingSizedPeriod = {
  days: number; budget: string; perKind: MarketingExpectedKind[];
  left: string; leftOut: Left[]; reasons: string[];
};

function scaled(fils: number, days: number, span: number): number {
  return Number(BigInt(fils) * BigInt(days) / BigInt(span));
}

function reasonsOf(i: MarketingExpectationInput, r: Sized,
  budget: string): string[] {
  const total = i.mix.weights.reduce((a, w) => a + w.weight, 0);
  const lines = r.perKind.map((k) => {
    const w = i.mix.weights.find((x) => x.kind === k.kind)?.weight;
    const share = w === undefined ? "a share of" : `${w}/${total} of`;
    return `${k.count} x ${k.kind} at AED ${k.price} each: ${share} the `
      + `AED ${budget} budget, at the owner's price.`;
  });
  return [...lines, ...r.leftOut.map((o) => `${o.kind}: ${o.reason}`)];
}

function sizeFor(i: MarketingExpectationInput, fils: number, days: number):
  MarketingSizedPeriod | MarketingRefusal<MarketingExpectationCode> {
  const budget = marketingFilsToMoney(fils)!;
  const r = marketingExpectation({ ...i, budget });
  if (!r.ok) return r;
  return { days, budget, perKind: r.perKind, left: r.left,
    leftOut: r.leftOut, reasons: reasonsOf(i, r, budget) };
}

/** How many pieces of which kind the stated budget holds for the span
 * the client asked for, and for a week on the same terms, each with
 * its reason. A client is sized for the days it asked (`asked`), whatever
 * their number; the week is only a reference. Pure: the same inputs
 * give the same answer. */
export function marketingPlanSizing(i: MarketingSizingInput):
  | { ok: true; asked: MarketingSizedPeriod;
    perWeek: MarketingSizedPeriod }
  | MarketingRefusal<MarketingExpectationCode> {
  const fils = marketingMoneyToFils(i.budget);
  if (fils === null) {
    return marketingRefuse("bad-budget", "The budget is not an amount.");
  }
  if (!Number.isSafeInteger(i.spanDays) || i.spanDays < 1
    || i.spanDays > 366) {
    return marketingRefuse("bad-span",
      "The days asked must be a whole number from 1 to 366.");
  }
  const at = (days: number) =>
    sizeFor(i, scaled(fils, days, i.spanDays), days);
  const asked = sizeFor(i, fils, i.spanDays);
  if (!("budget" in asked)) return asked;
  const perWeek = at(MARKETING_WEEK_DAYS);
  if (!("budget" in perWeek)) return perWeek;
  return { ok: true, asked, perWeek };
}
