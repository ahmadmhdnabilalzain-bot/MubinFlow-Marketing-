import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingGulfTime,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Spend = z.strictObject({
  name: text(1, 120),
  calls: z.number().int().min(0),
  costUsd: z.number().min(0),
  unknownCalls: z.number().int().min(0),
});

const Unknown = z.strictObject({
  requestId: boundedText(1, 120, "id"),
  step: text(1, 80),
  provider: text(1, 40),
  outcome: z.enum(["error", "timeout", "unknown"]),
  reason: marketingProse(300),
});

const Balance = z.strictObject({
  provider: text(1, 40),
  ourTotalUsd: z.number().min(0),
  providerReading: text(1, 200),
  match: z.enum(["matches", "differs", "not-exposed"]),
  note: marketingProse(300),
});

/** The body of a usage report: what a job's paid calls cost so far. */
export const MarketingUsageReportBody = z.strictObject({
  scope: marketingSection({
    job: boundedText(1, 40, "id"),
    at: z.enum(["step", "delivery"]),
    step: text(1, 80),
    from: MarketingGulfTime,
    to: MarketingGulfTime,
  }),
  totals: marketingSection({
    calls: z.number().int().min(0),
    costUsd: z.number().min(0),
    unknownCalls: z.number().int().min(0),
    capUsd: z.number().min(0),
  }),
  byStep: marketingTable(Spend, { min: 1 }),
  byRole: marketingTable(Spend, { min: 1 }),
  byProvider: marketingTable(Spend, { min: 1 }),
  byModel: marketingTable(Spend, { min: 1 }),
  unknownCost: marketingTable(Unknown),
  balanceCheck: marketingTable(Balance, { min: 1 }),
  verdict: marketingSection({
    withinCap: z.boolean(),
    unknownToResolve: z.number().int().min(0),
    note: marketingProse(500),
  }),
}).superRefine((b, ctx) => {
  const bad = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const sum = (rows: { calls: number }[]) =>
    rows.reduce((a, r) => a + r.calls, 0);
  for (const k of ["byStep", "byRole", "byProvider", "byModel"] as const) {
    if (sum(b[k]) !== b.totals.calls) {
      bad([k], "the rows add up to the calls in the totals");
    }
  }
  if (b.unknownCost.length !== b.totals.unknownCalls) {
    bad(["unknownCost"], "one row for each call of unknown cost");
  }
  if (b.verdict.unknownToResolve > b.totals.unknownCalls) {
    bad(["verdict", "unknownToResolve"], "no more than the unknown calls");
  }
  if (b.verdict.withinCap !== (b.totals.costUsd <= b.totals.capUsd)) {
    bad(["verdict", "withinCap"], "within the cap when the cost is");
  }
});
export type MarketingUsageReportBody =
  z.infer<typeof MarketingUsageReportBody>;

/** The whole usage report: frame and body. */
export const MarketingUsageReport =
  marketingArtifact("usage-report", MarketingUsageReportBody);
export type MarketingUsageReport = z.infer<typeof MarketingUsageReport>;

/** Template heading -> body key. */
export const MARKETING_USAGE_REPORT_SECTIONS = {
  "Scope": "scope",
  "Totals": "totals",
  "By step": "byStep",
  "By role": "byRole",
  "By provider": "byProvider",
  "By model": "byModel",
  "Unknown cost": "unknownCost",
  "Balance check": "balanceCheck",
  "Verdict": "verdict",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_USAGE_REPORT_HEADER = [] as const;
