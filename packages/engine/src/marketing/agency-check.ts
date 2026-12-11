// Agency check: the `ops-review` and `agency-scorecard` figures
// against the ones computed from the logs. Source read (2026-12-10):
// the `MarketingOpsReviewBody` and `MarketingAgencyScorecardBody`
// schemas of `contract` (which cell holds which figure) and the
// templates of the same names. Only figures code computes are
// compared; flow efficiency and agent run success are left out and
// say so in `skipped`.
import type {
  MarketingAgencyScorecardBody, MarketingOpsReviewBody,
} from "@payroll/contract";
import { MarketingFigureLog, marketingCellNumber } from "./agency-diff";
import type { MarketingFigureCheck } from "./agency-diff";
import type { MarketingFlowFigures, MarketingSpanStats } from
  "./agency-flow";
import type { MarketingUtilisation } from "./agency-load";
import { marketingAgencyUtilisation } from "./agency-load";
import type { MarketingMargins } from "./agency-margin";

/** Everything the agency figures are computed from. */
export type MarketingAgencyFigures = {
  flow: MarketingFlowFigures; load: readonly MarketingUtilisation[];
  margins: MarketingMargins;
};

const span = (s: MarketingSpanStats, k: "mean" | "median" | "p85") =>
  s.enough ? s[k] : null;

type Row = MarketingOpsReviewBody["metrics"]["rows"][number];

function metricRow(log: MarketingFigureLog, r: Row,
  f: MarketingFlowFigures) {
  const at = (k: string) => `metrics.${r.metric}.${k}`;
  const set = (value: number | null, n: number,
    med: number | null = null, p85: number | null = null) => {
    log.cell(at("value"), r.value as never, value);
    log.cell(at("n"), { value: r.n }, n);
    if (r.median) log.cell(at("median"), r.median, med);
    if (r.p85) log.cell(at("p85"), r.p85, p85);
  };
  const lead = (s: MarketingSpanStats) =>
    set(span(s, "mean"), s.n, span(s, "median"), span(s, "p85"));
  switch (r.metric) {
    case "lead-time": return lead(f.leadTime);
    case "cycle-time": return lead(f.cycleTime);
    case "throughput-per-week": return set(f.throughputPerWeek, f.finished);
    case "wip": return set(f.wip, f.finished);
    case "first-pass-yield": return set(f.firstPassYield, f.enteredReview);
    case "rework-rate": return set(f.reworkRate, f.enteredReview);
    case "release-queue-age": return set(f.releaseQueueAge, f.queued);
    default: log.skipped.push(at("value"));
  }
}

/** Names each figure of an ops review that differs from the computed
 * one: the metrics table, Little's Law, each load row and the margin
 * per client. */
export function marketingCheckOpsReview(doc: MarketingOpsReviewBody,
  f: MarketingAgencyFigures): MarketingFigureCheck {
  const log = new MarketingFigureLog("ops-review");
  for (const r of doc.metrics.rows) metricRow(log, r, f.flow);
  const l = doc.logAndMethod.workings.littlesLaw;
  log.cell("littlesLaw.itemsInSystem", { value: l.itemsInSystem },
    f.flow.littles.wip);
  log.cell("littlesLaw.throughputTimesLeadTime",
    { value: l.throughputTimesLeadTime },
    f.flow.littles.throughputTimesLeadTime);
  for (const r of doc.workloadAndCapacity.rows) {
    const mine = f.load.find((x) => x.owner === r.person);
    log.cell(`workload.${r.person}.load`, r.load, mine?.load ?? null);
  }
  const m = doc.qualityAndCost.marginPerClient;
  if (Array.isArray(m)) for (const r of m) {
    const c = f.margins.clients.find((x) => x.id === r.client);
    log.cell(`marginPerClient.${r.client}`, r.margin,
      c?.marginPercent ?? null);
  }
  return log.result();
}

/** Names each figure of the agency scorecard that differs from the
 * computed one: revenue, delivery margin, utilisation and first-time
 * approval, in the headline and where the sections repeat them. */
export function marketingCheckScorecard(
  doc: MarketingAgencyScorecardBody, f: MarketingAgencyFigures):
  MarketingFigureCheck {
  const log = new MarketingFigureLog("agency-scorecard");
  const agency = f.margins.agency;
  const want: Record<string, number | null> = {
    "revenue": Number(agency.revenue),
    "delivery-margin": agency.marginPercent,
    "utilisation": marketingAgencyUtilisation(f.load),
    "first-time-approval": f.flow.firstAttemptShare,
  };
  for (const h of doc.headline) {
    if (h.metric in want) log.cell(`headline.${h.metric}`, h.now as never,
      want[h.metric]!);
  }
  log.cell("money.deliveryMargin.month", doc.money.deliveryMargin.month,
    agency.marginPercent);
  log.cell("delivery.firstTimeApproval", doc.delivery.firstTimeApproval,
    f.flow.firstAttemptShare);
  const rev = doc.money.revenue;
  log.cell("money.revenue.total", String(
    ["fees", "project", "passThrough"].reduce((s, k) => s + Number(
      marketingCellNumber(rev[k as "fees"]) ?? 0), 0)),
  Number(agency.revenue));
  for (const p of doc.peopleAndCapacity.utilisation) {
    const mine = f.load.find((x) => x.owner === p.role);
    if (mine) log.cell(`utilisation.${p.role}`, p.percent, mine.load);
    else log.skipped.push(`utilisation.${p.role}`);
  }
  return log.result();
}
