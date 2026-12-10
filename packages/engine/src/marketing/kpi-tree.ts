// The KPI tree: works a strategy's targets down from revenue, level by
// level, and names every stated figure that the arithmetic above it
// does not give. It checks arithmetic only: targets that add up may
// still be out of reach, and the answer says so. The sums are the
// pack's funnel sums (skills/measurement/unit-economics.md, read
// 2026-12-10); nothing here reads a clock, a key or the network.
import { amClose, amRead, am2 } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";
import { KpiTreeInput } from "./kpi-tree-input";
import type { MarketingKpiTargets } from "./kpi-tree-input";

/** One level of the tree. */
export type MarketingKpiNode = {
  key: string; value: number; worked: string;
  stated?: number; agrees?: boolean;
};

/** What the tree found. */
export type MarketingKpiReport = {
  ok: true; nodes: MarketingKpiNode[]; adds: boolean;
  failing: string[]; stoppedAt?: string; belowBreakEven?: boolean;
  note: string;
};

const NOTE = "This checks the arithmetic of the targets only. Targets "
  + "that add up may still be out of reach; they are not compared with "
  + "the client's history or the market.";

type Walk = { t: MarketingKpiTargets; nodes: MarketingKpiNode[];
  failing: string[] };

function put(w: Walk, key: string, value: number, worked: string,
  stated?: number): void {
  const node: MarketingKpiNode = { key, value, worked };
  if (stated !== undefined) {
    node.stated = stated;
    node.agrees = amClose(value, stated, 0.5, w.t.tolerance);
    if (!node.agrees) {
      w.failing.push(`${key}: the targets say ${am2(stated)} but the `
        + `levels above give ${am2(value)} (${worked})`);
    }
  }
  w.nodes.push(node);
}

/** Works the targets down from revenue and checks each stated figure. */
export function marketingKpiTree(input: unknown):
  MarketingKpiReport | MarketingAdMathRefusal {
  const r = amRead(KpiTreeInput, input);
  if (!r.ok) return r;
  const w: Walk = { t: r.data, nodes: [], failing: [] };
  const t = r.data;
  put(w, "revenue", t.revenue, "the top target");
  const sales = t.revenue / t.valuePerSale;
  put(w, "sales", sales, `${am2(t.revenue)} / ${am2(t.valuePerSale)}`,
    t.sales);
  const stopped = walkDown(w, sales);
  const report: MarketingKpiReport = { ok: true, nodes: w.nodes,
    adds: w.failing.length === 0, failing: w.failing, note: NOTE };
  if (stopped) report.stoppedAt = stopped;
  const spend = w.nodes.find((n) => n.key === "spend");
  if (spend) roasStep(w, spend.value, report);
  return report;
}

function walkDown(w: Walk, sales: number): string | undefined {
  const { t } = w;
  if (t.closeRate === undefined) return noStep(w, "results", "closeRate");
  const results = sales / t.closeRate;
  put(w, "results", results, `${am2(sales)} / ${am2(t.closeRate)}`,
    t.results);
  if (t.clickToResult === undefined) {
    return noStep(w, "clicks", "clickToResult");
  }
  const clicks = results / t.clickToResult;
  put(w, "clicks", clicks, `${am2(results)} / ${am2(t.clickToResult)}`,
    t.clicks);
  return spendSteps(w, clicks);
}

function spendSteps(w: Walk, clicks: number): string | undefined {
  const { t } = w;
  let impressions: number | undefined;
  if (t.ctr !== undefined) {
    impressions = clicks / t.ctr;
    put(w, "impressions", impressions,
      `${am2(clicks)} / ${am2(t.ctr)}`, t.impressions);
  }
  const byClick = t.cpc === undefined ? undefined : clicks * t.cpc;
  const byView = t.cpm === undefined || impressions === undefined
    ? undefined : impressions / 1000 * t.cpm;
  const spend = byClick ?? byView;
  if (spend === undefined) return "spend: no cost per click, or no CTR "
    + "and cost per 1,000, to price the levels";
  put(w, "spend", spend, byClick !== undefined
    ? `${am2(clicks)} x ${am2(t.cpc ?? 0)}`
    : `${am2(impressions ?? 0)} / 1000 x ${am2(t.cpm ?? 0)}`, t.spend);
  if (byClick !== undefined && byView !== undefined
    && !amClose(byClick, byView, 0.5, t.tolerance)) {
    w.failing.push(`spend: the cost per click gives ${am2(byClick)} but `
      + `the cost per 1,000 gives ${am2(byView)}; one of the two is out`);
  }
  return undefined;
}

function noStep(w: Walk, next: string, missing: string): string {
  const stated = w.t[next as "results" | "clicks"];
  if (stated !== undefined) {
    w.failing.push(`${next}: stated as ${am2(stated)} but cannot be `
      + `checked, as ${missing} is not given`);
  }
  return `${next}: ${missing} is not given, so the tree stops above it`;
}

function roasStep(w: Walk, spend: number, report: MarketingKpiReport): void {
  const { t } = w;
  const roas = t.revenue / spend;
  put(w, "roas", roas, `${am2(t.revenue)} / ${am2(spend)}`, t.roas);
  report.adds = w.failing.length === 0;
  if (t.margin !== undefined) report.belowBreakEven = roas < 1 / t.margin;
}
