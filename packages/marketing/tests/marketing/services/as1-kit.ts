// What the host's proofs share: a rig with a made-up client, the
// agents' tool host and a recommendation priced as the product prices.
import {
  marketingCeilDirham, marketingPartsTotal, marketingPiecePriceFils,
  marketingRateScaled, marketingUsdToFils,
} from "@payroll/engine/marketing";
import {
  marketingFixture, marketingFlagger, marketingScriptedClassifier,
  marketingTaskId, marketingTodoOf, marketingToolHost,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  MARKETING_ARTIFACTS, MARKETING_ASSESSMENT_MAKERS,
} from "@payroll/contract";
import { CLIENT, PERIOD, m2aRig, storeDoc, submission } from "./m2a-kit";

export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
export const PRICING_RATE = { aedPerUsd: "3.6725", date: "2026-12-06",
  source: "fixture" };
export const PRICING = async () => ({ multiplier: 5, rate: PRICING_RATE });

export async function rig(budget = "5000.00") {
  const r = await m2aRig();
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  await r.ports.store.replace(CLIENT, "period-budget", { ...g.record,
    budgets: { ...g.record.budgets, contentCreating: budget } }, g.version);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, { pricing: PRICING });
  const run = async (agent: string, artifact: string) => {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent } as MarketingStep;
    const now = await r.ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await r.ports.store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  return { ...r, run };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const signAll = async (r: Rig, except = "") => {
  for (const k of Object.keys(MARKETING_ASSESSMENT_MAKERS)) {
    if (k === except) continue;
    const by = MARKETING_ARTIFACTS.find((a) =>
      a.id === `assessment-${k}`)!.signOff!;
    await storeDoc(r, `assessment-${k}`, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
};
export const money = (n: number) =>
  `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`;
export const fils = (m: string) => Number(m.replace(".", ""));

/** The price of each line and service, as the product makes them: the
 * cost times five at the day's rate, up to the next dirham. */
export function priceLines(b: any) {
  const table: any = marketingFixture("cost-table");
  const rate = marketingRateScaled(PRICING_RATE)!;
  for (const t of b.tiers) {
    for (const x of t.plan) {
      const row = table.rows.find((r: any) => r.kind === x.kind);
      x.priceEach = money(marketingPiecePriceFils(row, x.lengthSeconds, 5,
        rate)!);
    }
    for (const x of t.services) {
      const w = table.works.find((y: any) => y.id === x.workId);
      x.priceMonthly = money(marketingCeilDirham(marketingUsdToFils(
        marketingPartsTotal(w), rate, 5)!));
    }
  }
}

/** What follows from the prices: a month of each line, each category,
 * the content sum and the option's total. */
export function totals(b: any) {
  for (const t of b.tiers) {
    if (t.pricesToFollow) continue;
    const cats = new Map<string, any>();
    let month = 0;
    for (const x of t.plan) {
      const n = Math.floor(x.perWeek * 30 / 7);
      x.monthlyCount = n; x.monthTotal = money(fils(x.priceEach) * n);
      month += fils(x.priceEach) * n;
      const k = `${x.presents}/${x.lengthSeconds ?? 0}`;
      const c = cats.get(k) ?? { presents: x.presents, monthlyCount: 0,
        sum: 0, ...(x.lengthSeconds ? { lengthSeconds: x.lengthSeconds }
          : {}) };
      c.monthlyCount += n; c.sum += fils(x.priceEach) * n; cats.set(k, c);
    }
    const services = t.services.reduce((n: number, x: any) =>
      n + fils(x.priceMonthly), 0);
    t.monthlyContent = money(month);
    t.categories = [...cats.values()].map(({ sum, ...c }) =>
      ({ ...c, total: money(sum) }));
    t.totalMonthly = money(month + services + fils(t.monthlyBoosting));
  }
}

/** The recommendation: `edit` changes it before its totals follow from
 * its prices; `after` changes it once they have. */
export const recommendation = (edit?: (b: any) => void,
  after?: (b: any) => void) => {
  const s = submission("agency-recommendation", 1, "draft");
  // the client's sums are ceilings; a tier's total is the sum of its lines
  const boost = ["200.00", "400.00", "800.00"];
  (s.document.body as any).tiers.forEach((t: any, i: number) => {
    t.monthlyBoosting = boost[i]!;
  });
  priceLines(s.document.body);
  edit?.(s.document.body);
  totals(s.document.body);
  after?.(s.document.body);
  return s;
};

