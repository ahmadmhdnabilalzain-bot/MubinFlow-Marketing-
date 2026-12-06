// Projection: the arithmetic of a target, shown with its inputs. Unpaid
// reach comes from posts a week by kind and the median reach of the
// client's own posts of that kind; paid reach from the boosting sum and
// the cost of a thousand people reached; profile visits from reach by
// the client's own ratio. An input with no source makes its row say "no
// basis yet", and no number is written for it.
import {
  MARKETING_NO_BASIS, MARKETING_NO_READING, MarketingTargetRow,
  type MarketingPlatformId, type MarketingTargetOpen,
} from "@payroll/contract";
import {
  targetRangedOk, targetSourceWords, type Ranged,
} from "./targets-sources";

const WEEKS_IN_30_DAYS = 30 / 7;

/** A reading the baseline rests on: per `spanDays`, scaled to 30. */
export type BaselineReading = {
  value: number; spanDays: 28 | 90; reading: string;
};

/** Everything a projection for one platform and one tier needs. */
export type ProjectionInput = {
  platform: MarketingPlatformId;
  postsPerWeek: readonly { kind: string; perWeek: number }[];
  /** Reach of one own post of a kind: the median, and the best. */
  reachPerPost: Readonly<Record<string, Ranged | undefined>>;
  boostingAed: number;
  /** AED for a thousand people reached. */
  costPerThousand: Ranged | undefined;
  /** Profile visits for each person reached. */
  visitRatio: Ranged | undefined;
  /** A month-on-month gain as a fraction; absent: flat. */
  monthlyGain?: Ranged | undefined;
  baselines: { unpaidReach?: BaselineReading; paidReach?: BaselineReading;
    visits?: BaselineReading };
  readBy: string;
};

/** One input of a row, as it was used. */
export type WorkingInput = { name: string; low: number; high: number;
  source: string };

/** The arithmetic of a row: the formula and every input. */
export type Working = { measure: string; platform: MarketingPlatformId;
  formula: string; inputs: WorkingInput[] };

/** What a projection gives. */
export type Projection = { rows: MarketingTargetRow[];
  noBasisYet: MarketingTargetOpen[]; workings: Working[] };

type Span = { low: number; high: number };
type Made = { span: Span; inputs: WorkingInput[]; words: string }
  | { missing: string };

const used = (name: string, r: Ranged): WorkingInput => ({ name,
  low: r.low, high: r.high, source: targetSourceWords(r.source) });

const fixed = (name: string, v: number): WorkingInput => ({ name,
  low: v, high: v, source: "the tier's own figure" });

function unpaidReach(i: ProjectionInput): Made {
  let low = 0; let high = 0;
  const inputs: WorkingInput[] = [];
  for (const k of i.postsPerWeek) {
    if (k.perWeek === 0) continue;
    const r = i.reachPerPost[k.kind];
    if (!targetRangedOk(r)) {
      return { missing: `no sourced reach for one ${k.kind} post` };
    }
    inputs.push(fixed(`${k.kind} posts a week`, k.perWeek),
      used(`reach of one ${k.kind} post`, r));
    low += k.perWeek * WEEKS_IN_30_DAYS * r.low;
    high += k.perWeek * WEEKS_IN_30_DAYS * r.high;
  }
  return { span: { low, high }, inputs, words: "posts a week by kind, "
    + "each a month of 30 days, times the reach of one own post of the "
    + "kind (the median to the best)" };
}

function paidReach(i: ProjectionInput): Made {
  if (i.boostingAed === 0) {
    return { span: { low: 0, high: 0 }, inputs: [fixed("boosting AED", 0)],
      words: "no boosting sum, so no paid reach" };
  }
  const c = i.costPerThousand;
  if (!targetRangedOk(c) || c.low <= 0) {
    return { missing: "no sourced cost for a thousand people reached" };
  }
  return { span: { low: (i.boostingAed / c.high) * 1000,
    high: (i.boostingAed / c.low) * 1000 },
  inputs: [fixed("boosting AED a month", i.boostingAed),
    used("AED for a thousand people reached", c)],
  words: "the boosting sum over the cost of a thousand reached, times "
    + "a thousand (the dearer cost gives the low end)" };
}

function gains(i: ProjectionInput): { g: Span; inputs: WorkingInput[] } {
  const m = i.monthlyGain;
  if (!targetRangedOk(m)) return { g: { low: 0, high: 0 }, inputs: [] };
  return { g: m, inputs: [used("monthly gain", m)] };
}

const steps = (base: number, g: number) => ({ d30: Math.round(base),
  d60: Math.round(base * (1 + g)), d90: Math.round(base * (1 + g) ** 2) });

const baselineOf = (b: BaselineReading | undefined) => b
  ? { value: b.value, spanDays: b.spanDays, reading: b.reading }
  : { noReading: MARKETING_NO_READING };

const open = (measure: string, platform: MarketingPlatformId,
  missing: string): MarketingTargetOpen => ({ measure, platform,
  says: MARKETING_NO_BASIS, missing });

type Out = { rows: MarketingTargetRow[]; open: MarketingTargetOpen[];
  work: Working[] };

function addRow(out: Out, i: ProjectionInput, measure: string,
  m: Made, base: BaselineReading | undefined, parts?: [Span, Span]) {
  if ("missing" in m) {
    out.open.push(open(measure, i.platform, m.missing));
    return;
  }
  const gn = gains(i);
  const a = steps(m.span.low, gn.g.low);
  const b = steps(m.span.high, gn.g.high);
  const part = (s: Span) => ({ low: steps(s.low, gn.g.low),
    high: steps(s.high, gn.g.high) });
  const inputs = [...m.inputs, ...gn.inputs];
  const basis = `Aimed at as a target: ${m.words}`
    + `${gn.inputs.length ? ", with a monthly gain" : ", held flat"}. `
    + `Inputs: ${inputs.map((x) => `${x.name} ${x.low} to ${x.high} `
      + `(${x.source})`).join("; ")}.`;
  out.rows.push(MarketingTargetRow.parse({ measure, platform: i.platform,
    unit: "count", baseline: baselineOf(base), low: a, high: b,
    ...(parts ? { paidPart: part(parts[0]), unpaidPart: part(parts[1]) }
      : {}), basis, readBy: i.readBy }));
  out.work.push({ measure, platform: i.platform, formula: m.words,
    inputs });
}

function visits(i: ProjectionInput, un: Made, pd: Made): Made {
  const r = i.visitRatio;
  if ("missing" in un || "missing" in pd) {
    return { missing: "reach has no basis yet, so visits have none" };
  }
  if (!targetRangedOk(r)) {
    return { missing: "no sourced ratio of visits to people reached" };
  }
  const span = { low: (un.span.low + pd.span.low) * r.low,
    high: (un.span.high + pd.span.high) * r.high };
  return { span, inputs: [...un.inputs, ...pd.inputs,
    used("visits for each person reached", r)],
  words: "unpaid plus paid reach, times the client's ratio of visits to "
    + "people reached" };
}

/** The rows for one platform and one tier: unpaid reach, paid reach and
 * profile visits, each with its arithmetic, or "no basis yet". */
export function projectTargets(i: ProjectionInput): Projection {
  const out: Out = { rows: [], open: [], work: [] };
  const un = unpaidReach(i);
  const pd = paidReach(i);
  addRow(out, i, "unpaid reach", un, i.baselines.unpaidReach);
  addRow(out, i, "paid reach", pd, i.baselines.paidReach);
  const v = visits(i, un, pd);
  const both: [Span, Span] | undefined = "span" in un && "span" in pd
    ? [scale(pd.span, i.visitRatio), scale(un.span, i.visitRatio)]
    : undefined;
  addRow(out, i, "profile visits", v, i.baselines.visits,
    "missing" in v ? undefined : both);
  return { rows: out.rows, noBasisYet: out.open, workings: out.work };
}

function scale(s: Span, r: Ranged | undefined): Span {
  return r ? { low: s.low * r.low, high: s.high * r.high } : s;
}
